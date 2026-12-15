import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import type { ThemeConfig, ThemeDefinition } from '../sdk/types.js';
import { packTheme, type ImageRef, type PackResult } from './packer.js';
import { validateOplPng } from './png.js';

export interface BuildOptions {
  themeDir: string;
  outDir?: string;
  entryFile?: string;
  typeCheck?: boolean;
}

const SDK_DIST_DIR = path.resolve(import.meta.dirname, '..', 'sdk');
const SDK_INDEX_URL = pathToFileURL(path.join(SDK_DIST_DIR, 'index.js')).href;
const SDK_JSX_URL = pathToFileURL(path.join(SDK_DIST_DIR, 'jsx-runtime.js')).href;
const SDK_INDEX_DTS = path.join(SDK_DIST_DIR, 'index.d.ts');
const SDK_JSX_DTS = path.join(SDK_DIST_DIR, 'jsx-runtime.d.ts');

function findEntryFile(themeDir: string, explicit?: string): string {
  if (explicit) {
    const full = path.resolve(themeDir, explicit);
    if (!fs.existsSync(full)) throw new Error(`Entry file not found: ${full}`);
    return full;
  }
  const candidates = ['theme.tsx', 'theme.ts', 'src/theme.tsx', 'src/theme.ts', 'index.tsx', 'index.ts'];
  for (const c of candidates) {
    const full = path.join(themeDir, c);
    if (fs.existsSync(full)) return full;
  }
  throw new Error(
    `No theme entry file found in "${themeDir}". Expected one of: ${candidates.join(', ')}`,
  );
}

function collectTsFiles(dir: string): string[] {
  const files: string[] = [];
  const walk = (d: string) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (
        entry.name === 'node_modules' ||
        entry.name === 'dist' ||
        entry.name === 'preview' ||
        entry.name.startsWith('.')
      ) {
        continue;
      }
      const fullPath = path.join(d, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && /\.(tsx?)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
        files.push(fullPath);
      }
    }
  };
  walk(dir);
  return files;
}

function typeCheckTheme(themeDir: string, files: string[]): void {
  const compilerOptions: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    jsx: ts.JsxEmit.ReactJSX,
    jsxImportSource: 'oplui',
    baseUrl: themeDir,
    paths: {
      oplui: [SDK_INDEX_DTS],
      'oplui-compiler': [SDK_INDEX_DTS],
      'oplui/jsx-runtime': [SDK_JSX_DTS],
      'oplui/jsx-dev-runtime': [SDK_JSX_DTS],
      'oplui-compiler/jsx-runtime': [SDK_JSX_DTS],
      'oplui-compiler/jsx-dev-runtime': [SDK_JSX_DTS],
    },
    strict: true,
    noEmit: true,
    skipLibCheck: true,
  };

  const program = ts.createProgram(files, compilerOptions);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length > 0) {
    const formatted = diagnostics.map((d) => {
      const msg = ts.flattenDiagnosticMessageText(d.messageText, '\n');
      if (d.file && d.start !== undefined) {
        const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
        const rel = path.relative(themeDir, d.file.fileName);
        return `  ${rel}(${line + 1},${character + 1}): TS${d.code} ${msg}`;
      }
      return `  TS${d.code}: ${msg}`;
    });
    throw new Error(`TypeScript type-check failed:\n${formatted.join('\n')}`);
  }
}

function rewriteSpecifiers(code: string, fromDir: string): string {
  return code.replace(
    /(from\s+['"]|import\s*\(\s*['"]|import\s+['"])([^'"]+)(['"])/g,
    (match, prefix: string, spec: string, suffix: string) => {
      if (spec === 'oplui' || spec === 'oplui-compiler') {
        return `${prefix}${SDK_INDEX_URL}${suffix}`;
      }
      if (
        spec === 'oplui/jsx-runtime' ||
        spec === 'oplui/jsx-dev-runtime' ||
        spec === 'oplui-compiler/jsx-runtime' ||
        spec === 'oplui-compiler/jsx-dev-runtime'
      ) {
        return `${prefix}${SDK_JSX_URL}${suffix}`;
      }
      if (spec.startsWith('.')) {
        const cleaned = spec.replace(/\.(tsx?|jsx?)$/, '');
        const resolvedBase = path.resolve(fromDir, cleaned);
        const candidates = [
          resolvedBase + '.tsx',
          resolvedBase + '.ts',
          path.join(resolvedBase, 'index.tsx'),
          path.join(resolvedBase, 'index.ts'),
        ];
        for (const cand of candidates) {
          if (fs.existsSync(cand)) {
            const rel = path.relative(fromDir, cand).replace(/\.(tsx?)$/, '.mjs').replace(/\\/g, '/');
            const normalized = rel.startsWith('.') ? rel : './' + rel;
            return `${prefix}${normalized}${suffix}`;
          }
        }
      }
      return match;
    },
  );
}

function transpileTree(sourceDir: string, files: string[], tempDir: string): void {
  for (const fullPath of files) {
    const rel = path.relative(sourceDir, fullPath);
    const outPath = path.join(tempDir, rel.replace(/\.(tsx?)$/, '.mjs'));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });

    const source = fs.readFileSync(fullPath, 'utf8');
    const transpiled = ts.transpileModule(source, {
      fileName: fullPath,
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
        jsx: ts.JsxEmit.ReactJSX,
        jsxImportSource: 'oplui-compiler',
        esModuleInterop: true,
      },
      reportDiagnostics: true,
    });

    if (transpiled.diagnostics && transpiled.diagnostics.length > 0) {
      const msg = transpiled.diagnostics
        .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'))
        .join('\n');
      throw new Error(`TypeScript syntax error in ${rel}:\n${msg}`);
    }

    const rewritten = rewriteSpecifiers(transpiled.outputText, path.dirname(fullPath));
    fs.writeFileSync(outPath, rewritten, 'utf8');
  }
}

export function generateConfThemeCfg(cfg: ThemeConfig | undefined): string {
  const lines: string[] = [
    `# ${cfg?.name ?? 'OPL-UI v4 Theme'} (generated by oplui-compiler)`,
    'use_default=1',
  ];

  if (cfg?.fonts && cfg.fonts.length > 0) {
    cfg.fonts.slice(0, 16).forEach((font, slot) => {
      const normalized = font.file.replace(/\\/g, '/').replace(/^\.\//, '');
      if (slot === 0) {
        lines.push(`default_font=${normalized}`);
        if (font.size && font.size > 0) lines.push(`default_font_size=${Math.round(font.size)}`);
      } else {
        lines.push(`font${slot}=${normalized}`);
        if (font.size && font.size > 0) lines.push(`font${slot}_size=${Math.round(font.size)}`);
      }
    });
  }

  return lines.join('\n') + '\n';
}

export function validateAndCollectAssets(
  themeDir: string,
  referencedImages: ImageRef[],
  cfg: ThemeConfig | undefined,
  warnings: string[],
): string[] {
  const filesToCopy: string[] = [];

  for (const img of referencedImages) {
    if (img.isBuiltin) continue;

    // Local image: must exist as a valid .png in themeDir
    const candidates = [
      path.join(themeDir, img.sourcePath),
      path.join(themeDir, img.binaryName + '.png'),
    ];
    const found = candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    if (!found) {
      throw new Error(
        `Local image "${img.sourcePath}" not found in theme folder. (If you meant a built-in OPL icon, use builtin="${img.binaryName}" instead of image="...".)`,
      );
    }

    const pngInfo = validateOplPng(found, img.sourcePath);
    warnings.push(...pngInfo.warnings);
    filesToCopy.push(found);
  }

  if (cfg?.fonts) {
    for (const font of cfg.fonts.slice(0, 16)) {
      const src = path.join(themeDir, font.file);
      if (fs.existsSync(src) && fs.statSync(src).isFile()) {
        filesToCopy.push(src);
      } else {
        warnings.push(`Configured font file "${font.file}" was not found in theme folder.`);
      }
    }
  }

  return filesToCopy;
}

export async function loadThemeDefinition(
  options: BuildOptions,
): Promise<{ def: ThemeDefinition; packed: PackResult; filesToCopy: string[] }> {
  const themeDir = path.resolve(options.themeDir);
  const entryPath = findEntryFile(themeDir, options.entryFile);
  const files = collectTsFiles(themeDir);

  if (options.typeCheck !== false) {
    typeCheckTheme(themeDir, files);
  }

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'oplui-build-'));
  try {
    transpileTree(themeDir, files, tempDir);
    const relEntry = path.relative(themeDir, entryPath).replace(/\.(tsx?)$/, '.mjs');
    const tempEntry = path.join(tempDir, relEntry);
    const mod = await import(`${pathToFileURL(tempEntry).href}?t=${Date.now()}`);
    const def = mod.default as ThemeDefinition | undefined;

    if (!def || typeof def !== 'object' || !def.screens) {
      throw new Error(
        `Entry file "${path.basename(entryPath)}" must default-export defineTheme({ config, screens }).`,
      );
    }

    const packed = packTheme(def);
    const filesToCopy = validateAndCollectAssets(
      themeDir,
      packed.referencedImages,
      def.config,
      packed.warnings,
    );

    return { def, packed, filesToCopy };
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

export async function buildTheme(
  options: BuildOptions,
): Promise<PackResult & { outPath: string; confPath: string; copiedAssets: number }> {
  const themeDir = path.resolve(options.themeDir);
  const outDir = path.resolve(options.outDir ?? path.join(themeDir, 'dist'));

  const { def, packed, filesToCopy } = await loadThemeDefinition(options);

  // Clean outDir before writing so no stale unused assets ever remain in dist/
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const outPath = path.join(outDir, 'theme.oplui');
  fs.writeFileSync(outPath, packed.buffer);

  const confPath = path.join(outDir, 'conf_theme.cfg');
  fs.writeFileSync(confPath, generateConfThemeCfg(def.config), 'utf8');

  let copiedAssets = 0;
  for (const src of filesToCopy) {
    const rel = path.relative(themeDir, src);
    const dest = path.join(outDir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    copiedAssets++;
  }

  return { ...packed, outPath, confPath, copiedAssets };
}

export function watchTheme(options: BuildOptions): void {
  const themeDir = path.resolve(options.themeDir);
  let timer: NodeJS.Timeout | null = null;

  const run = async () => {
    const t0 = performance.now();
    try {
      const res = await buildTheme(options);
      const ms = (performance.now() - t0).toFixed(1);
      console.log(
        `[oplui] Built ${res.outPath} (${res.stats.totalBytes} bytes, ${res.stats.nodes} nodes, ${res.stats.styles} styles) in ${ms}ms`,
      );
      for (const w of res.warnings) {
        console.warn(`[oplui] Warning: ${w}`);
      }
    } catch (err) {
      console.error(`[oplui] Build error:`, err instanceof Error ? err.message : err);
    }
  };

  void run();
  console.log(`[oplui] Watching ${themeDir} for .ts/.tsx changes (Ctrl+C to stop)...`);

  fs.watch(themeDir, { recursive: true }, (_event, filename) => {
    if (!filename || filename.includes('dist') || filename.includes('node_modules')) return;
    if (!/\.(tsx?)$/.test(filename)) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void run(), 120);
  });
}
