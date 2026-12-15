import React, { useEffect, useState } from 'react';
import { LiveExample } from './components/LiveExample';
import { UnifiedPlayground } from './components/UnifiedPlayground';
import { EXAMPLES } from './docs/examples';
import {
  getStylesForComponent,
  getUnsupportedStylesForComponent,
  STYLE_CATALOG,
  type StyleAnimKind,
  type StyleCatalogItem,
  type StyleComponentKey,
  type StyleGroupKey,
} from './docs/styleCatalog';
import {
  DEFAULT_LOCALE,
  detectInitialLocale,
  LOCALES,
  saveLocale,
  type LocaleMessages,
  type PropDocRow,
} from './i18n';

type SectionId =
  | 'overview'
  | 'constants'
  | 'view'
  | 'text'
  | 'image'
  | 'pressable'
  | 'flatlist'
  | 'styles'
  | 'playground';
type ThemeMode = 'system' | 'light' | 'dark';

const VALID_SECTIONS: SectionId[] = [
  'overview',
  'constants',
  'view',
  'text',
  'image',
  'pressable',
  'flatlist',
  'styles',
  'playground',
];

function loadSectionFromHash(): SectionId {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'touchable') return 'pressable';
  return (VALID_SECTIONS.includes(hash as SectionId) ? hash : 'overview') as SectionId;
}

const THEME_STORAGE_KEY = 'oplui-doc-theme';

function loadInitialThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch {
    // ignore
  }
  return 'system';
}

const NAV_ITEMS: Array<{ id: SectionId; badge?: string }> = [
  { id: 'overview' },
  { id: 'constants', badge: 'Start' },
  { id: 'view', badge: 'Layout' },
  { id: 'text', badge: 'Text' },
  { id: 'image', badge: 'Art' },
  { id: 'pressable', badge: 'Focus' },
  { id: 'flatlist', badge: 'List' },
  { id: 'styles' },
  { id: 'playground', badge: 'Live' },
];

const STYLE_GROUPS: StyleGroupKey[] = ['layout', 'spacing', 'visual', 'text', 'motion'];

const QUICK_START_CLI = `# 1. Scaffold a new theme folder
oplui init thm_MyTheme --name "My PS2 Theme"

# 2. Live preview in the browser (4:3 / 16:9 + D-pad)
oplui dev thm_MyTheme

# 3. Type-check, validate PNGs & compile dist/theme.oplui + conf_theme.cfg
oplui build thm_MyTheme

# 4. Inspect binary header, node/style counts & size
oplui inspect thm_MyTheme/dist/theme.oplui`;

const QUICK_START_THEME = `import { defineTheme, FlatList, Image, Pressable, StyleSheet, Text, View } from 'oplui';

const styles = StyleSheet.create({
  screen: { width: '100%', height: '100%', padding: 24, gap: 16, backgroundColor: '#0A0F1C' },
  card: { width: 110, height: 156, borderRadius: 10, overflow: 'hidden', opacity: 0.72 },
  cardFocus: { borderWidth: 2, borderColor: '#38D6FF', opacity: 1, transform: [{ scale: 1.12 }] },
  cover: { width: '100%', height: '100%', resizeMode: 'cover' },
});

export default defineTheme({
  config: {
    name: 'My PS2 Theme',
    animDurationMs: 180,
    shortcuts: { START: 'OPEN_MENU', SQUARE: 'OPEN_INFO' },
    screenShortcuts: { info: { CIRCLE: 'BACK', SQUARE: 'NONE' } },
  },
  screens: {
    main: () => (
      <View style={styles.screen}>
        <Text source="SELECTED_TITLE" style={{ color: '#FFFFFF', fontFamily: 1 }} />
        <FlatList horizontal initialFocus dataSource="CURRENT_MENU" windowSize={5} style={{ gap: 16, justifyContent: 'center' }}>
          <Pressable style={styles.card} focusStyle={styles.cardFocus} action="RUN_GAME">
            <Image source="COVER" style={styles.cover} />
          </Pressable>
        </FlatList>
      </View>
    ),
  },
});`;

const CopySnippet: React.FC<{ title: string; code: string; t: LocaleMessages }> = ({ title, code, t }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="code-snippet">
      <div className="code-snippet-bar">
        <span>{title}</span>
        <button className="btn-copy-sm" onClick={handleCopy}>
          {copied ? t.ui.copied : t.ui.copyCode}
        </button>
      </div>
      <pre className="code-snippet-pre"><code>{code}</code></pre>
    </div>
  );
};

const PropTable: React.FC<{ rows: PropDocRow[]; t: LocaleMessages }> = ({ rows, t }) => (
  <div className="table-wrap">
    <table className="doc-table">
      <thead>
        <tr>
          <th>{t.ui.tableProp}</th>
          <th>{t.ui.tableType}</th>
          <th>{t.ui.tableDefault}</th>
          <th>{t.ui.tableDesc}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.prop}>
            <td><code>{r.prop}</code></td>
            <td><code className="type-code">{r.type}</code></td>
            <td><code>{r.defaultVal}</code></td>
            <td>{r.desc}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const AnimBadge: React.FC<{ kind: StyleAnimKind; t: LocaleMessages }> = ({ kind, t }) => {
  if (kind === 'smooth') return <span className="anim-badge smooth">{t.ui.animSmooth}</span>;
  if (kind === 'instant') return <span className="anim-badge instant">{t.ui.animInstant}</span>;
  return <span className="anim-badge none">{t.ui.animNone}</span>;
};

const StyleTable: React.FC<{ items: StyleCatalogItem[]; t: LocaleMessages }> = ({ items, t }) => {
  const lang = t.code === 'pt-BR' ? 'pt-BR' : 'en';
  return (
    <div className="table-wrap">
      <table className="doc-table">
        <thead>
          <tr>
            <th>{t.ui.tableStyleProp}</th>
            <th>{t.ui.tableAllowed}</th>
            <th>{t.ui.tableDefault}</th>
            <th>{t.ui.tableAnim}</th>
            <th>{t.ui.tableDesc}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.prop}>
              <td><code>{item.prop}</code></td>
              <td><code className="type-code">{item.type}</code></td>
              <td><code>{item.defaultVal}</code></td>
              <td><AnimBadge kind={item.animated} t={t} /></td>
              <td>
                <div>{item.desc[lang]}</div>
                {item.ps2Note && <div className="ps2-note">{item.ps2Note[lang]}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const ComponentStylesSection: React.FC<{ component: StyleComponentKey; t: LocaleMessages }> = ({
  component,
  t,
}) => {
  const supported = getStylesForComponent(component);
  const unsupported = getUnsupportedStylesForComponent(component);

  return (
    <div className="component-styles-block">
      <h2>{t.ui.stylesHeading}</h2>
      <p className="section-sub">{t.ui.stylesSubtitle}</p>
      <StyleTable items={supported} t={t} />
      {unsupported.length > 0 && (
        <div className="unsupported-box">
          <strong>{t.ui.unsupportedStylesLabel}</strong>{' '}
          {unsupported.map((prop, i) => (
            <React.Fragment key={prop}>
              <code>{prop}</code>
              {i < unsupported.length - 1 ? ', ' : ''}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};

export function App() {
  const [localeCode, setLocaleCode] = useState<string>(() => detectInitialLocale());
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => loadInitialThemeMode());
  const [section, setSection] = useState<SectionId>(() => loadSectionFromHash());
  const [menuOpen, setMenuOpen] = useState(false);

  const t: LocaleMessages = LOCALES[localeCode] || LOCALES[DEFAULT_LOCALE];

  useEffect(() => {
    const onHashChange = () => setSection(loadSectionFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = t.code;
  }, [t.code]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = themeMode === 'system' ? (mq.matches ? 'dark' : 'light') : themeMode;
      document.documentElement.dataset.theme = resolved;
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [themeMode]);

  const handleThemeChange = (next: ThemeMode) => {
    setThemeMode(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const handleLocaleChange = (next: string) => {
    setLocaleCode(next);
    saveLocale(next);
  };

  const selectSection = (id: SectionId) => {
    setSection(id);
    if (window.location.hash !== `#${id}`) {
      window.location.hash = `#${id}`;
    }
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentNavIndex = NAV_ITEMS.findIndex((item) => item.id === section);
  const prevItem = currentNavIndex > 0 ? NAV_ITEMS[currentNavIndex - 1] : null;
  const nextItem =
    currentNavIndex >= 0 && currentNavIndex < NAV_ITEMS.length - 1
      ? NAV_ITEMS[currentNavIndex + 1]
      : null;

  return (
    <div className="app-shell">
      {/* Mobile compact header with hamburger button on the left */}
      <header className="mobile-header">
        <button
          className="hamburger-btn"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? t.ui.menuClose : t.ui.menuOpen}
          aria-expanded={menuOpen}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div className="mobile-brand">
          <span className="mobile-section-name">{t.nav[section]}</span>
          <img src="./favicon.png" alt="OPL-UI" className="brand-icon-sm" />
          <span className="brand-logo">OPL-UI</span>
        </div>
      </header>

      {/* Backdrop on mobile when drawer is open */}
      {menuOpen && <div className="drawer-backdrop" onClick={() => setMenuOpen(false)} />}

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-row">
              <img src="./favicon.png" alt="OPL-UI" className="brand-icon" />
              <div className="brand-logo">OPL-UI</div>
            </div>
            <div className="brand-sub">{t.ui.subtitle}</div>
          </div>
          <button
            className="drawer-close-btn"
            onClick={() => setMenuOpen(false)}
            aria-label={t.ui.menuClose}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <line x1="5" y1="5" x2="19" y2="19" />
              <line x1="19" y1="5" x2="5" y2="19" />
            </svg>
          </button>
        </div>
        <nav className="nav-list">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${section === item.id ? 'active' : ''}`}
              onClick={() => selectSection(item.id)}
            >
              <span>{t.nav[item.id]}</span>
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-controls">
            <label className="lang-select-wrap">
              <span className="lang-select-label">{t.ui.themeLabel}</span>
              <select
                className="lang-select"
                value={themeMode}
                onChange={(e) => handleThemeChange(e.target.value as ThemeMode)}
                aria-label={t.ui.themeLabel}
              >
                <option value="system">{t.ui.themeSystem}</option>
                <option value="light">{t.ui.themeLight}</option>
                <option value="dark">{t.ui.themeDark}</option>
              </select>
            </label>
            <label className="lang-select-wrap">
              <span className="lang-select-label">{t.ui.languageLabel}</span>
              <select
                className="lang-select"
                value={localeCode}
                onChange={(e) => handleLocaleChange(e.target.value)}
                aria-label={t.ui.languageLabel}
              >
                {Object.values(LOCALES).map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="sidebar-note">{t.ui.sidebarNote}</p>
        </div>
      </aside>

      <main className="main-content">
        {section === 'overview' && (
          <section className="doc-section">
            <h1>{t.overview.title}</h1>
            <p className="lead">{t.overview.lead}</p>

            <div className="callout callout-warn">
              <strong>⚠️ {t.overview.wipTitle}</strong>
              <p className="callout-body">{t.overview.wipBody}</p>
            </div>

            <div className="vision-block">
              <h2>{t.overview.visionTitle}</h2>
              <p className="vision-text">{t.overview.visionBody}</p>
              <div className="pillars-grid">
                {t.overview.pillars.map((pillar) => (
                  <div key={pillar.title} className="pillar-card">
                    <h3>{pillar.title}</h3>
                    <p>{pillar.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="quickstart-block">
              <h2>{t.overview.quickStartTitle}</h2>
              <p className="section-sub">{t.overview.quickStartLead}</p>
              <CopySnippet title={t.overview.quickStartCliTitle} code={QUICK_START_CLI} t={t} />
              <CopySnippet title={t.overview.quickStartThemeTitle} code={QUICK_START_THEME} t={t} />
            </div>

            <div className="two-col">
              <div className="info-card ok">
                <h3>{t.overview.allowsTitle}</h3>
                <ul>
                  {t.overview.allows.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="info-card warn">
                <h3>{t.overview.limitsTitle}</h3>
                <ul>
                  {t.overview.limits.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {section === 'view' && (
          <section className="doc-section">
            <h1>{t.sections.view.title}</h1>
            <p className="lead">{t.sections.view.lead}</p>
            <div className="callout">
              <strong>{t.sections.view.whenToUseTitle}:</strong> {t.sections.view.whenToUseBody}
            </div>
            <h2>{t.ui.propsHeading}</h2>
            <PropTable rows={t.sections.view.props} t={t} />
            <ComponentStylesSection component="view" t={t} />
            <h2>{t.ui.examplesHeading}</h2>
            <LiveExample
              title={t.sections.view.ex1Title}
              description={t.sections.view.ex1Desc}
              initialCode={EXAMPLES.viewFlex}
              height={170}
              t={t}
            />
            <LiveExample
              title={t.sections.view.ex2Title}
              initialCode={EXAMPLES.viewPositionOverflow}
              height={210}
              t={t}
            />
            <LiveExample
              title={t.sections.view.ex3Title}
              description={t.sections.view.ex3Desc}
              initialCode={EXAMPLES.viewFocusRestore}
              height={200}
              interactive
              t={t}
            />
          </section>
        )}

        {section === 'text' && (
          <section className="doc-section">
            <h1>{t.sections.text.title}</h1>
            <p className="lead">{t.sections.text.lead}</p>
            <div className="callout">
              <strong>{t.sections.text.bitmapNoteTitle}</strong> {t.sections.text.bitmapNoteBody}
            </div>
            <div className="callout">
              <strong>{t.sections.text.boxNoteTitle}</strong> {t.sections.text.boxNoteBody}
            </div>
            <h2>{t.ui.propsHeading}</h2>
            <PropTable rows={t.sections.text.props} t={t} />
            <ComponentStylesSection component="text" t={t} />
            <h2>{t.ui.examplesHeading}</h2>
            <LiveExample
              title={t.sections.text.ex1Title}
              initialCode={EXAMPLES.textSources}
              height={240}
              t={t}
            />
            <LiveExample
              title={t.sections.text.ex2Title}
              initialCode={EXAMPLES.textStyling}
              height={210}
              interactive
              t={t}
            />
          </section>
        )}

        {section === 'image' && (
          <section className="doc-section">
            <h1>{t.sections.image.title}</h1>
            <p className="lead">{t.sections.image.lead}</p>
            <div className="callout callout-warn">
              <strong>{t.sections.image.pngNoteTitle}</strong> {t.sections.image.pngNoteBody}
            </div>
            <div className="callout">
              <strong>{t.sections.image.deviceIconNoteTitle}</strong> {t.sections.image.deviceIconNoteBody}
            </div>
            <h2>{t.ui.propsHeading}</h2>
            <PropTable rows={t.sections.image.props} t={t} />
            <ComponentStylesSection component="image" t={t} />
            <h2>{t.ui.examplesHeading}</h2>
            <LiveExample
              title={t.sections.image.ex1Title}
              initialCode={EXAMPLES.imageSources}
              height={200}
              t={t}
            />
            <LiveExample
              title={t.sections.image.ex2Title}
              initialCode={EXAMPLES.imageResizeModes}
              height={175}
              t={t}
            />
          </section>
        )}

        {section === 'pressable' && (
          <section className="doc-section">
            <h1>{t.sections.pressable.title}</h1>
            <p className="lead">{t.sections.pressable.lead}</p>
            <div className="callout">
              <strong>{t.sections.pressable.stateNoteTitle}</strong> {t.sections.pressable.stateNoteBody}
            </div>
            <h2>{t.ui.propsHeading}</h2>
            <PropTable rows={t.sections.pressable.props} t={t} />
            <ComponentStylesSection component="pressable" t={t} />
            <h2>{t.ui.examplesHeading}</h2>
            <LiveExample
              title={t.sections.pressable.ex1Title}
              description={t.sections.pressable.ex1Desc}
              initialCode={EXAMPLES.touchableStates}
              height={180}
              interactive
              defaultShowCode
              t={t}
            />
            <LiveExample
              title={t.sections.pressable.ex2Title}
              description={t.sections.pressable.ex2Desc}
              initialCode={EXAMPLES.pressableStatePropagation}
              height={175}
              interactive
              t={t}
            />
          </section>
        )}

        {section === 'flatlist' && (
          <section className="doc-section">
            <h1>{t.sections.flatlist.title}</h1>
            <p className="lead">{t.sections.flatlist.lead}</p>
            <div className="callout">
              <strong>{t.sections.flatlist.axisNoteTitle}</strong> {t.sections.flatlist.axisNoteBody}
            </div>
            <h2>{t.ui.propsHeading}</h2>
            <PropTable rows={t.sections.flatlist.props} t={t} />
            <ComponentStylesSection component="flatlist" t={t} />
            <h2>{t.ui.examplesHeading}</h2>
            <LiveExample
              title={t.sections.flatlist.ex1Title}
              initialCode={EXAMPLES.flatListHorizontal}
              height={230}
              interactive
              t={t}
            />
            <LiveExample
              title={t.sections.flatlist.ex2Title}
              description={t.sections.flatlist.ex2Desc}
              initialCode={EXAMPLES.flatListDevicesAndGrid}
              height={235}
              interactive
              t={t}
            />
            <LiveExample
              title={t.sections.flatlist.ex3Title}
              description={t.sections.flatlist.ex3Desc}
              initialCode={EXAMPLES.flatListVertical}
              height={220}
              interactive
              t={t}
            />
          </section>
        )}

        {section === 'styles' && (
          <section className="doc-section">
            <h1>{t.sections.styles.title}</h1>
            <p className="lead">{t.sections.styles.lead}</p>
            <div className="callout">
              <strong>{t.sections.styles.colorNoteTitle}</strong> {t.sections.styles.colorNoteBody}
            </div>
            <div className="callout callout-warn">
              <strong>{t.sections.styles.ps2DiffNoteTitle}</strong> {t.sections.styles.ps2DiffNoteBody}
            </div>
            {STYLE_GROUPS.map((groupKey) => {
              const items = STYLE_CATALOG.filter((item) => item.group === groupKey);
              return (
                <div key={groupKey} className="style-group">
                  <h2>{t.sections.styles.groupTitles[groupKey]}</h2>
                  <StyleTable items={items} t={t} />
                </div>
              );
            })}
          </section>
        )}

        {section === 'constants' && (
          <section className="doc-section">
            <h1>{t.sections.constants.title}</h1>
            <p className="lead">{t.sections.constants.lead}</p>
            {t.sections.constants.groups.map((g) => (
              <div key={g.title} className="style-group">
                <h2>{g.title}</h2>
                <div className="table-wrap">
                  <table className="doc-table">
                    <thead>
                      <tr>
                        <th>{t.sections.constants.tableConstant}</th>
                        <th>{t.sections.constants.tableWhere}</th>
                        <th>{t.ui.tableDesc}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.rows.map((r) => (
                        <tr key={r.prop}>
                          <td><code>{r.prop}</code></td>
                          <td><code className="type-code">{r.type}</code></td>
                          <td>{r.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </section>
        )}

        {section === 'playground' && (
          <section className="doc-section">
            <h1>{t.sections.playground.title}</h1>
            <UnifiedPlayground t={t} />
          </section>
        )}

        <footer className="doc-pager">
          {prevItem ? (
            <button className="pager-btn prev" onClick={() => selectSection(prevItem.id)}>
              <span className="pager-label">← {t.ui.prevPage}</span>
              <span className="pager-title">{t.nav[prevItem.id]}</span>
            </button>
          ) : (
            <div />
          )}
          {nextItem ? (
            <button className="pager-btn next" onClick={() => selectSection(nextItem.id)}>
              <span className="pager-label">{t.ui.nextPage} →</span>
              <span className="pager-title">{t.nav[nextItem.id]}</span>
            </button>
          ) : (
            <div />
          )}
        </footer>
      </main>
    </div>
  );
}

export default App;
