# SUPER NOVO 3D — protótipo 0.1

Protótipo inicial de um jogo 3D para Android, com Three.js, Capacitor e opção de multiplayer usando Supabase Realtime.

## O que já existe
- Cena 3D com iluminação, sombras, cenário e personagem espacial.
- Menu principal.
- Seleção de cor e nome.
- Criação/entrada de lobby por código.
- Presença e atualização de movimento por Supabase Realtime quando configurado.
- Controles de toque para movimentação na área de treinamento.
- Workflow GitHub Actions para gerar APK de depuração.

## Importante: multiplayer online
O projeto precisa de um projeto Supabase para que celulares diferentes se encontrem online.
1. Crie um projeto no Supabase.
2. Copie a Project URL e a chave pública (anon/publishable).
3. Em `src/main.js`, substitua `COLE_A_URL_DO_SEU_PROJETO` e `COLE_A_CHAVE_PUBLICA_ANON`.
4. Não coloque chave `service_role` no aplicativo. Use apenas a chave pública e políticas apropriadas.

O protótipo usa canais Realtime para presença e mensagens. Não há ainda servidor autoritativo, autenticação, proteção contra trapaças, matchmaking ou persistência de partidas. Não use para produção sem implementar essas proteções.

## Como gerar APK pelo GitHub
1. Envie todos os arquivos deste projeto para um repositório GitHub.
2. Abra a aba **Actions**.
3. Selecione **Build SUPER NOVO 3D APK** e toque em **Run workflow** (ou faça push na branch `main`).
4. Quando terminar, abra a execução e baixe o artefato `SUPER-NOVO-3D-APK`.
5. Extraia o arquivo e instale `app-debug.apk` no Android.

## Próximas etapas
- Criar mapa de nave e câmeras melhores.
- Implementar sincronização robusta dos jogadores e desconexões.
- Criar regras de partida, tarefas, reuniões e papéis.
- Adicionar animações, sons, menus de configurações e otimização para celulares modestos.
