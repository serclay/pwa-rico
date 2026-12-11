# Vértice Invest — Protótipo PWA (Offline)

Protótipo fictício de aplicativo de investimentos em **PWA (Progressive Web App)** pronto para hospedagem no **GitHub Pages** e instalação no **Android**.

## Recursos incluídos
- **100% offline**: Service Worker (`sw.js`) com cache de assets + persistência local via `localStorage`.
- **Compatível com GitHub Pages**: caminhos relativos (`./`) prontos para `https://serclay.github.io/pwa-rico/`.
- **Simulação automática**: valor principal oscila automaticamente a cada **3 minutos** dentro do intervalo de **R$ 93.528,25** a **R$ 101.214,87**, com variação entre **0,01% e 2,00%** (para cima ou para baixo) a cada atualização.
- **Painel de controle do simulador**: toque no selo **SIMULAÇÃO** no topo para inspecionar o histórico ou disparar uma variação manualmente para testes.
- **Modo privacidade**: botão de olho no cabeçalho para ocultar/exibir valores.

## Como publicar no GitHub Pages (`serclay/pwa-rico`)

1. Na pasta do projeto, inicialize o Git e envie os arquivos para o repositório:
   ```bash
   git init
   git add .
   git commit -m "Versao inicial do prototipo ficticio PWA"
   git branch -M main
   git remote add origin https://github.com/serclay/pwa-rico.git
   git push -u origin main
   ```
2. No GitHub, abra **Settings → Pages**.
3. Em **Build and deployment → Source**, selecione **Deploy from a branch**.
4. Escolha a branch **`main`** e a pasta **`/ (root)`**, depois clique em **Save**.
5. Aguarde ~1 minuto e acesse no Chrome do Android:
   `https://serclay.github.io/pwa-rico/`
6. Toque no ícone de instalação no topo do app (ou no menu **⋮ → Adicionar à tela inicial → Instalar**).
