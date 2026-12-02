# Guia de contribuição do Partiu+

Este guia vale para todo o repositório. Consulte o [README.md](README.md) para conhecer as decisões de produto, a stack, o roadmap e as ideias em avaliação. A entrega inicial inclui os dois documentos. A implementação começa em uma tarefa própria.

## Escopo e organização

- Mantenha a mudança limitada à tarefa. Preserve as decisões aprovadas e registre novas propostas no espaço de ideias do README até que sejam decididas.
- Use React, TypeScript, Tailwind CSS e Motion na interface. Separe componentes reutilizáveis da lógica de atividades e progresso. Use Motion para orientar interações e respeite a preferência por movimento reduzido.
- Use Flask na API e PostgreSQL para persistência. Valide os dados recebidos e aplique regras de acesso no servidor. Versione migrações e verifique se a aplicação continua funcionando com dados já existentes.
- Planeje a PWA com cache offline restrito a conteúdo público. Use Docker para ambientes reproduzíveis e Caddy para HTTPS e proxy reverso quando a infraestrutura entrar em escopo.
- Documente as decisões de arquitetura à medida que se concretizarem, incluindo como executar e testar cada parte quando houver comandos disponíveis.

## Experiência e acessibilidade

- Priorize no dashboard o desafio do dia, o progresso individual e a próxima ação. Escreva em português claro, com instruções curtas e feedback que explique como avançar.
- Garanta que o onboarding possa ser pulado e reaberto. Ofereça alternativas a gestos, efeitos visuais e interações que dependam de tempo.
- Use HTML semântico, rótulos de formulário, foco visível, contraste adequado e mensagens de erro acessíveis. Teste navegação por teclado, leitura com tecnologia assistiva, telas pequenas e movimento reduzido.
- Mantenha segredos e recompensas como extras. Preserve o progresso nas pausas e evite rankings públicos individuais, pressão por sequências diárias e perda de recompensas por inatividade.
- Deixe notificações desativadas por padrão. Explique o que será enviado antes de pedir permissão, ofereça controle de frequência e permita desativar os avisos a qualquer momento. Preserve os fluxos principais se a permissão for negada ou revogada.

## Privacidade e segurança

- Trate o público como potencialmente menor de idade. Defina a finalidade de cada dado, colete o mínimo necessário e mantenha o progresso e a identidade privados por padrão. Revise acesso, retenção e exclusão com os responsáveis institucionais antes de usar dados reais.
- Use dados fictícios em protótipos, testes, logs de desenvolvimento, capturas e demonstrações. Mantenha credenciais, dados pessoais e registros de autorização fora do repositório. Controle o acesso aos dados também em relatórios e registros da aplicação.
- Antes de usar nome, imagem, voz ou traços que identifiquem um professor em uma sala de RPG, obtenha autorização prévia, defina o escopo de uso e combine um meio de solicitar a retirada. Use personagens fictícios durante a prototipagem.
- Revise com a instituição qualquer uso de marcas, imagens ou materiais institucionais e valide o conteúdo pedagógico antes do piloto.

## Testes e revisão

- Em mudanças de documentação, revise a renderização Markdown, confira os links e rode `git diff --check` sobre as alterações. Registre o que foi verificado no PR.
- Com a aplicação disponível, rode formatação, lint, checagem de tipos e os testes existentes da área afetada. Teste regras de progresso e desafios em unidades, e permissões, persistência e migrações em integração.
- Verifique os fluxos afetados de ponta a ponta quando aplicável. Cubra pular e reabrir o onboarding, concluir um desafio e receber feedback, explorar o campus com teclado e recusar ou desativar avisos. Para PWA, confira o comportamento offline e os dados que entram no cache.
- No PR, informe comandos e resultados, verificações manuais e qualquer teste pendente com seu motivo. Use capturas sem dados pessoais quando ajudarem a revisar mudanças visuais.

## Branches, commits e pull requests

1. Confirme que existe uma branch base com histórico. Crie a branch de trabalho a partir dela com o prefixo `dev/` e um nome curto, como `dev/initial-documentation` ou `dev/desafios-diarios`.
2. Faça commits pequenos e use Conventional Commits. Exemplos incluem `docs: adicionar documentação inicial`, `feat: incluir desafio diário` e `fix: preservar progresso ao refazer desafio`.
3. Quando houver versões publicadas, use versionamento semântico no formato `MAJOR.MINOR.PATCH` para mudanças incompatíveis, funcionalidades compatíveis e correções compatíveis, respectivamente.
4. Abra um PR da branch `dev/` para a base. Descreva o escopo, os testes e as pendências. Deixe o PR aberto para revisão. O merge cabe à manutenção do projeto.
