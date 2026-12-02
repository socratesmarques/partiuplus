"""Percurso de aceitação. Execute contra a aplicação servida pelo Caddy."""

import os

from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("PARTIU_TEST_URL", "http://localhost:8080")


def play(page):
    page.goto(BASE, wait_until="networkidle")
    page.evaluate("localStorage.setItem('partiuplus:conclusao:v1:2026-01-01','40')")
    page.reload(wait_until="networkidle")
    expect(page.locator(".total-xp")).to_have_text("40 XP")
    button = page.get_by_role("button")
    page.get_by_role("button", name="Pular guia").click()
    page.reload()
    page.get_by_role("button", name="Reabrir guia do LSD").click()
    for _ in range(2):
        page.get_by_role("button", name="Avançar").click()
    page.get_by_role("button", name="Concluir guia").click()
    for index, (room, correct) in enumerate(
        [("Física", 1), ("Química", 0), ("Computação", 1)]
    ):
        entry = button.filter(has_text=f"{room}").filter(
            has_text="Entrar no laboratório"
        )
        entry.press("Enter")
        expect(page.get_by_role("dialog")).to_be_visible()
        dialog = page.get_by_role("dialog")
        slider = dialog.get_by_role("slider")
        slider.focus()
        page.keyboard.press("ArrowRight")
        expect(slider).to_have_value("3")
        expect(dialog.locator("output")).to_contain_text(
            ["6 m", "6 g/L", "8 combinações"][index]
        )
        dialog.get_by_role("button", name="Conversar com", exact=False).click()
        options = dialog.locator(".lab-options button")
        options.nth(1 - correct).click()
        expect(dialog.locator(".lab-content [role=status]")).not_to_be_empty()
        options.nth(correct).click()
        expect(dialog.get_by_role("status").last).to_contain_text("conquistado")
        dialog.locator("summary").click()
        expect(dialog.get_by_text("Curiosidade registrada no caderno.")).to_be_visible()
        page.keyboard.press("Escape")
        expect(page.locator("dialog")).to_have_count(0)
    page.get_by_text("Caderno de descobertas", exact=True).click()
    expect(
        page.locator("#campus li").filter(has_text="Selo conquistado")
    ).to_have_count(3)
    page.get_by_text("Biblioteca do campus", exact=True).click()
    page.get_by_text("Caderno de algoritmos", exact=True).click()
    expect(page.get_by_text("Uma escolha entre", exact=False)).to_be_visible()
    page.get_by_text("Meu refúgio", exact=True).click()
    page.get_by_role("button", name="Gato", exact=True).click()
    page.get_by_role("button", name="Ficha de Física", exact=False).click()
    expect(page.locator(".refuge")).to_contain_text("Gato · Planta da estufa")
    page.get_by_text("Missão em dupla", exact=True).click()
    page.get_by_role("button", name="5 m", exact=True).click()
    expect(page.get_by_text("Some 2 + 2 + 2.")).to_be_visible()
    page.get_by_role("button", name="6 m", exact=True).click()
    page.get_by_role("button", name="12 m", exact=True).click()
    expect(page.get_by_text("Medalha de cooperação conquistada.")).to_be_visible()
    page.reload(wait_until="networkidle")
    expect(button.filter(has_text="Selo conquistado")).to_have_count(3)
    page.get_by_text("Meu refúgio", exact=True).click()
    expect(page.locator(".refuge")).to_contain_text("Gato · Planta da estufa")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def preferences(page):
    # Simula a permissão e o gateway do navegador, sem registrar um dispositivo real.
    page.evaluate("""() => {
      Object.defineProperty(Notification,'permission',{configurable:true,get:()=> 'default'})
      Notification.requestPermission=async()=> 'denied'
    }""")
    page.get_by_text("Lembretes de missão", exact=True).click()
    page.get_by_role("button", name="Quero aviso diário").click()
    expect(page.get_by_text("Permissão não concedida.", exact=False)).to_be_visible()
    page.evaluate("navigator.serviceWorker.ready")
    page.evaluate("""() => {
      Object.defineProperty(Notification,'permission',{configurable:true,get:()=> 'granted'})
      PushManager.prototype.getSubscription=async()=>({endpoint:'https://example.invalid/teste', unsubscribe:async()=>true})
    }""")
    changes = []

    def update(route):
        req = route.request
        changes.append(
            req.post_data_json["frequency"] if req.method == "PUT" else req.method
        )
        route.fulfill(status=204)

    page.route("**/api/reminders", update)
    for name, status in [
        ("Quero aviso diário", "Ativos · diariamente"),
        ("Quero aviso semanal", "Ativos · semanalmente"),
        ("Desativar lembretes", "Lembretes desativados."),
    ]:
        page.get_by_role("button", name=name).click()
        expect(page.get_by_text(status, exact=True)).to_be_visible()
    assert changes == [1, 7, "DELETE"]


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        for width, height in [(390, 844), (1440, 900)]:
            context = browser.new_context(
                viewport={"width": width, "height": height}, reduced_motion="reduce"
            )
            page = context.new_page()
            errors = []
            page.on(
                "pageerror", lambda error, captured=errors: captured.append(str(error))
            )
            play(page)
            preferences(page)
            context.set_offline(True)
            page.reload(wait_until="networkidle")
            expect(page.get_by_role("button", name="Tentar novamente")).to_be_visible()
            page.locator(".room-card").first.click()
            expect(page.get_by_role("slider")).to_be_visible()
            assert not errors, errors
            context.close()
            print(f"Percurso completo validado em {width} × {height}.")
        browser.close()
