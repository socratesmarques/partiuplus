# Partiu+

O Partiu+ é uma plataforma educacional gamificada para estudantes do Partiu IF, com foco inicial no IFCE Campus Maranguape. A proposta é oferecer atividades curtas, feedback e oportunidades de explorar conteúdos de Física, Química e Computação em um campus virtual.

**LSD** é o mascote robô do Partiu+. Ele recebe quem chega ao dashboard e apresenta o guia de exploração da jornada. A identidade visual e o ícone do aplicativo são provisórios. A logo oficial está pendente.

## Estado do projeto

A versão **1.0.1** reúne o percurso individual do estudante e uma missão em dupla no mesmo dispositivo. O guia do LSD pode ser pulado e reaberto. O catálogo tem nove desafios em rodízio, com dicas, novas tentativas e XP pela primeira conclusão do dia. Cada 100 XP acrescentam um nível. Ao atualizar a versão anterior, as novas atividades entram no rodízio a partir do dia seguinte, no horário do Ceará.

Na praça do campus, entre nos três laboratórios. Ajuste o tempo de viagem de um carrinho, a concentração de uma solução ou o tamanho de um painel de bits. Converse com os docentes fictícios, resolva suas perguntas e examine os objetos para completar o caderno de selos e curiosidades. A biblioteca acompanha os experimentos com leituras curtas. No refúgio, cada ficha conquistada em um laboratório pode ser trocada por sua decoração. A missão em dupla alterna dois participantes no mesmo aparelho e concede a medalha de cooperação.

## Como executar

É necessário ter Docker com Compose v2 e o serviço Docker em execução.

1. Na raiz do repositório, copie `.env.example` para `.env`. Preencha `POSTGRES_PASSWORD` com uma senha exclusiva para o ambiente local.
2. Execute `docker compose up --build -d`. O Compose inicia o PostgreSQL, aplica as migrações, sobe a API Flask e serve a aplicação por meio do Caddy.
3. Abra [http://localhost:8080](http://localhost:8080). Se a porta estiver ocupada, defina `PARTIU_PORT` no `.env` e use a porta escolhida.
4. Use `docker compose ps --all` para verificar o estado e `docker compose down` para encerrar os serviços e preservar o banco.

Em navegadores compatíveis, a opção de instalação fica no menu do navegador. Após a primeira visita conectada, a PWA pode abrir os laboratórios, a biblioteca e o progresso disponível naquele navegador sem internet. Consultar e responder o desafio exige conexão. O Compose local publica apenas o Caddy em loopback. Uma futura implantação externa requer domínio, portas públicas para HTTPS e configuração própria do banco.

## Organização

- `frontend/src/app/` reúne a navegação e a apresentação do LSD. `frontend/src/features/` separa desafios, progresso, exploração e campus.
- `backend/partiu/` reúne a API Flask e as migrações SQL em `migrations/`. Adicione futuras alterações de esquema e catálogo em novas migrações numeradas.
- `infra/` contém a configuração do Caddy e a imagem que compila e serve a interface. `compose.yaml` conecta os serviços.

A API oferece `GET /api/health`, `GET /api/challenges/today` e `POST /api/challenges/today/answer`. A data do desafio segue o horário do Ceará. Na versão local, o PostgreSQL guarda o catálogo e o Flask confere as respostas. O navegador guarda datas e XP das conclusões, preferências, selos, descobertas e personalização. A versão 1.0 lê o progresso da 0.1. Limpar os dados do site apaga o progresso daquele navegador. O service worker guarda apenas os arquivos públicos da interface e deixa todas as chamadas à API fora do cache.

## Lembretes opcionais

Em **Lembretes de missão**, escolha uma frequência diária ou semanal e conceda a permissão do navegador. A primeira entrega vence após o intervalo escolhido. Para cancelar, use **Desativar lembretes**. O aplicativo pode ser usado com os avisos desligados. Em dispositivos Apple que exigem instalação, abra a PWA pela tela inicial.

O serviço Compose `reminders` verifica as entregas vencidas a cada 30 segundos e usa Web Push sem conteúdo pessoal. O servidor e o serviço de push precisam estar acessíveis para entrega. O banco armazena a chave VAPID da instalação, o endereço de entrega de cada adesão, a frequência, o próximo envio e um resumo criptográfico do token de gerenciamento. O cancelamento remove a inscrição. Endereços expirados são removidos e falhas transitórias têm tentativas espaçadas. Trate backups do PostgreSQL como privados. Para uma implantação, defina `VAPID_SUBJECT` com um contato válido e configure HTTPS. A configuração local usa um e-mail de exemplo. Na implantação, use um endereço monitorado com o prefixo `mailto:`.

## Como validar

Com Node.js 24, execute os comandos abaixo em `frontend/`.

```sh
npm ci
npm run format:check
npm run lint
npm test
npm run build
```

Em `backend/`, crie e ative um ambiente virtual com Python 3.12. Para testar também as migrações e o catálogo, defina `PARTIU_TEST_DATABASE_URL` para apontar para um banco PostgreSQL de testes isolado.

```sh
python -m pip install -r requirements.txt -r requirements-dev.in
python -m ruff format --check .
python -m ruff check .
python -m pytest
```

O teste de aceitação em `tests/browser/check_journey.py` usa Playwright para Python e Chromium. Com o Compose em execução, instale `playwright` em um ambiente de teste, execute `python -m playwright install chromium` e rode o arquivo. Para outra porta, defina `PARTIU_TEST_URL`. O teste simula as permissões de notificação e o serviço de entrega do dispositivo.

## Decisões de produto

- **Dashboard divertido e acolhedor.** A tela inicial dá destaque ao desafio do dia, às novidades e ao progresso individual, com acesso fácil às próximas atividades.
- **Desafios diários.** Atividades curtas com feedback que explica o raciocínio e permite tentar de novo. O estudante pode voltar depois de uma pausa e continuar de onde parou.
- **Onboarding opcional.** Um guia inicial apresenta o dashboard e a primeira atividade. O estudante pode pular o guia e revisitá-lo mais tarde.
- **Campus virtual.** O mapa terá laboratórios de Física, Química e Computação, além de salas de aula. Professores aparecerão como personagens em estilo RPG somente com autorização prévia para o uso de nome, imagem, voz ou outros detalhes que os identifiquem. Personagens fictícios podem servir para prototipar os diálogos.
- **Segredos pelo campus.** Curiosidades escondidas, easter eggs e missões extras recompensam a exploração. O conteúdo essencial também fica disponível pelos caminhos principais.
- **Notificações por adesão (opt-in).** O estudante escolhe se quer ativar lembretes e pode mudar a frequência ou desativá-los nas preferências.
- **Gamificação saudável.** O progresso individual valoriza o esforço, a descoberta e a aprendizagem. Pausas são bem-vindas e preservam as conquistas. As atividades essenciais ficam acessíveis a todos.

## Stack definida

| Área | Tecnologia e papel |
| --- | --- |
| Interface | React e TypeScript para a aplicação web |
| Estilos e animações | Tailwind CSS para os estilos e Motion para transições e feedback visual |
| API | Flask para regras de negócio e endpoints |
| Banco de dados | PostgreSQL para persistência |
| Aplicação instalável | PWA para instalação em dispositivos compatíveis e acesso offline a conteúdo selecionado |
| Infraestrutura | Docker para empacotar os serviços e Caddy para HTTPS e proxy reverso |

## Entregas e piloto

| Versão ou etapa | Situação |
| --- | --- |
| 0.1.0 | Base técnica, PWA, estação de missões, desafios diários e progresso individual. |
| 1.0.0 | Guia opcional, ampliação do catálogo, mapa com três laboratórios, salas em RPG, segredos, biblioteca, avatares, refúgio, fichas fictícias, missão em dupla e avisos por adesão. |
| 1.0.1 | Atualização da PWA em abas abertas, com preservação do progresso local. |
| Piloto no IFCE Campus Maranguape | Pendente de revisão pedagógica, de acessibilidade e de privacidade com a instituição e de testes em aparelhos da comunidade. |

A logo definitiva e a participação de professores reais dependem de decisões futuras. Os personagens e espaços desta versão são ficcionais.

## Privacidade e acessibilidade

O projeto prevê uso por crianças e adolescentes. O progresso individual fica privado por padrão, a coleta deve se limitar ao necessário e protótipos e testes devem usar dados fictícios. A interface deve funcionar com teclado e leitores de tela, ter contraste adequado e respeitar a preferência por movimento reduzido. Antes do piloto com estudantes, a equipe deve validar o tratamento dos dados com os responsáveis institucionais.

Para padrões de contribuição e critérios de teste, consulte o [AGENTS.md](AGENTS.md).
