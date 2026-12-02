# Partiu+

O Partiu+ é uma plataforma educacional gamificada para estudantes do Partiu IF, com foco inicial no IFCE Campus Maranguape. A proposta é oferecer atividades curtas, feedback e oportunidades de explorar conteúdos de Física, Química e Computação em um campus virtual.

**LSD** é o mascote robô do Partiu+. Ele recebe quem chega ao dashboard e poderá apresentar atividades e oferecer dicas ao longo da jornada. A identidade visual e o ícone do aplicativo são provisórios. A logo oficial está pendente.

## Estado do projeto

A versão **0.1.0** inclui o dashboard, a navegação principal e um desafio por dia em rodízio entre três atividades de Física, Química e Computação. É possível errar, ler uma dica e tentar de novo. A primeira resposta correta rende XP naquele dia, e cada 100 XP acrescentam um nível.

O campus já tem uma prévia dos laboratórios. Onboarding, exploração do mapa, segredos, salas em RPG e notificações continuam no roadmap. O protótipo usa conteúdo fictício e pode ser explorado sem conta.

## Como executar

É necessário ter Docker com Compose v2 e o serviço Docker em execução.

1. Na raiz do repositório, copie `.env.example` para `.env`. Preencha `POSTGRES_PASSWORD` com uma senha exclusiva para o ambiente local.
2. Execute `docker compose up --build -d`. O Compose inicia o PostgreSQL, aplica as migrações, sobe a API Flask e serve a aplicação por meio do Caddy.
3. Abra [http://localhost:8080](http://localhost:8080). Se a porta estiver ocupada, defina `PARTIU_PORT` no `.env` e use a porta escolhida.
4. Use `docker compose ps --all` para verificar o estado e `docker compose down` para encerrar os serviços e preservar o banco.

Em navegadores compatíveis, a opção de instalação fica no menu do navegador. Após a primeira visita conectada, a PWA pode abrir a interface, a prévia do campus e o progresso disponível naquele navegador sem internet. Consultar e responder o desafio exige conexão. O Compose local publica apenas o Caddy em loopback. Uma futura implantação externa requer domínio, portas públicas para HTTPS e configuração própria do banco.

## Organização

- `frontend/src/app/` reúne a navegação, a apresentação do LSD e a prévia do campus. `frontend/src/features/` separa o desafio diário e o progresso.
- `backend/partiu/` reúne a API Flask e as migrações SQL em `migrations/`. Adicione futuras alterações de esquema e catálogo em novas migrações numeradas.
- `infra/` contém a configuração do Caddy e a imagem que compila e serve a interface. `compose.yaml` conecta os serviços.

A API oferece `GET /api/health`, `GET /api/challenges/today` e `POST /api/challenges/today/answer`. A data do desafio segue o horário do Ceará. Na versão local, o PostgreSQL guarda o catálogo e o Flask confere as respostas. O navegador guarda apenas a data e o XP de cada conclusão. Limpar os dados do site apaga o progresso daquele navegador. O service worker guarda apenas os arquivos públicos da interface e deixa todas as chamadas à API fora do cache.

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

## Roadmap incremental

| Etapa | Entrega prevista |
| --- | --- |
| 1. Base técnica e protótipo | Entregue na 0.1.0. Dashboard navegável, API, banco, PWA e primeiro fluxo de desafio com feedback e progresso local. |
| 2. Primeira experiência de estudo | Ampliar o repertório de desafios e adicionar o onboarding opcional. Validar o percurso em celular e por teclado. |
| 3. Campus virtual | Começar com uma área explorável e um segredo. Ampliar para os três laboratórios e salas de aula com diálogos em RPG. Integrar representações de professores após as autorizações. |
| 4. Instalação e notificações | Ampliar a validação da PWA em dispositivos e implementar os controles de adesão, frequência e desativação dos avisos. |
| 5. Piloto no IFCE Campus Maranguape | Realizar as validações de privacidade, acessibilidade e conteúdo antes do uso com estudantes. Ajustar a experiência a partir do retorno do piloto. |

As etapas indicam uma ordem de entrega. Datas, critérios de participação no piloto e detalhes de infraestrutura ainda serão definidos.

## Ideias propostas para avaliação

- Biblioteca virtual com materiais de estudo e desafios de leitura.
- Avatares personalizáveis e itens cosméticos desbloqueados em atividades.
- Loja de itens cosméticos com moeda fictícia conquistada em atividades e sem compras com dinheiro real.
- Espaço virtual personalizável com decorações obtidas ao explorar o campus.
- Missões colaborativas com objetivos de aprendizagem da turma.
- XP, níveis e medalhas como formas opcionais de visualizar o progresso.
- Primeira missão guiada pelo LSD como formato do onboarding.

## Privacidade e acessibilidade

O projeto prevê uso por crianças e adolescentes. O progresso individual fica privado por padrão, a coleta deve se limitar ao necessário e protótipos e testes devem usar dados fictícios. A interface deve funcionar com teclado e leitores de tela, ter contraste adequado e respeitar a preferência por movimento reduzido. Antes do piloto com estudantes, a equipe deve validar o tratamento dos dados com os responsáveis institucionais.

Para padrões de contribuição e critérios de teste, consulte o [AGENTS.md](AGENTS.md).
