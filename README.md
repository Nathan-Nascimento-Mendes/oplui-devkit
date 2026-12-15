# oplui-devkit

TypeScript/TSX compiler, SDK, and interactive documentation for building modern React Native-style themes (`theme.oplui`) for **Open PS2 Loader (OPL-UI v5)**.

> **Work in Progress:** OPL-UI is under active development — components, props, and the binary format may still evolve. The browser preview in the documentation is an HTML/CSS simulation for quick learning; for more realistic prototyping, compile your theme (`oplui build`) and test it in **PCSX2** or on real **PlayStation 2** hardware.

## Repository Structure

```text
oplui-devkit/
├── packages/
│   └── compiler/   # oplui CLI, TypeScript/TSX SDK, binary packer, PNG validator & examples
├── apps/
│   └── docs/       # Interactive documentation site & live Playground (PT-BR / EN)
└── .github/
    └── workflows/  # GitHub Pages deployment for apps/docs
```

## Quick Start

### 1. Compiler & SDK (`packages/compiler`)

```bash
cd packages/compiler
npm install
npm run build

# Scaffold a new theme
node ./dist/cli.js init ./my-theme --name "My PS2 Theme"

# Live browser preview (4:3 / 16:9 + D-pad controls)
node ./dist/cli.js dev ./my-theme

# Type-check, validate PNGs & compile dist/theme.oplui + conf_theme.cfg
node ./dist/cli.js build ./my-theme

# Inspect binary header, node/style counts & size
node ./dist/cli.js inspect ./my-theme/dist/theme.oplui
```

### 2. Documentation Site (`apps/docs`)

```bash
cd apps/docs
npm install
npm run dev
```

To build the static documentation site:

```bash
npm run build
```
