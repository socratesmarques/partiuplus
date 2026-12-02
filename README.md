# Partiu+

O Partiu+ é uma plataforma educacional gamificada para estudantes do Partiu IF, com foco inicial no IFCE Campus Maranguape. A proposta é oferecer atividades curtas, feedback e oportunidades de explorar conteúdos de Física, Química e Computação em um campus virtual.

**LSD** é o mascote robô do Partiu+. Ele poderá dar boas-vindas, apresentar atividades e oferecer dicas ao longo da jornada. A logo do projeto está pendente.

## Estado do projeto

O Partiu+ está na fase de documentação inicial. As funcionalidades abaixo estão planejadas. A implementação da aplicação e as instruções de instalação virão em etapas futuras.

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
| 1. Base técnica e protótipo | Estrutura web e API, banco de dados, verificações básicas e dashboard navegável com conteúdo fictício. |
| 2. Primeira experiência de estudo | Desafio diário com feedback, progresso individual e onboarding opcional. Validar o percurso em celular e por teclado. |
| 3. Campus virtual | Começar com uma área explorável e um segredo. Ampliar para os três laboratórios e salas de aula com diálogos em RPG. Integrar representações de professores após as autorizações. |
| 4. Instalação e notificações | Validar a instalação da PWA, o acesso offline a conteúdo público e os controles de adesão, frequência e desativação dos avisos. |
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
