#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { buildTheme, watchTheme } from './compiler/build.js';
import { OPLUI_MAGIC } from './compiler/constants.js';
import { startDevServer } from './preview/server.js';

const SDK_DIST_DIR = path.resolve(import.meta.dirname, 'sdk');
const CLI_DIST_PATH = path.resolve(import.meta.dirname, 'cli.js');

function printHelp(): void {
  console.log(`OPL-UI Theme Compiler & Preview (v4)

Usage:
  oplui init <themeDir> [--name <ThemeName>]
  oplui dev [themeDir] [--port <4173>] [--no-typecheck]
  oplui build [themeDir] [--out <dir>] [--watch] [--no-typecheck]
  oplui inspect <path/to/theme.oplui>
  oplui help
`);
}

function initThemeProject(targetDir: string, themeName?: string): void {
  const absDir = path.resolve(targetDir);
  const name = themeName ?? path.basename(absDir);
  const relSdk = path.relative(absDir, SDK_DIST_DIR).replace(/\\/g, '/');
  const relCli = path.relative(absDir, CLI_DIST_PATH).replace(/\\/g, '/');

  fs.mkdirSync(path.join(absDir, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(absDir, 'preview', 'art'), { recursive: true });

  const pkgJson = {
    name: name.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
    private: true,
    scripts: {
      dev: `node "${relCli}" dev .`,
      build: `node "${relCli}" build .`,
      inspect: `node "${relCli}" inspect ./dist/theme.oplui`,
    },
  };

  const tsconfig = {
    compilerOptions: {
      target: 'ES2022',
      module: 'NodeNext',
      moduleResolution: 'NodeNext',
      jsx: 'react-jsx',
      jsxImportSource: 'oplui',
      baseUrl: '.',
      paths: {
        oplui: [`${relSdk}/index.d.ts`],
        'oplui/jsx-runtime': [`${relSdk}/jsx-runtime.d.ts`],
        'oplui/jsx-dev-runtime': [`${relSdk}/jsx-runtime.d.ts`],
      },
      strict: true,
      noEmit: true,
    },
    include: ['./**/*.ts', './**/*.tsx'],
  };

  const mockGames = [
    {
      id: 'SCUS_974.81',
      title: 'God of War II',
      device: 'BDM',
      attrs: { Genre: 'Action / Adventure', Developer: 'Santa Monica Studio', Release: '2007', Size: '7.94 GB' },
    },
    {
      id: 'SCUS_974.72',
      title: 'Shadow of the Colossus',
      device: 'BDM',
      attrs: { Genre: 'Action / Adventure', Developer: 'Team Ico', Release: '2005', Size: '2.56 GB' },
    },
    {
      id: 'SLUS_209.46',
      title: 'Grand Theft Auto: San Andreas',
      device: 'BDM',
      attrs: { Genre: 'Open World', Developer: 'Rockstar North', Release: '2004', Size: '4.19 GB' },
    },
  ];

  const starterTsx = `import {
  defineTheme,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'oplui';

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: '100%',
    flexDirection: 'column',
    paddingTop: 22,
    paddingBottom: 18,
    paddingHorizontal: 28,
    gap: 14,
    backgroundColor: '#0A0F1C',
  },
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    opacity: 0.35,
    zIndex: -10,
  },
  gamesRow: {
    width: '100%',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  card: {
    width: 112,
    height: 158,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: 'rgba(12, 18, 30, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(70, 95, 130, 0.65)',
  },
  cardFocus: {
    width: 112,
    height: 158,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#38D6FF',
    transform: [{ scale: 1.15 }],
    transitionMs: 180,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  title: {
    color: '#F5F8FF',
    textAlign: 'center',
    fontFamily: 0,
  },
});

function MainScreen() {
  return (
    <View style={styles.screen}>
      <Image source="BG" style={styles.bg} />
      <FlatList
        id="gamesList"
        horizontal
        initialFocus
        dataSource="CURRENT_MENU"
        windowSize={7}
        style={styles.gamesRow}
      >
        <Pressable style={styles.card} focusStyle={styles.cardFocus} action="RUN_GAME">
          <Image source="COVER" builtin="cover" resizeMode="cover" style={styles.cover} />
        </Pressable>
      </FlatList>
      <Text source="SELECTED_TITLE" style={styles.title} />
    </View>
  );
}

export default defineTheme({
  config: {
    name: ${JSON.stringify(name)},
    navMode: 'horizontal',
    animDurationMs: 200,
  },
  screens: {
    main: MainScreen,
  },
});
`;

  const writeIfMissing = (p: string, content: string) => {
    if (!fs.existsSync(p)) fs.writeFileSync(p, content, 'utf8');
  };

  writeIfMissing(path.join(absDir, 'package.json'), JSON.stringify(pkgJson, null, 2) + '\n');
  writeIfMissing(path.join(absDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2) + '\n');
  writeIfMissing(path.join(absDir, 'theme.tsx'), starterTsx);
  writeIfMissing(path.join(absDir, 'preview', 'games.json'), JSON.stringify(mockGames, null, 2) + '\n');

  console.log(`[oplui] Initialized theme project at: ${absDir}`);
  console.log(`[oplui] Run inside the theme folder: npm run dev  |  npm run build`);
}

function inspectBinary(filePath: string): void {
  const full = path.resolve(filePath);
  const buf = fs.readFileSync(full);
  if (buf.length < 108) {
    throw new Error(`File too small (${buf.length} bytes) to be a valid theme.oplui`);
  }
  const magic = buf.readUInt32LE(0);
  const version = buf.readUInt16LE(4);
  const nodeCount = buf.readUInt16LE(8);
  const styleCount = buf.readUInt16LE(10);
  const imageCount = buf.readUInt16LE(12);
  const stringTableSize = buf.readUInt32LE(16);
  const mainRoot = buf.readInt16LE(20);
  const infoRoot = buf.readInt16LE(22);
  const appsMainRoot = buf.readInt16LE(24);
  const appsInfoRoot = buf.readInt16LE(26);
  const navMode = buf.readUInt8(28);
  const gridColumns = buf.readUInt8(29);
  const animDurationMs = buf.readUInt16LE(30);

  const expectedSize = 108 + styleCount * 92 + nodeCount * 44 + imageCount * 4 + stringTableSize;
  console.log(`File:            ${full}`);
  console.log(`Magic:           0x${magic.toString(16).toUpperCase()} (${magic === OPLUI_MAGIC ? 'OK: OPRN' : 'INVALID'})`);
  console.log(`Version:         v${version}`);
  console.log(`Nodes:           ${nodeCount}`);
  console.log(`Styles:          ${styleCount}`);
  console.log(`Images:          ${imageCount}`);
  console.log(`String Table:    ${stringTableSize} bytes`);
  console.log(`Roots:           main=${mainRoot}, info=${infoRoot}, appsMain=${appsMainRoot}, appsInfo=${appsInfoRoot}`);
  console.log(`Navigation:      navMode=${navMode}, gridColumns=${gridColumns}, animDurationMs=${animDurationMs}ms`);
  console.log(`Size Check:      ${buf.length} bytes (expected ${expectedSize} bytes: ${buf.length === expectedSize ? 'OK' : 'MISMATCH'})`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') {
    printHelp();
    return;
  }

  if (cmd === 'init') {
    const targetDir = args[1];
    if (!targetDir || targetDir.startsWith('--')) {
      console.error('Missing directory. Usage: oplui init <themeDir> [--name <ThemeName>]');
      process.exit(1);
    }
    const nameIdx = args.indexOf('--name');
    const name = nameIdx >= 0 ? args[nameIdx + 1] : undefined;
    initThemeProject(targetDir, name);
    return;
  }

  if (cmd === 'dev') {
    const themeDir = args[1] && !args[1].startsWith('--') ? args[1] : '.';
    const typeCheck = !args.includes('--no-typecheck');
    const portIdx = args.indexOf('--port');
    const port = portIdx >= 0 ? Number(args[portIdx + 1]) : 4173;
    await startDevServer({ themeDir, port: Number.isFinite(port) ? port : 4173, typeCheck });
    return;
  }

  if (cmd === 'inspect') {
    const file = args[1];
    if (!file) {
      console.error('Missing file path. Usage: oplui inspect <theme.oplui>');
      process.exit(1);
    }
    inspectBinary(file);
    return;
  }

  if (cmd === 'build') {
    const themeDir = args[1] && !args[1].startsWith('--') ? args[1] : '.';
    const watch = args.includes('--watch') || args.includes('-w');
    const typeCheck = !args.includes('--no-typecheck');
    const outIdx = args.indexOf('--out');
    const outDir = outIdx >= 0 ? args[outIdx + 1] : undefined;

    if (watch) {
      watchTheme({ themeDir, outDir, typeCheck });
      return;
    }

    const t0 = performance.now();
    const res = await buildTheme({ themeDir, outDir, typeCheck });
    const ms = (performance.now() - t0).toFixed(1);
    console.log(`[oplui] Built: ${res.outPath}`);
    console.log(`[oplui] Conf:  ${res.confPath}${res.copiedAssets > 0 ? ` (+${res.copiedAssets} asset file(s))` : ''}`);
    console.log(
      `[oplui] Stats: ${res.stats.totalBytes} bytes | ${res.stats.nodes} nodes | ${res.stats.styles} styles | ${res.stats.images} images | ${res.stats.stringBytes}B strings (${ms}ms)`,
    );
    for (const w of res.warnings) {
      console.warn(`[oplui] Warning: ${w}`);
    }
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error('[oplui] Error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
