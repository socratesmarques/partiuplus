"""Verifica a troca de versão com uma aba aberta. Requer frontend/dist."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class ReleaseServer(SimpleHTTPRequestHandler):
    old_worker = True

    def do_GET(self):
        if self.path == "/sw.js" and self.old_worker:
            script = (
                b"self.addEventListener('activate', e => e.waitUntil(clients.claim()))"
            )
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(script)
        else:
            super().do_GET()


def check():
    dist = Path(__file__).resolve().parents[2] / "frontend" / "dist"
    assert (dist / "sw.js").is_file(), "Execute npm run build em frontend/."
    handler = partial(ReleaseServer, directory=dist)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch()
                page = browser.new_page()
                page.goto(f"http://127.0.0.1:{server.server_port}/#campus")
                page.wait_for_function("!!navigator.serviceWorker.controller")
                page.evaluate("""() => {
                    localStorage.setItem('partiuplus:conclusao:v1:2026-01-01', '40')
                    window.upgraded = false
                    navigator.serviceWorker.addEventListener('controllerchange', () => {
                        window.upgraded = true
                    })
                }""")
                ReleaseServer.old_worker = False
                page.evaluate(
                    "async () => (await navigator.serviceWorker.ready).update()"
                )
                page.wait_for_function(
                    "window.upgraded || performance.getEntriesByType('navigation')[0].type === 'reload'"
                )
                page.reload()
                expect(page.locator(".total-xp")).to_have_text("40 XP")
                page.locator(".room-card").first.click()
                expect(page.get_by_role("dialog")).to_be_visible()
                browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    check()
