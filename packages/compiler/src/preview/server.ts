import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import type { OplChild, OplElement, OplStyle, StyleProp, ThemeDefinition } from '../sdk/types.js';
import { loadThemeDefinition } from '../compiler/build.js';
import { parseColor } from '../compiler/color.js';
import { renderPreviewHtml } from './html.js';

const BUILTIN_GFX_DIR = path.resolve(import.meta.dirname, '..', '..', 'opl-exported-assets', 'gfx');

interface MockGame {
  id: string;
  title: string;
  device?: string;
  cover?: string;
  bg?: string;
  disc?: string;
  logo?: string;
  scr?: string;
  scr2?: string;
  attrs?: Record<string, string>;
}

const DEFAULT_MOCK_GAMES: MockGame[] = [
  {
    id: 'SCUS_974.81',
    title: 'God of War II',
    device: 'BDM',
    attrs: { Genre: 'Action / Adventure', Developer: 'Santa Monica Studio', Release: '2007', Size: '7.94 GB', Rating: '5' },
  },
  {
    id: 'SCUS_974.72',
    title: 'Shadow of the Colossus',
    device: 'BDM',
    attrs: { Genre: 'Action / Adventure', Developer: 'Team Ico', Release: '2005', Size: '2.56 GB', Rating: '5' },
  },
  {
    id: 'SLUS_209.46',
    title: 'Grand Theft Auto: San Andreas',
    device: 'BDM',
    attrs: { Genre: 'Open World', Developer: 'Rockstar North', Release: '2004', Size: '4.19 GB', Rating: '5' },
  },
  {
    id: 'SCUS_973.28',
    title: 'Gran Turismo 4',
    device: 'BDM',
    attrs: { Genre: 'Racing Simulation', Developer: 'Polyphony Digital', Release: '2004', Size: '5.35 GB', Rating: '5' },
  },
  {
    id: 'SLUS_209.15',
    title: 'Metal Gear Solid 3: Snake Eater',
    device: 'BDM',
    attrs: { Genre: 'Stealth Action', Developer: 'Konami', Release: '2004', Size: '4.31 GB', Rating: '5' },
  },
  {
    id: 'SLUS_211.34',
    title: 'Resident Evil 4',
    device: 'BDM',
    attrs: { Genre: 'Survival Horror', Developer: 'Capcom', Release: '2005', Size: '4.12 GB', Rating: '5' },
  },
  {
    id: 'APP_WLE',
    title: 'wLaunchELF 4.43x',
    device: 'APPS',
    attrs: { Genre: 'File Manager', Developer: 'PS2 Homebrew', Release: '2024', Size: '1.2 MB' },
  },
];

function flattenStyle(prop: StyleProp): OplStyle | null {
  if (!prop) return null;
  if (Array.isArray(prop)) {
    const acc: OplStyle = {};
    let hasAny = false;
    for (const item of prop) {
      const sub = flattenStyle(item);
      if (sub) { Object.assign(acc, sub); hasAny = true; }
    }
    return hasAny ? acc : null;
  }
  return prop;
}

function serializeStyle(prop: StyleProp) {
  const s = flattenStyle(prop);
  if (!s) return null;
  return {
    ...s,
    backgroundColorRgba: parseColor(s.backgroundColor, [0, 0, 0, 0]),
    borderColorRgba: parseColor(s.borderColor, [0, 0, 0, 0]),
    colorRgba: parseColor(s.color, [255, 255, 255, 255]),
    tintColorRgba: parseColor(s.tintColor, [0, 0, 0, 0]),
  };
}

function extractText(children: OplChild[]): string {
  const out: string[] = [];
  const walk = (list: OplChild[]) => {
    for (const c of list) {
      if (typeof c === 'string' || typeof c === 'number') out.push(String(c));
      else if (Array.isArray(c)) walk(c);
    }
  };
  walk(children);
  return out.join('');
}

function serializeElement(el: OplElement): Record<string, unknown> {
  const p = el.props as Record<string, any>;
  const children: Record<string, unknown>[] = [];
  const walk = (list: OplChild[]) => {
    for (const c of list) {
      if (!c || typeof c !== 'object') continue;
      if (Array.isArray(c)) walk(c);
      else if (c.$$opl) {
        if (c.type === 'Fragment') walk(c.children);
        else children.push(serializeElement(c));
      }
    }
  };
  walk(el.children);

  return {
    type: el.type,
    id: p.id,
    textSource: p.source,
    attrKey: p.attrKey,
    numberOfLines: p.numberOfLines,
    text: el.type === 'Text' ? extractText(el.children) : undefined,
    imageSource: p.source,
    builtin: p.builtin,
    image: p.image,
    resizeMode: p.resizeMode,
    skipDisabled: !!p.skipDisabled,
    skipUnrecognized: !!p.skipUnrecognized,
    horizontal: !!p.horizontal,
    numColumns: p.numColumns ?? 1,
    windowSize: p.windowSize ?? 0,
    scrollMode: p.scrollMode,
    dataSource: p.dataSource ?? 'CURRENT_MENU',
    action: p.action ?? 'NONE',
    focusTarget: p.focusTarget,
    initialFocus: !!p.initialFocus,
    focusRestore: !!p.focusRestore,
    hideDisabled: !!p.hideDisabled,
    hideUnrecognized: !!p.hideUnrecognized,
    nextFocusUp: p.nextFocusUp,
    nextFocusDown: p.nextFocusDown,
    nextFocusLeft: p.nextFocusLeft,
    nextFocusRight: p.nextFocusRight,
    style: serializeStyle(p.style),
    focusStyle: serializeStyle(p.focusStyle),
    selectedStyle: serializeStyle(p.selectedStyle),
    disabledStyle: serializeStyle(p.disabledStyle),
    unrecognizedStyle: serializeStyle(p.unrecognizedStyle),
    children,
  };
}

function loadMockGames(themeDir: string): MockGame[] {
  const mockPath = path.join(themeDir, 'preview', 'games.json');
  if (fs.existsSync(mockPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(mockPath, 'utf8'));
      if (Array.isArray(parsed)) return parsed as MockGame[];
    } catch {
      // Fall back to defaults on invalid JSON
    }
  }
  return DEFAULT_MOCK_GAMES;
}

function serializeConfig(def: ThemeDefinition) {
  const cfg = def.config ?? {};
  const dlg = cfg.dialog ?? {};
  return {
    ...cfg,
    dialog: {
      ...dlg,
      textColorRgba: parseColor(dlg.textColor, [235, 242, 255, 255]),
      uiTextColorRgba: parseColor(dlg.uiTextColor, [150, 185, 225, 255]),
      selectedTextColorRgba: parseColor(dlg.selectedTextColor, [56, 214, 255, 255]),
      borderColorRgba: parseColor(dlg.borderColor, [70, 130, 190, 255]),
      bgOverlayRgba: parseColor(dlg.bgOverlay, [8, 14, 26, 200]),
    },
  };
}

function findBuiltinFile(name: string): string | null {
  if (!fs.existsSync(BUILTIN_GFX_DIR)) return null;
  const direct = path.join(BUILTIN_GFX_DIR, name);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  const lower = name.toLowerCase();
  for (const f of fs.readdirSync(BUILTIN_GFX_DIR)) {
    if (f.toLowerCase() === lower) return path.join(BUILTIN_GFX_DIR, f);
  }
  return null;
}

function mimeForFile(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.ttf') return 'font/ttf';
  if (ext === '.otf') return 'font/otf';
  return 'application/octet-stream';
}

export async function startDevServer(options: {
  themeDir: string;
  port?: number;
  typeCheck?: boolean;
}): Promise<void> {
  const themeDir = path.resolve(options.themeDir);
  const startPort = options.port ?? 4173;
  const sseClients = new Set<http.ServerResponse>();

  let latestPayload: Record<string, unknown> = { error: 'Loading theme...' };

  const rebuild = async () => {
    const t0 = performance.now();
    try {
      const { def, packed } = await loadThemeDefinition({
        themeDir,
        typeCheck: options.typeCheck,
      });
      const resolveScr = (s: ThemeDefinition['screens'][keyof ThemeDefinition['screens']]) => {
        if (!s) return null;
        return serializeElement(typeof s === 'function' ? s() : s);
      };
      latestPayload = {
        config: serializeConfig(def),
        screens: {
          main: resolveScr(def.screens.main),
          info: resolveScr(def.screens.info),
          appsMain: resolveScr(def.screens.appsMain),
          appsInfo: resolveScr(def.screens.appsInfo),
        },
        games: loadMockGames(themeDir),
        stats: packed.stats,
        warnings: packed.warnings,
      };
      const ms = (performance.now() - t0).toFixed(0);
      console.log(
        `[oplui dev] Rebuilt (${packed.stats.nodes} nodes, ${packed.stats.totalBytes}B) in ${ms}ms`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      latestPayload = { error: msg };
      console.error(`[oplui dev] Error:\n${msg}`);
    }

    for (const res of sseClients) {
      res.write('data: reload\n\n');
    }
  };

  await rebuild();

  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

    if (urlPath === '/' || urlPath === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(renderPreviewHtml());
      return;
    }

    if (urlPath === '/api/state') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(latestPayload));
      return;
    }

    if (urlPath === '/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });
      res.write(': connected\n\n');
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    if (urlPath.startsWith('/__builtin__/')) {
      const fileName = path.basename(urlPath.slice('/__builtin__/'.length));
      const found = findBuiltinFile(fileName);
      if (found) {
        res.writeHead(200, { 'Content-Type': mimeForFile(found) });
        fs.createReadStream(found).pipe(res);
        return;
      }
    }

    if (urlPath.startsWith('/__theme__/')) {
      const rel = urlPath.slice('/__theme__/'.length);
      const target = path.resolve(themeDir, rel);
      if (target.startsWith(themeDir) && fs.existsSync(target) && fs.statSync(target).isFile()) {
        res.writeHead(200, { 'Content-Type': mimeForFile(target) });
        fs.createReadStream(target).pipe(res);
        return;
      }
    }

    if (urlPath.startsWith('/__preview__/')) {
      const rel = urlPath.slice('/__preview__/'.length);
      const previewRoot = path.join(themeDir, 'preview');
      const target = path.resolve(previewRoot, rel);
      if (target.startsWith(previewRoot) && fs.existsSync(target) && fs.statSync(target).isFile()) {
        res.writeHead(200, { 'Content-Type': mimeForFile(target) });
        fs.createReadStream(target).pipe(res);
        return;
      }
    }

    res.writeHead(404);
    res.end('Not found');
  });

  // Auto-increment port if busy (4173 -> 4174 -> ...)
  const listenOnFreePort = (port: number): Promise<number> =>
    new Promise((resolve, reject) => {
      server.once('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'EADDRINUSE') {
          resolve(listenOnFreePort(port + 1));
        } else {
          reject(err);
        }
      });
      server.listen(port, '127.0.0.1', () => resolve(port));
    });

  const activePort = await listenOnFreePort(startPort);
  console.log(`[oplui dev] Live Preview running at: http://localhost:${activePort}`);
  console.log(`[oplui dev] Watching: ${themeDir} (Ctrl+C to stop)`);

  let timer: NodeJS.Timeout | null = null;
  fs.watch(themeDir, { recursive: true }, (_event, filename) => {
    if (!filename || filename.includes('dist') || filename.includes('node_modules')) return;
    if (!/\.(tsx?|json|png)$/i.test(filename)) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void rebuild(), 120);
  });
}
