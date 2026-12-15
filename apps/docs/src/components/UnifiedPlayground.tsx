import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { transform } from 'sucrase';
import { MOCK_GAMES, type MockGame } from '../data/mockGames';
import { EXAMPLES } from '../docs/examples';
import { compileOplSnippet } from '../engine/oplRuntime';
import { OplPreviewCanvas } from '../engine/OplPreviewCanvas';
import type { LocaleMessages } from '../i18n';
import { CodeEditor } from './CodeEditor';

type ActivePs2Screen = 'main' | 'info' | 'mainMenu' | 'settings' | 'gameSettings';
type EditorTab = 'main' | 'info' | 'dialog';

interface DialogStyleObj {
  textColor?: string;
  uiTextColor?: string;
  selectedTextColor?: string;
  borderColor?: string;
  bgOverlay?: string;
  fontSlot?: number;
}

function evalDialogConfig(source: string): { cfg: DialogStyleObj | null; error: string | null } {
  try {
    const wrapped = source.replace(/export\s+default\b/, 'const __CFG__ =');
    const { code } = transform(wrapped, { transforms: ['typescript'] });
    const fn = new Function(`${code}\nreturn typeof __CFG__ !== 'undefined' ? __CFG__ : null;`);
    const cfg = fn();
    if (!cfg || typeof cfg !== 'object') {
      return { cfg: null, error: 'Must export default a dialog config object.' };
    }
    return { cfg: cfg as DialogStyleObj, error: null };
  } catch (err) {
    return { cfg: null, error: err instanceof Error ? err.message : String(err) };
  }
}

const MAIN_MENU_ITEMS = [
  'Settings',
  'Display Settings',
  'Audio Settings',
  'Controller Settings',
  'Block Devices',
  'Network Config',
  'Save Changes',
  '---GAP---',
  'About',
  'Exit',
  'Power Off',
];

const SETTINGS_ROWS = [
  { label: 'Debug colors', values: ['Off', 'On'] },
  { label: 'Exit path', values: ['<not set>', 'mc0:/BOOT/BOOT.ELF'] },
  { label: 'Default menu', values: ['BDM Games', 'ETH Games', 'HDD Games', 'Apps'] },
  { label: 'Last played auto start', values: ['Off', 'On'] },
  { label: 'Write operations', values: ['On', 'Off'] },
  { label: 'Remember last played game', values: ['On', 'Off'] },
  { label: 'Select button', values: ['Cross', 'Circle'] },
  { label: 'OK', values: [] },
];

const GAME_SETTINGS_ROWS = [
  { label: 'Mode 1 — Accurate Reads', values: ['Off', 'On'] },
  { label: 'Mode 2 — Synchronous Mode', values: ['Off', 'On'] },
  { label: 'Mode 3 — Unhook Syscalls', values: ['Off', 'On'] },
  { label: 'Mode 6 — Disable IGR', values: ['Off', 'On'] },
  { label: 'Configure GSM', values: [] },
  { label: 'Configure Cheat', values: [] },
  { label: 'Configure VMC', values: [] },
  { label: 'Save Changes', values: [] },
];

const PG_KEYS = {
  main: 'oplui-doc-pg-main',
  info: 'oplui-doc-pg-info',
  dialog: 'oplui-doc-pg-dialog',
  tab: 'oplui-doc-pg-tab',
} as const;

function readStorage(key: string, fallback: string): string {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? v : fallback;
  } catch {
    return fallback;
  }
}

export const UnifiedPlayground: React.FC<{ t: LocaleMessages }> = ({ t }) => {
  const [mainCode, setMainCode] = useState(() => readStorage(PG_KEYS.main, EXAMPLES.fullPlaygroundMain.trim()));
  const [infoCode, setInfoCode] = useState(() => readStorage(PG_KEYS.info, EXAMPLES.fullPlaygroundInfo.trim()));
  const [dialogCode, setDialogCode] = useState(() => readStorage(PG_KEYS.dialog, EXAMPLES.safeDialogConfig.trim()));

  const [aspect, setAspect] = useState<'4:3' | '16:9'>('16:9');
  const [editorTab, setEditorTab] = useState<EditorTab>(() => {
    const saved = readStorage(PG_KEYS.tab, 'main');
    return saved === 'info' || saved === 'dialog' ? saved : 'main';
  });
  const [screenStack, setScreenStack] = useState<ActivePs2Screen[]>(() => {
    const saved = readStorage(PG_KEYS.tab, 'main');
    if (saved === 'info') return ['main', 'info'];
    if (saved === 'dialog') return ['main', 'settings'];
    return ['main'];
  });
  const [selectedGame, setSelectedGame] = useState<MockGame>(MOCK_GAMES[0]);
  const [dialogCursor, setDialogCursor] = useState(0);
  const [dialogValues, setDialogValues] = useState<Record<string, number>>({});

  const actionRef = useRef<((cmd: string) => void) | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const currentScreen = screenStack[screenStack.length - 1];
  const isDialogScreen = currentScreen === 'mainMenu' || currentScreen === 'settings' || currentScreen === 'gameSettings';

  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(PG_KEYS.main, mainCode); } catch { /* ignore */ }
  }, [mainCode]);
  useEffect(() => {
    try { localStorage.setItem(PG_KEYS.info, infoCode); } catch { /* ignore */ }
  }, [infoCode]);
  useEffect(() => {
    try { localStorage.setItem(PG_KEYS.dialog, dialogCode); } catch { /* ignore */ }
  }, [dialogCode]);
  useEffect(() => {
    try { localStorage.setItem(PG_KEYS.tab, editorTab); } catch { /* ignore */ }
  }, [editorTab]);

  // Auto-focus dialog overlay when opened so keyboard (Num6 / Esc / Arrows) works immediately without clicking
  useEffect(() => {
    if (isDialogScreen) {
      dialogRef.current?.focus({ preventScroll: true });
    }
  }, [isDialogScreen, currentScreen]);

  const compiledMain = useMemo(() => compileOplSnippet(mainCode), [mainCode]);
  const compiledInfo = useMemo(() => compileOplSnippet(infoCode), [infoCode]);
  const parsedDialog = useMemo(() => evalDialogConfig(dialogCode), [dialogCode]);
  const dlg = parsedDialog.cfg || {};

  const pushScreen = useCallback((next: ActivePs2Screen) => {
    setHasInteracted(true);
    setScreenStack((prev) => (prev[prev.length - 1] === next ? prev : [...prev, next]));
    setDialogCursor(0);
    if (next === 'main') setEditorTab('main');
    else if (next === 'info') setEditorTab('info');
    else setEditorTab('dialog');
  }, []);

  const popScreen = useCallback(() => {
    setHasInteracted(true);
    setScreenStack((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.slice(0, -1);
      const top = next[next.length - 1];
      if (top === 'main') setEditorTab('main');
      else if (top === 'info') setEditorTab('info');
      else setEditorTab('dialog');
      return next;
    });
    setDialogCursor(0);
  }, []);

  const handleNavigateScreen = useCallback(
    (target: 'main' | 'info' | 'options' | 'mainMenu' | 'back') => {
      if (target === 'back') popScreen();
      else if (target === 'info') pushScreen('info');
      else if (target === 'options') pushScreen('gameSettings');
      else if (target === 'mainMenu') pushScreen('mainMenu');
      else if (target === 'main') {
        setScreenStack(['main']);
        setEditorTab('main');
      }
    },
    [popScreen, pushScreen],
  );

  const dialogSelectableCount =
    currentScreen === 'mainMenu'
      ? MAIN_MENU_ITEMS.filter((i) => i !== '---GAP---').length
      : currentScreen === 'settings'
        ? SETTINGS_ROWS.length
        : GAME_SETTINGS_ROWS.length;

  const handleDialogConfirm = useCallback(() => {
    if (currentScreen === 'mainMenu') {
      if (dialogCursor === 0 || dialogCursor === 1) {
        pushScreen('settings');
      } else {
        popScreen();
      }
      return;
    }
    const rows = currentScreen === 'settings' ? SETTINGS_ROWS : GAME_SETTINGS_ROWS;
    const row = rows[dialogCursor];
    if (!row) return;
    if (row.values.length === 0) {
      popScreen();
      return;
    }
    const key = `${currentScreen}:${dialogCursor}`;
    setDialogValues((prev) => ({ ...prev, [key]: ((prev[key] || 0) + 1) % row.values.length }));
  }, [currentScreen, dialogCursor, popScreen, pushScreen]);

  const sendCommand = (cmd: string) => {
    if (isDialogScreen) {
      if (cmd === 'up') setDialogCursor((c) => Math.max(0, c - 1));
      else if (cmd === 'down') setDialogCursor((c) => Math.min(dialogSelectableCount - 1, c + 1));
      else if (cmd === 'confirm') handleDialogConfirm();
      else if (cmd === 'back') popScreen();
      return;
    }
    actionRef.current?.(cmd);
  };

  const activeCode = editorTab === 'main' ? mainCode : editorTab === 'info' ? infoCode : dialogCode;
  const activeInitial =
    editorTab === 'main'
      ? EXAMPLES.fullPlaygroundMain.trim()
      : editorTab === 'info'
        ? EXAMPLES.fullPlaygroundInfo.trim()
        : EXAMPLES.safeDialogConfig.trim();
  const isDirty = activeCode !== activeInitial;

  const setActiveCode = (next: string) => {
    if (editorTab === 'main') setMainCode(next);
    else if (editorTab === 'info') setInfoCode(next);
    else setDialogCode(next);
  };

  const screenBadgeLabel =
    currentScreen === 'main'
      ? 'MainScreen'
      : currentScreen === 'info'
        ? 'InfoScreen (□)'
        : currentScreen === 'mainMenu'
          ? 'Main Menu (Start)'
          : currentScreen === 'settings'
            ? 'Settings (dia.c)'
            : 'Game Settings (△)';

  const textColor = dlg.textColor || '#EBF2FF';
  const uiTextColor = dlg.uiTextColor || '#96B9E1';
  const selTextColor = dlg.selectedTextColor || '#38D6FF';
  const borderColor = dlg.borderColor || '#4682BE';
  const bgOverlay = dlg.bgOverlay || 'rgba(8, 14, 26, 0.82)';
  const fontSizes = [15, 18, 21, 13];
  const dialogFontSize = fontSizes[dlg.fontSlot ?? 0] || 15;
  let mainMenuSelectableIdx = 0;

  const selectEditorTab = (tab: EditorTab) => {
    setEditorTab(tab);
    if (tab === 'main') {
      setScreenStack(['main']);
    } else if (tab === 'info') {
      setScreenStack(['main', 'info']);
    } else if (tab === 'dialog' && !isDialogScreen) {
      setScreenStack((prev) => [...prev, 'settings']);
      setDialogCursor(0);
    }
  };

  return (
    <div className="example-card">
      <div className="example-header">
        <div>
          <h4 className="example-title">
            PS2 Live Screen · <span style={{ color: 'var(--accent)' }}>{screenBadgeLabel}</span>
          </h4>
          <p className="example-desc">{t.sections.playground.lead}</p>
        </div>
        <div className="example-actions">
          <div className="pill-group">
            <button className={aspect === '4:3' ? 'active' : ''} onClick={() => setAspect('4:3')}>4:3</button>
            <button className={aspect === '16:9' ? 'active' : ''} onClick={() => setAspect('16:9')}>16:9</button>
          </div>
          {currentScreen !== 'main' && (
            <button className="btn-secondary" onClick={popScreen}>○ Back</button>
          )}
        </div>
      </div>

      {/* SINGLE UNIFIED PS2 SCREEN */}
      <div className="example-stage">
        {!isDialogScreen ? (
          <OplPreviewCanvas
            root={currentScreen === 'info' ? compiledInfo.root : compiledMain.root}
            error={currentScreen === 'info' ? compiledInfo.error : compiledMain.error}
            aspect={aspect}
            height={380}
            interactive
            autoFocusKey={hasInteracted ? `${currentScreen}:${screenStack.length}` : undefined}
            onActionRef={actionRef}
            onNavigateScreen={handleNavigateScreen}
            onSelectedGameChange={setSelectedGame}
          />
        ) : (
          <div
            ref={dialogRef}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') { e.preventDefault(); sendCommand('up'); }
              else if (e.key === 'ArrowDown') { e.preventDefault(); sendCommand('down'); }
              else if (e.code === 'Numpad2' || e.key === '2' || e.key === 'Enter') { e.preventDefault(); sendCommand('confirm'); }
              else if (e.code === 'Numpad6' || e.key === '6' || e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); sendCommand('back'); }
            }}
            style={{
              width: '100%',
              height: 380,
              borderRadius: 8,
              position: 'relative',
              overflow: 'hidden',
              background: 'radial-gradient(ellipse at 25% 25%, #123c73 0%, #0a1f42 45%, #040914 100%)',
              outline: '2px solid #38d6ff',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: bgOverlay,
                display: 'flex',
                flexDirection: 'column',
                padding: '18px 26px 12px',
                color: textColor,
                fontSize: dialogFontSize,
              }}
            >
              {parsedDialog.error ? (
                <div style={{ color: '#ff7b72', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                  {parsedDialog.error}
                </div>
              ) : currentScreen === 'mainMenu' ? (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 4 }}>
                  {MAIN_MENU_ITEMS.map((item, i) => {
                    if (item === '---GAP---') return <div key={`g-${i}`} style={{ height: 8 }} />;
                    const idx = mainMenuSelectableIdx++;
                    const isSel = idx === dialogCursor;
                    return (
                      <div
                        key={item}
                        onClick={() => { setDialogCursor(idx); if (idx === 0 || idx === 1) pushScreen('settings'); }}
                        style={{
                          cursor: 'pointer',
                          color: isSel ? selTextColor : textColor,
                          fontWeight: isSel ? 700 : 400,
                          lineHeight: '22px',
                        }}
                      >
                        {item}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                    <span style={{ color: currentScreen === 'gameSettings' ? selTextColor : uiTextColor, fontWeight: 700 }}>
                      {currentScreen === 'settings' ? '- Settings -' : selectedGame.title}
                    </span>
                    {currentScreen === 'gameSettings' && (
                      <span style={{ color: textColor, fontSize: 13 }}>{selectedGame.id} · Game Settings</span>
                    )}
                  </div>
                  <div style={{ height: 1, backgroundColor: borderColor, marginBottom: 12 }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(currentScreen === 'settings' ? SETTINGS_ROWS : GAME_SETTINGS_ROWS).map((row, idx) => {
                      const isSel = idx === dialogCursor;
                      const key = `${currentScreen}:${idx}`;
                      const val = row.values.length > 0 ? row.values[dialogValues[key] || 0] : null;
                      const isBtn = val === null;
                      return (
                        <div
                          key={row.label}
                          onClick={() => { setDialogCursor(idx); if (isSel) handleDialogConfirm(); }}
                          style={{ display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer' }}
                        >
                          <span
                            style={{
                              width: isBtn ? 'auto' : 240,
                              color: isBtn ? (isSel ? selTextColor : uiTextColor) : textColor,
                              padding: isBtn && isSel ? '2px 8px' : '2px 0',
                              borderRadius: 3,
                              backgroundColor: isBtn && isSel ? 'rgba(255,255,255,0.12)' : 'transparent',
                              border: isBtn && isSel ? `1px solid ${borderColor}` : '1px solid transparent',
                              fontWeight: isBtn ? 600 : 400,
                            }}
                          >
                            {row.label}
                          </span>
                          {val !== null && (
                            <span
                              style={{
                                color: isSel ? selTextColor : uiTextColor,
                                padding: '2px 8px',
                                borderRadius: 3,
                                backgroundColor: isSel ? 'rgba(255,255,255,0.12)' : 'transparent',
                                border: isSel ? `1px solid ${borderColor}` : '1px solid transparent',
                                fontWeight: isSel ? 600 : 400,
                              }}
                            >
                              {val}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, paddingTop: 6, fontSize: 13 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <img src="./builtin/cross.png" alt="" style={{ width: 15, height: 15 }} /> Select
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <img src="./builtin/circle.png" alt="" style={{ width: 15, height: 15 }} /> Back
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Unified PS2 Controller Bar (onMouseDown preventDefault keeps keyboard focus on PS2 screen) */}
        <div className="ps2-pad-bar">
          <span className="pad-hint">{t.ui.padHint}</span>
          <div className="pad-buttons" onMouseDown={(e) => e.preventDefault()}>
            <button onClick={() => sendCommand('left')}>◀</button>
            <button onClick={() => sendCommand('up')}>▲</button>
            <button onClick={() => sendCommand('down')}>▼</button>
            <button onClick={() => sendCommand('right')}>▶</button>
            <button className="ps2-cross" onClick={() => sendCommand('confirm')}>× (Num2)</button>
            <button className="ps2-circle" onClick={() => sendCommand('back')}>○ (Num6)</button>
            <button className="ps2-square" onClick={() => sendCommand('info')}>□ Info (Num4)</button>
            <button className="ps2-triangle" onClick={() => sendCommand('options')}>△ Options (Num8)</button>
            <button onClick={() => sendCommand('start')}>Start (Num9)</button>
          </div>
        </div>
      </div>

      {/* Browser / VS Code-style file tabs for the Unified PS2 Screen */}
      <div className="code-editor-wrap">
        <div className="ide-tabbar">
          <div className="ide-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={editorTab === 'main'}
              className={`ide-tab ${editorTab === 'main' ? 'active' : ''}`}
              onClick={() => selectEditorTab('main')}
            >
              <span className="ide-tab-badge">TSX</span>
              <span>MainScreen.tsx</span>
              {mainCode !== EXAMPLES.fullPlaygroundMain.trim() && <span className="ide-dirty-dot" title="Modified" />}
            </button>
            <button
              role="tab"
              aria-selected={editorTab === 'info'}
              className={`ide-tab ${editorTab === 'info' ? 'active' : ''}`}
              onClick={() => selectEditorTab('info')}
            >
              <span className="ide-tab-badge">TSX</span>
              <span>InfoScreen.tsx</span>
              {infoCode !== EXAMPLES.fullPlaygroundInfo.trim() && <span className="ide-dirty-dot" title="Modified" />}
            </button>
            <button
              role="tab"
              aria-selected={editorTab === 'dialog'}
              className={`ide-tab ${editorTab === 'dialog' ? 'active' : ''}`}
              onClick={() => selectEditorTab('dialog')}
            >
              <span className="ide-tab-badge lock">TS</span>
              <span>dialog.config.ts</span>
              {dialogCode !== EXAMPLES.safeDialogConfig.trim() && <span className="ide-dirty-dot" title="Modified" />}
            </button>
          </div>
          {isDirty && (
            <button className="btn-reset-sm ide-reset-btn" onClick={() => setActiveCode(activeInitial)}>
              {t.ui.resetCode}
            </button>
          )}
        </div>
        <CodeEditor value={activeCode} onChange={setActiveCode} minRows={12} maxRows={24} />
      </div>
    </div>
  );
};
