import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MOCK_DEVICES, MOCK_GAMES, type MockDevice, type MockGame } from '../data/mockGames';
import type { OplVirtualNode } from './oplRuntime';

interface FocusEntry {
  instId: string;
  nodeId?: string;
  groupId: string | null;
  node: OplVirtualNode;
  kind: 'touchable' | 'flatlist';
  dataSource: string;
  deviceIdx?: number;
  initialFocus: boolean;
  isActive: boolean;
}

export interface OplPreviewCanvasProps {
  root: OplVirtualNode | null;
  error: string | null;
  aspect?: '4:3' | '16:9';
  height?: number;
  interactive?: boolean;
  onActionRef?: React.MutableRefObject<((cmd: string) => void) | null>;
  onNavigateScreen?: (target: 'main' | 'info' | 'options' | 'mainMenu' | 'back') => void;
  onSelectedGameChange?: (game: MockGame) => void;
  autoFocusKey?: string;
}

function flattenStyle(prop: any): Record<string, any> {
  if (!prop) return {};
  if (Array.isArray(prop)) {
    return prop.reduce((acc, item) => ({ ...acc, ...flattenStyle(item) }), {});
  }
  return typeof prop === 'object' ? prop : {};
}

function resolveStyle(node: OplVirtualNode, state: string): Record<string, any> {
  const p = node.props;
  if (state === 'focus' && p.focusStyle) return { ...flattenStyle(p.style), ...flattenStyle(p.focusStyle) };
  if (state === 'focus' && p.selectedStyle) return { ...flattenStyle(p.style), ...flattenStyle(p.selectedStyle) };
  if (state === 'active' && p.selectedStyle) return { ...flattenStyle(p.style), ...flattenStyle(p.selectedStyle) };
  if (state === 'unrecognized' && (p.unrecognizedStyle || p.disabledStyle)) {
    return { ...flattenStyle(p.style), ...flattenStyle(p.unrecognizedStyle || p.disabledStyle) };
  }
  if (state === 'disabled' && p.disabledStyle) return { ...flattenStyle(p.style), ...flattenStyle(p.disabledStyle) };
  return flattenStyle(p.style);
}

function toCssColor(val: any): string | undefined {
  if (val === undefined || val === null) return undefined;
  if (Array.isArray(val)) {
    const [r = 0, g = 0, b = 0, a = 255] = val;
    return `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
  }
  return String(val);
}

function extractText(children: any[]): string {
  const out: string[] = [];
  const walk = (list: any[]) => {
    for (const c of list) {
      if (typeof c === 'string' || typeof c === 'number') out.push(String(c));
      else if (Array.isArray(c)) walk(c);
    }
  };
  walk(children);
  return out.join('');
}

function flattenChildren(children: any[]): OplVirtualNode[] {
  const out: OplVirtualNode[] = [];
  const walk = (list: any[]) => {
    for (const c of list) {
      if (!c || typeof c !== 'object') continue;
      if (Array.isArray(c)) walk(c);
      else if (c.$$opl) {
        if (c.type === 'Fragment') walk(c.children);
        else out.push(c);
      }
    }
  };
  walk(children);
  return out;
}

function toCssStyle(st: Record<string, any>, isImage = false): React.CSSProperties {
  const ms = st.transitionMs === 0 ? 0 : st.transitionMs > 0 ? st.transitionMs : 180;
  const transProp =
    ms > 0
      ? `transform ${ms}ms ease-out, opacity ${ms}ms ease-out, background-color ${ms}ms ease-out, border-color ${ms}ms ease-out, width ${ms}ms ease-out, height ${ms}ms ease-out, max-width ${ms}ms ease-out, max-height ${ms}ms ease-out, padding ${ms}ms ease-out, margin ${ms}ms ease-out`
      : undefined;

  if (st.display === 'none') {
    if (ms === 0) return { display: 'none' };
    // Smooth DISPLAY_NONE <-> DISPLAY_FLEX reveal matching rnStepRevealAnim in oplui.c
    return {
      display: isImage ? 'block' : 'flex',
      maxWidth: 0,
      maxHeight: 0,
      opacity: 0,
      padding: 0,
      margin: 0,
      borderWidth: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
      flexShrink: 0,
      transition: transProp,
    };
  }

  const css: React.CSSProperties = {
    display: isImage ? 'block' : 'flex',
    position: 'relative',
    flexShrink: 0,
    flexDirection: st.flexDirection || 'column',
    justifyContent: st.justifyContent || 'flex-start',
    alignItems: st.alignItems || 'stretch',
    maxWidth: st.display === 'flex' ? 360 : undefined,
    maxHeight: st.display === 'flex' ? 240 : undefined,
    transition: transProp,
  };

  if (st.flex !== undefined) css.flex = st.flex;
  if (st.width !== undefined && st.width !== 'auto') css.width = st.width;
  if (st.height !== undefined && st.height !== 'auto') css.height = st.height;
  if (st.gap !== undefined) css.gap = st.gap;

  const padT = st.paddingTop ?? st.paddingVertical ?? st.padding ?? 0;
  const padR = st.paddingRight ?? st.paddingHorizontal ?? st.padding ?? 0;
  const padB = st.paddingBottom ?? st.paddingVertical ?? st.padding ?? 0;
  const padL = st.paddingLeft ?? st.paddingHorizontal ?? st.padding ?? 0;
  if (padT || padR || padB || padL) css.padding = `${padT}px ${padR}px ${padB}px ${padL}px`;

  const marT = st.marginTop ?? st.marginVertical ?? st.margin ?? 0;
  const marR = st.marginRight ?? st.marginHorizontal ?? st.margin ?? 0;
  const marB = st.marginBottom ?? st.marginVertical ?? st.margin ?? 0;
  const marL = st.marginLeft ?? st.marginHorizontal ?? st.margin ?? 0;
  if (marT || marR || marB || marL) css.margin = `${marT}px ${marR}px ${marB}px ${marL}px`;

  if (st.position === 'absolute') {
    css.position = 'absolute';
    if (st.top !== undefined) css.top = st.top;
    if (st.left !== undefined) css.left = st.left;
    if (st.right !== undefined) css.right = st.right;
    if (st.bottom !== undefined) css.bottom = st.bottom;
  }

  if (st.overflow === 'hidden') css.overflow = 'hidden';
  if (st.zIndex !== undefined) css.zIndex = st.zIndex;

  const bT = st.borderTopWidth ?? st.borderWidth ?? 0;
  const bR = st.borderRightWidth ?? st.borderWidth ?? 0;
  const bB = st.borderBottomWidth ?? st.borderWidth ?? 0;
  const bL = st.borderLeftWidth ?? st.borderWidth ?? 0;
  if (bT || bR || bB || bL) {
    css.borderStyle = 'solid';
    css.borderWidth = `${bT}px ${bR}px ${bB}px ${bL}px`;
    css.borderColor = toCssColor(st.borderColor) || 'transparent';
  }

  if (st.borderRadius !== undefined) css.borderRadius = st.borderRadius;
  if (st.backgroundColor !== undefined) css.backgroundColor = toCssColor(st.backgroundColor);
  if (st.opacity !== undefined) css.opacity = st.opacity <= 1 ? st.opacity : st.opacity / 255;
  const trScale = Array.isArray(st.transform)
    ? st.transform.find((t: any) => t && typeof t.scale === 'number')?.scale
    : st.scale;
  if (trScale !== undefined && trScale !== 1) css.transform = `scale(${trScale})`;
  return css;
}

export const OplPreviewCanvas: React.FC<OplPreviewCanvasProps> = ({
  root,
  error,
  aspect = '16:9',
  height = 280,
  interactive = true,
  onActionRef,
  onNavigateScreen,
  onSelectedGameChange,
  autoFocusKey,
}) => {
  const logicalW = aspect === '16:9' ? 854 : 640;
  const logicalH = height;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const screenDivRef = useRef<HTMLDivElement | null>(null);
  const elMapRef = useRef<Map<string, HTMLElement>>(new Map());
  const focusEntriesRef = useRef<FocusEntry[]>([]);
  const groupMemoryRef = useRef<Record<string, string>>({});

  const [scaleRatio, setScaleRatio] = useState(1);
  const [activeDeviceIdx, setActiveDeviceIdx] = useState(0);
  const [listSelected, setListSelected] = useState<Record<string, number>>({});
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isFocusedCanvas, setIsFocusedCanvas] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1700);
    return () => clearTimeout(t);
  }, [toast]);

  // Responsive scale to fit logical canvas cleanly inside container
  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const avail = containerRef.current.clientWidth;
      setScaleRatio(Math.min(1, avail / logicalW));
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [logicalW]);

  const activeDevice = MOCK_DEVICES[activeDeviceIdx] || MOCK_DEVICES[0];

  const getGamesForDs = useCallback(
    (ds: string): MockGame[] => {
      if (ds === 'APPS') return MOCK_GAMES.filter((g) => g.device === 'APPS');
      if (ds === 'BDM' || ds === 'ETH' || ds === 'HDD') {
        const list = MOCK_GAMES.filter((g) => g.device === ds);
        return list.length ? list : MOCK_GAMES.filter((g) => g.device !== 'APPS');
      }
      if (activeDevice.id === 'APPS') return MOCK_GAMES.filter((g) => g.device === 'APPS');
      return MOCK_GAMES.filter((g) => g.device !== 'APPS');
    },
    [activeDevice.id],
  );

  const getSelectedGame = useCallback(
    (ds = 'CURRENT_MENU'): MockGame => {
      const list = getGamesForDs(ds);
      const idx = Math.max(0, Math.min(list.length - 1, listSelected[ds] || 0));
      return list[idx] || MOCK_GAMES[0];
    },
    [getGamesForDs, listSelected],
  );

  useEffect(() => {
    if (onSelectedGameChange) {
      onSelectedGameChange(getSelectedGame('CURRENT_MENU'));
    }
  }, [getSelectedGame, onSelectedGameChange]);

  const moveFocusTo = useCallback((target: FocusEntry, prevGroupId: string | null) => {
    const entries = focusEntriesRef.current;
    let finalTarget = target;
    if (target.groupId && target.groupId !== prevGroupId) {
      const activeInGroup = entries.find((f) => f.groupId === target.groupId && f.isActive);
      const memId = groupMemoryRef.current[target.groupId];
      const memInGroup = memId ? entries.find((f) => f.instId === memId) : undefined;
      if (activeInGroup) finalTarget = activeInGroup;
      else if (memInGroup) finalTarget = memInGroup;
    }
    setFocusedId(finalTarget.instId);
    if (finalTarget.groupId) groupMemoryRef.current[finalTarget.groupId] = finalTarget.instId;
    if (finalTarget.deviceIdx !== undefined) {
      setActiveDeviceIdx(finalTarget.deviceIdx);
    }
  }, []);

  const handleCommand = useCallback(
    (cmd: string) => {
      const entries = focusEntriesRef.current;
      const cur = entries.find((f) => f.instId === focusedId) || entries[0];
      if (!cur) return;

      if (cmd === 'confirm') {
        const act = cur.node.props.action || 'NONE';
        if (act === 'RUN_GAME') showToast(`▶ RUN_GAME: ${getSelectedGame(cur.dataSource).title}`);
        else if (act === 'OPEN_INFO') {
          if (onNavigateScreen) onNavigateScreen('info');
          else showToast('□ OPEN_INFO: Info Screen');
        } else if (act === 'OPEN_OPTIONS') {
          if (onNavigateScreen) onNavigateScreen('options');
          else showToast('△ OPEN_OPTIONS: Game Settings');
        } else if (act === 'OPEN_MENU') {
          if (onNavigateScreen) onNavigateScreen('mainMenu');
          else showToast('START OPEN_MENU: OPL Settings');
        } else if (act === 'REFRESH') showToast('SELECT REFRESH: Reloaded list');
        else if (act === 'DEVICE_PREV') {
          setActiveDeviceIdx((i) => (i - 1 + MOCK_DEVICES.length) % MOCK_DEVICES.length);
          showToast('◀ DEVICE_PREV');
        } else if (act === 'DEVICE_NEXT') {
          setActiveDeviceIdx((i) => (i + 1) % MOCK_DEVICES.length);
          showToast('▶ DEVICE_NEXT');
        } else if (act === 'SELECT_DEVICE' && cur.deviceIdx !== undefined) {
          setActiveDeviceIdx(cur.deviceIdx);
          showToast(`Selected: ${MOCK_DEVICES[cur.deviceIdx].name}`);
        } else if (act === 'FOCUS_NODE' && cur.node.props.focusTarget) {
          const t = entries.find((f) => f.nodeId === cur.node.props.focusTarget);
          if (t) moveFocusTo(t, cur.groupId);
        } else {
          showToast(`Confirm on ${cur.nodeId || cur.node.type}`);
        }
        return;
      }

      if (cmd === 'back') {
        if (onNavigateScreen) onNavigateScreen('back');
        else showToast('○ Back');
        return;
      }
      if (cmd === 'info') {
        if (onNavigateScreen) onNavigateScreen('info');
        else showToast('□ Info Screen');
        return;
      }
      if (cmd === 'options') {
        if (onNavigateScreen) onNavigateScreen('options');
        else showToast('△ Game Options');
        return;
      }
      if (cmd === 'select') { showToast('SELECT Refresh'); return; }
      if (cmd === 'start') {
        if (onNavigateScreen) onNavigateScreen('mainMenu');
        else showToast('START Main Menu');
        return;
      }

      const dir = cmd as 'up' | 'down' | 'left' | 'right';

      // Single-pill DEVICE_TABS or HORIZONTAL_MENU
      if (cur.node.props.action === 'DEVICE_TABS' || cur.node.props.horizontalMenu) {
        if (dir === 'left') {
          setActiveDeviceIdx((i) => (i - 1 + MOCK_DEVICES.length) % MOCK_DEVICES.length);
          return;
        }
        if (dir === 'right') {
          setActiveDeviceIdx((i) => (i + 1) % MOCK_DEVICES.length);
          return;
        }
      }

      // FlatList internal navigation
      if (cur.kind === 'flatlist') {
        const games = getGamesForDs(cur.dataSource);
        const curIdx = listSelected[cur.dataSource] || 0;
        const horiz = !!cur.node.props.horizontal;
        const cols = cur.node.props.numColumns || 1;

        if (horiz) {
          if (dir === 'left' && curIdx > 0) {
            setListSelected((prev) => ({ ...prev, [cur.dataSource]: curIdx - 1 }));
            return;
          }
          if (dir === 'right' && curIdx < games.length - 1) {
            setListSelected((prev) => ({ ...prev, [cur.dataSource]: curIdx + 1 }));
            return;
          }
          if (dir === 'left' || dir === 'right') return;
        } else if (cols > 1) {
          if (dir === 'left' && curIdx % cols > 0) {
            setListSelected((prev) => ({ ...prev, [cur.dataSource]: curIdx - 1 }));
            return;
          }
          if (dir === 'right' && curIdx % cols < cols - 1 && curIdx + 1 < games.length) {
            setListSelected((prev) => ({ ...prev, [cur.dataSource]: curIdx + 1 }));
            return;
          }
          if (dir === 'up' && curIdx >= cols) {
            setListSelected((prev) => ({ ...prev, [cur.dataSource]: curIdx - cols }));
            return;
          }
          if (dir === 'down' && curIdx + cols < games.length) {
            setListSelected((prev) => ({ ...prev, [cur.dataSource]: curIdx + cols }));
            return;
          }
        } else {
          if (dir === 'up' && curIdx > 0) {
            setListSelected((prev) => ({ ...prev, [cur.dataSource]: curIdx - 1 }));
            return;
          }
          if (dir === 'down' && curIdx < games.length - 1) {
            setListSelected((prev) => ({ ...prev, [cur.dataSource]: curIdx + 1 }));
            return;
          }
        }
      }

      // Explicit nextFocus*
      const explicitKey =
        dir === 'up'
          ? 'nextFocusUp'
          : dir === 'down'
            ? 'nextFocusDown'
            : dir === 'left'
              ? 'nextFocusLeft'
              : 'nextFocusRight';
      const explicit = cur.node.props[explicitKey];
      if (explicit === 'lock') return;
      if (explicit && explicit !== 'auto') {
        const target = entries.find((f) => f.nodeId === explicit || f.groupId === explicit);
        if (target) {
          moveFocusTo(target, cur.groupId);
          return;
        }
      }

      // Spatial navigation (matching oplui.c: primaryDist + 4 * perpDist)
      const curEl = elMapRef.current.get(cur.instId);
      if (!curEl) return;
      const r0 = curEl.getBoundingClientRect();
      const cx0 = r0.left + r0.width / 2;
      const cy0 = r0.top + r0.height / 2;
      let best: FocusEntry | null = null;
      let bestScore = Infinity;

      for (const cand of entries) {
        if (cand.instId === cur.instId) continue;
        const el = elMapRef.current.get(cand.instId);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        let primary = 0;
        let perp = 0;

        if (dir === 'up') {
          if (cy >= cy0 - 2) continue;
          primary = Math.max(0, r0.top - r.bottom);
          perp = cx0 >= r.left && cx0 <= r.right ? 0 : Math.min(Math.abs(cx0 - r.left), Math.abs(cx0 - r.right));
        } else if (dir === 'down') {
          if (cy <= cy0 + 2) continue;
          primary = Math.max(0, r.top - r0.bottom);
          perp = cx0 >= r.left && cx0 <= r.right ? 0 : Math.min(Math.abs(cx0 - r.left), Math.abs(cx0 - r.right));
        } else if (dir === 'left') {
          if (cx >= cx0 - 2 || r.bottom <= r0.top || r.top >= r0.bottom) continue;
          primary = Math.max(0, r0.left - r.right);
          perp = Math.abs(cy0 - cy);
        } else if (dir === 'right') {
          if (cx <= cx0 + 2 || r.bottom <= r0.top || r.top >= r0.bottom) continue;
          primary = Math.max(0, r.left - r0.right);
          perp = Math.abs(cy0 - cy);
        }
        const score = primary + 4.0 * perp;
        if (score < bestScore) {
          bestScore = score;
          best = cand;
        }
      }

      if (best) moveFocusTo(best, cur.groupId);
    },
    [focusedId, getGamesForDs, getSelectedGame, listSelected, moveFocusTo, showToast],
  );

  useEffect(() => {
    if (onActionRef) onActionRef.current = handleCommand;
  }, [handleCommand, onActionRef]);

  // Reset initial focus when tree changes
  const renderedTree = useMemo(() => {
    const entries: FocusEntry[] = [];
    elMapRef.current.clear();

    const renderNode = (
      node: OplVirtualNode,
      ctx: {
        game?: MockGame;
        device?: MockDevice;
        deviceIdx?: number;
        inheritedState?: string;
        groupId: string | null;
        insideFlatList?: boolean;
        forcedInstId?: string;
      },
      pathKey: string,
    ): React.ReactNode => {
      if (node.type === 'Fragment') {
        return flattenChildren(node.children).map((ch, i) => renderNode(ch, ctx, `${pathKey}.${i}`));
      }

      const p = node.props;

      if (node.type === 'FlatList') {
        const ds = p.dataSource || 'CURRENT_MENU';
        const st = flattenStyle(p.style);
        const css = toCssStyle({
          ...st,
          flexDirection: p.horizontal ? 'row' : st.flexDirection || 'column',
        });
        if (!p.horizontal && p.numColumns > 1) {
          css.display = 'grid';
          css.gridTemplateColumns = `repeat(${p.numColumns}, auto)`;
        }

        const template = flattenChildren(node.children)[0];

        if (ds === 'DEVICES') {
          const groupId = p.id || pathKey;
          const filter: string[] = Array.isArray(p.deviceFilter) ? p.deviceFilter : [];
          return (
            <div
              key={pathKey}
              style={css}
              data-opl-type="FlatList"
              data-opl-id={p.id}
              data-opl-datasource="DEVICES"
            >
              {MOCK_DEVICES.map((dev, di) => {
                if (filter.length > 0) {
                  const matchEnabled = filter.includes('ENABLED') && dev.enabled;
                  const matchDisabled = filter.includes('DISABLED') && !dev.enabled;
                  const matchRec = filter.includes('RECOGNIZED') && dev.recognized;
                  const matchUnrec = filter.includes('UNRECOGNIZED') && !dev.recognized;
                  if (!matchEnabled && !matchDisabled && !matchRec && !matchUnrec) return null;
                } else {
                  if (p.hideDisabled && !dev.enabled) return null;
                  if (p.hideUnrecognized && !dev.recognized) return null;
                }
                if (!template) return null;
                const instId = `${pathKey}:dev:${di}`;
                const isFoc = focusedId === instId;
                const isAct = di === activeDeviceIdx;
                let state = 'normal';
                if (isFoc) state = 'focus';
                else if (isAct) state = 'active';
                else if (!dev.enabled) state = 'disabled';
                else if (!dev.recognized) state = 'unrecognized';

                return renderNode(
                  template,
                  { ...ctx, device: dev, deviceIdx: di, inheritedState: state, groupId, forcedInstId: instId },
                  instId,
                );
              })}
            </div>
          );
        }

        const instId = pathKey;
        const isFoc = focusedId === instId;
        const games = getGamesForDs(ds);
        const selIdx = Math.max(0, Math.min(games.length - 1, listSelected[ds] || 0));

        entries.push({
          instId,
          nodeId: p.id,
          groupId: ctx.groupId,
          node,
          kind: 'flatlist',
          dataSource: ds,
          initialFocus: !!p.initialFocus,
          isActive: false,
        });

        const isGrid = !p.horizontal && p.numColumns > 1;
        const isAnchored = !isGrid && (p.horizontal ? p.scrollMode !== 'edge' : p.scrollMode === 'anchored');

        // Horizontal FlatList in anchored mode (default on horizontal, matches PS2 oplui.c)
        if (p.horizontal && isAnchored) {
          const tplStyle = template ? flattenStyle(template.props.style) : {};
          const itemW = typeof tplStyle.width === 'number' ? tplStyle.width : 110;
          const gap = typeof st.gap === 'number' ? st.gap : 12;
          const stride = itemW + gap;
          const listTransMs = st.transitionMs === 0 ? 0 : st.transitionMs > 0 ? st.transitionMs : 200;
          const justify = st.justifyContent || 'flex-start';

          let trackLeft = '0px';
          if (justify === 'center') trackLeft = `calc(50% - ${itemW / 2}px)`;
          else if (justify === 'flex-end') trackLeft = `calc(100% - ${itemW}px)`;

          const outerCss: React.CSSProperties = {
            ...css,
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'flex-start',
            overflow: 'visible',
            position: css.position || 'relative',
          };

          const trackCss: React.CSSProperties = {
            display: 'flex',
            flexDirection: 'row',
            alignItems: st.alignItems || 'center',
            gap: `${gap}px`,
            marginLeft: trackLeft,
            transform: `translateX(${-selIdx * stride}px)`,
            transition: listTransMs > 0 ? `transform ${listTransMs}ms ease-out` : undefined,
            flexShrink: 0,
          };

          return (
            <div
              key={pathKey}
              ref={(el) => { if (el) elMapRef.current.set(instId, el); }}
              style={outerCss}
              data-opl-type="FlatList"
              data-opl-id={p.id}
              data-opl-state={isFoc ? 'focus' : 'normal'}
              data-opl-datasource={ds}
            >
              <div style={trackCss}>
                {template &&
                  games.map((g, gi) => {
                    const state = isFoc && gi === selIdx ? 'focus' : !isFoc && gi === selIdx ? 'active' : 'normal';
                    return (
                      <div
                        key={`${pathKey}:g:${gi}`}
                        onClick={(e) => {
                          if (!interactive) return;
                          e.stopPropagation();
                          setFocusedId(instId);
                          setListSelected((prev) => ({ ...prev, [ds]: gi }));
                        }}
                        style={{ cursor: interactive ? 'pointer' : 'default', flexShrink: 0 }}
                      >
                        {renderNode(
                          template,
                          { ...ctx, game: g, inheritedState: state, insideFlatList: true },
                          `${pathKey}:g:${gi}`,
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          );
        }

        // Vertical FlatList in anchored mode (scrollMode="anchored")
        if (!p.horizontal && isAnchored) {
          const tplStyle = template ? flattenStyle(template.props.style) : {};
          const itemH = typeof tplStyle.height === 'number' ? tplStyle.height : 34;
          const gap = typeof st.gap === 'number' ? st.gap : 8;
          const stride = itemH + gap;
          const listTransMs = st.transitionMs === 0 ? 0 : st.transitionMs > 0 ? st.transitionMs : 200;
          const justify = st.justifyContent || 'flex-start';

          let trackTop = '0px';
          if (justify === 'center') trackTop = `calc(50% - ${itemH / 2}px)`;
          else if (justify === 'flex-end') trackTop = `calc(100% - ${itemH}px)`;

          const outerCss: React.CSSProperties = {
            ...css,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            overflow: 'hidden',
            position: css.position || 'relative',
          };

          const trackCss: React.CSSProperties = {
            display: 'flex',
            flexDirection: 'column',
            alignItems: st.alignItems || 'stretch',
            gap: `${gap}px`,
            marginTop: trackTop,
            transform: `translateY(${-selIdx * stride}px)`,
            transition: listTransMs > 0 ? `transform ${listTransMs}ms ease-out` : undefined,
            flexShrink: 0,
          };

          return (
            <div
              key={pathKey}
              ref={(el) => { if (el) elMapRef.current.set(instId, el); }}
              style={outerCss}
              data-opl-type="FlatList"
              data-opl-id={p.id}
              data-opl-state={isFoc ? 'focus' : 'normal'}
              data-opl-datasource={ds}
            >
              <div style={trackCss}>
                {template &&
                  games.map((g, gi) => {
                    const state = isFoc && gi === selIdx ? 'focus' : !isFoc && gi === selIdx ? 'active' : 'normal';
                    return (
                      <div
                        key={`${pathKey}:g:${gi}`}
                        onClick={(e) => {
                          if (!interactive) return;
                          e.stopPropagation();
                          setFocusedId(instId);
                          setListSelected((prev) => ({ ...prev, [ds]: gi }));
                        }}
                        style={{ cursor: interactive ? 'pointer' : 'default', flexShrink: 0 }}
                      >
                        {renderNode(
                          template,
                          { ...ctx, game: g, inheritedState: state, insideFlatList: true },
                          `${pathKey}:g:${gi}`,
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          );
        }

        // Edge mode (Horizontal edge, Vertical default, or Grid)
        const winSize = p.windowSize || 6;
        const half = Math.floor(winSize / 2);
        let start = Math.max(0, selIdx - half);
        const end = Math.min(games.length, start + winSize);
        start = Math.max(0, end - winSize);

        const visibleItems: React.ReactNode[] = [];
        if (template) {
          for (let gi = start; gi < end; gi++) {
            const state = isFoc && gi === selIdx ? 'focus' : !isFoc && gi === selIdx ? 'active' : 'normal';
            visibleItems.push(
              <div
                key={`${pathKey}:g:${gi}`}
                onClick={(e) => {
                  if (!interactive) return;
                  e.stopPropagation();
                  setFocusedId(instId);
                  setListSelected((prev) => ({ ...prev, [ds]: gi }));
                }}
                style={{ cursor: interactive ? 'pointer' : 'default' }}
              >
                {renderNode(
                  template,
                  { ...ctx, game: games[gi], inheritedState: state, insideFlatList: true },
                  `${pathKey}:g:${gi}`,
                )}
              </div>,
            );
          }
        }

        return (
          <div
            key={pathKey}
            ref={(el) => { if (el) elMapRef.current.set(instId, el); }}
            style={css}
            data-opl-type="FlatList"
            data-opl-id={p.id}
            data-opl-state={isFoc ? 'focus' : 'normal'}
            data-opl-datasource={ds}
          >
            {visibleItems}
          </div>
        );
      }

      const instId = ctx.forcedInstId || pathKey;
      const isTouchable = node.type === 'Pressable' && !ctx.insideFlatList;
      const isFoc = isTouchable && focusedId === instId;
      const state = ctx.inheritedState || (isFoc ? 'focus' : 'normal');
      const st = resolveStyle(node, state);
      const css = toCssStyle(st, node.type === 'Image');

      const isSkipped = (state === 'disabled' && p.skipDisabled) || (state === 'unrecognized' && p.skipUnrecognized);
      if (isTouchable && !isSkipped && p.focusable !== false) {
        entries.push({
          instId,
          nodeId: p.id,
          groupId: ctx.groupId,
          node,
          kind: 'touchable',
          dataSource: p.dataSource || 'CURRENT_MENU',
          deviceIdx: ctx.deviceIdx,
          initialFocus: !!p.initialFocus,
          isActive: state === 'active',
        });
      }

      if (node.type === 'Text') {
        const src = p.source || 'STATIC';
        const game = ctx.game || getSelectedGame('CURRENT_MENU');
        const dev = ctx.device || activeDevice;
        let text = '';
        if (src === 'GAME_TITLE') text = game.title;
        else if (src === 'GAME_ID') text = game.id;
        else if (src === 'GAME_ATTR') text = (p.attrKey && game.attrs[p.attrKey]) || `[${p.attrKey || 'attr'}]`;
        else if (src === 'SELECTED_TITLE') text = getSelectedGame('CURRENT_MENU').title;
        else if (src === 'SELECTED_ID') text = getSelectedGame('CURRENT_MENU').id;
        else if (src === 'DEVICE_NAME') text = dev.name;
        else if (src === 'DEVICE_COUNT') text = String(getGamesForDs('CURRENT_MENU').length);
        else if (src === 'CLOCK') text = '19:45';
        else text = extractText(node.children);

        const fontSlot = st.fontFamily || 0;
        const fontSizes = [15, 20, 25, 12];
        const numLines = p.numberOfLines !== undefined ? p.numberOfLines : 1;
        const textCss: React.CSSProperties = {
          ...css,
          color: toCssColor(st.color) || '#ffffff',
          textAlign: st.textAlign || 'left',
          fontSize: `${fontSizes[fontSlot] || 15}px`,
          lineHeight: st.lineHeight ? `${st.lineHeight}px` : '1.25',
          whiteSpace: numLines === 0 ? 'pre-wrap' : 'nowrap',
          overflow: numLines === 0 ? 'visible' : 'hidden',
          textOverflow: 'ellipsis',
        };
        return (
          <div
            key={pathKey}
            style={textCss}
            data-opl-type="Text"
            data-opl-id={p.id}
            data-opl-source={src}
          >
            {text}
          </div>
        );
      }

      if (node.type === 'Image') {
        const src = p.source || 'THEME';
        const game = ctx.game || getSelectedGame('CURRENT_MENU');
        let url = '';
        if (src === 'COVER') url = game.cover;
        else if (src === 'BG') url = game.bg;
        else if (src === 'DISC') url = game.disc;
        else if (src === 'SCR') url = game.scr || game.bg;
        else if (src === 'SCR2') url = game.scr2 || game.bg;
        else if (src === 'LOGO') url = './builtin/logo.png';
        else if (src === 'DEVICE_ICON') url = `./builtin/${(ctx.device || activeDevice).icon}.png`;
        else if (src === 'LOADING_ICON') url = './builtin/load0.png';
        else if (p.builtin) url = `./builtin/${p.builtin}.png`;
        else if (p.image) url = p.image.startsWith('http') || p.image.startsWith('./') ? p.image : `./${p.image}`;

        const rm = p.resizeMode || st.resizeMode || 'contain';
        const imgCss: React.CSSProperties = {
          ...css,
          objectFit: rm === 'stretch' ? 'fill' : rm === 'center' ? 'none' : rm,
          pointerEvents: 'none',
        };
        return (
          <img
            key={pathKey}
            src={url}
            alt=""
            style={imgCss}
            data-opl-type="Image"
            data-opl-id={p.id}
            data-opl-source={src}
          />
        );
      }

      const nextGroupId = node.type === 'View' && p.focusRestore ? p.id || pathKey : ctx.groupId;
      const childInherited = node.type === 'Pressable' ? state : ctx.inheritedState;

      return (
        <div
          key={pathKey}
          ref={(el) => { if (el && isTouchable) elMapRef.current.set(instId, el); }}
          style={{ ...css, cursor: isTouchable && interactive ? 'pointer' : undefined }}
          onClick={
            isTouchable && interactive
              ? (e) => {
                  e.stopPropagation();
                  setFocusedId(instId);
                  if (ctx.deviceIdx !== undefined) setActiveDeviceIdx(ctx.deviceIdx);
                }
              : undefined
          }
          data-opl-type={node.type}
          data-opl-id={p.id}
          data-opl-state={state}
          data-opl-action={p.action}
        >
          {flattenChildren(node.children).map((ch, ci) =>
            renderNode(
              ch,
              { ...ctx, groupId: nextGroupId, inheritedState: childInherited, forcedInstId: undefined },
              `${pathKey}.${ci}`,
            ),
          )}
        </div>
      );
    };

    const tree = root ? renderNode(root, { groupId: null }, 'root') : null;
    focusEntriesRef.current = entries;
    return tree;
  }, [activeDevice, activeDeviceIdx, focusedId, getGamesForDs, getSelectedGame, interactive, listSelected, root]);

  // Ensure a valid initial focus is always selected
  useEffect(() => {
    const entries = focusEntriesRef.current;
    if (!entries.length) return;
    if (!focusedId || !entries.some((f) => f.instId === focusedId)) {
      const pref = entries.find((f) => f.initialFocus);
      const fl = entries.find((f) => f.kind === 'flatlist');
      setFocusedId((pref || fl || entries[0]).instId);
    }
  }, [focusedId, root]);

  useEffect(() => {
    if (autoFocusKey && interactive) {
      screenDivRef.current?.focus({ preventScroll: true });
    }
  }, [autoFocusKey, interactive]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return;
    if (e.key === 'ArrowUp') { e.preventDefault(); handleCommand('up'); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); handleCommand('down'); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); handleCommand('left'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); handleCommand('right'); }
    else if (e.code === 'Numpad2' || e.key === '2' || e.key === 'Enter') { e.preventDefault(); handleCommand('confirm'); }
    else if (e.code === 'Numpad6' || e.key === '6' || e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); handleCommand('back'); }
    else if (e.code === 'Numpad4' || e.key === '4') { e.preventDefault(); handleCommand('info'); }
    else if (e.code === 'Numpad8' || e.key === '8') { e.preventDefault(); handleCommand('options'); }
    else if (e.code === 'Numpad7' || e.key === '7') { e.preventDefault(); handleCommand('select'); }
    else if (e.code === 'Numpad9' || e.key === '9') { e.preventDefault(); handleCommand('start'); }
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: `${Math.round(logicalH * scaleRatio)}px`,
        display: 'flex',
        justifyContent: 'center',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <div
        ref={screenDivRef}
        tabIndex={interactive ? 0 : -1}
        onKeyDown={onKeyDown}
        onFocus={() => setIsFocusedCanvas(true)}
        onBlur={() => setIsFocusedCanvas(false)}
        style={{
          width: `${logicalW}px`,
          height: `${logicalH}px`,
          transform: `scale(${scaleRatio})`,
          transformOrigin: 'top center',
          background: '#060a14',
          position: 'relative',
          overflow: 'hidden',
          outline: isFocusedCanvas ? '2px solid #38d6ff' : '1px solid #263248',
          borderRadius: '8px',
          flexShrink: 0,
        }}
      >
        {error ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(30, 8, 12, 0.95)',
              color: '#ff7b72',
              padding: 16,
              fontFamily: 'ui-monospace, Consolas, monospace',
              fontSize: 13,
              whiteSpace: 'pre-wrap',
              overflow: 'auto',
            }}
          >
            {error}
          </div>
        ) : (
          renderedTree
        )}
        {toast && (
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              right: 12,
              background: 'rgba(10, 15, 28, 0.92)',
              border: '1px solid #38d6ff',
              color: '#e6edf3',
              padding: '5px 10px',
              borderRadius: 6,
              fontSize: 12,
              zIndex: 999,
              pointerEvents: 'none',
            }}
          >
            {toast}
          </div>
        )}
      </div>
    </div>
  );
};
