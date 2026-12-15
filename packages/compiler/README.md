# OPL-UI Compiler & TypeScript SDK

Compilador de temas TypeScript/TSX para **Open PS2 Loader (OPL-UI v4)**, gerando arquivos binários `theme.oplui`.

## Estrutura

- `src/sdk/` — Componentes (`View`, `Text`, `Image`, `FlatList`, `TouchableOpacity`), `StyleSheet`, `defineTheme` e tipos TypeScript.
- `src/compiler/` — Transpilador TSX e empacotador binário v4 (`56B` header, `92B` styles, `44B` nodes).
- `src/cli.ts` — Comandos `build` (`--watch`) e `inspect`.
- `opl-exported-assets/` — Todas as imagens padrão exportadas do repositório `Open-PS2-Loader` para seleção dos assets padrão do preview/temas.
- `examples/starter-theme/` — Tema inicial de exemplo em TSX.

## Comandos

```bash
npm install
npm run build
npm run test:example
node ./dist/cli.js inspect ./examples/starter-theme/dist/theme.oplui
node ./dist/cli.js build ./examples/starter-theme --watch
```

> **Nota sobre fontes bitmap:** O OPL pré-rasteriza fontes em atlas bitmap de tamanho fixo (`fontFamily: 0..15`). Não existe animação suave de `fontSize`; a troca de tamanho ocorre de forma instantânea ao alternar o slot `fontFamily`.
