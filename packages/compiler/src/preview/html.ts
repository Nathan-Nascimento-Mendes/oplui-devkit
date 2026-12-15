export function renderPreviewHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>OPL-UI Live Preview</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #0d1117;
    color: #e6edf3;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    user-select: none;
  }
  .toolbar {
    width: 100%;
    background: #161b22;
    border-bottom: 1px solid #30363d;
    padding: 8px 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    font-size: 13px;
  }
  .toolbar .title { font-weight: 700; color: #58a6ff; margin-right: 8px; }
  .btn-group { display: inline-flex; border: 1px solid #30363d; border-radius: 6px; overflow: hidden; }
  .btn-group button {
    background: #21262d;
    color: #c9d1d9;
    border: none;
    padding: 5px 10px;
    cursor: pointer;
    font-size: 12px;
  }
  .btn-group button:hover { background: #30363d; }
  .btn-group button.active { background: #1f6feb; color: #fff; font-weight: 600; }
  .status {
    margin-left: auto;
    font-size: 12px;
    padding: 3px 8px;
    border-radius: 999px;
    background: #1f3a28;
    color: #56d364;
  }
  .status.error { background: #490202; color: #ff7b72; }
  .stage-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 18px;
    gap: 12px;
    width: 100%;
  }
  #screen-frame {
    position: relative;
    background: #000;
    box-shadow: 0 18px 48px rgba(0,0,0,0.65), 0 0 0 1px #30363d;
    overflow: hidden;
    transform-origin: top center;
  }
  #screen-root {
    width: 100%;
    height: 100%;
    position: relative;
    overflow: hidden;
  }
  .opl-node {
    display: flex;
    position: relative;
    flex-shrink: 0;
  }
  .opl-text {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.25;
  }
  .opl-text.wrap {
    white-space: pre-wrap;
    overflow: visible;
  }
  .opl-img {
    display: block;
    pointer-events: none;
  }
  .error-overlay {
    position: absolute;
    inset: 0;
    background: rgba(18, 6, 8, 0.94);
    color: #ff7b72;
    padding: 24px;
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    font-size: 13px;
    white-space: pre-wrap;
    overflow: auto;
    z-index: 9999;
  }
  .warnings-bar {
    max-width: 854px;
    width: 100%;
    background: #2b2111;
    border: 1px solid #9e6a03;
    color: #e3b341;
    border-radius: 6px;
    padding: 8px 12px;
    font-size: 12px;
    display: none;
  }
  .warnings-bar.show { display: block; }
  .footer-bar {
    width: 100%;
    background: #161b22;
    border-top: 1px solid #30363d;
    padding: 6px 16px;
    font-size: 12px;
    color: #8b949e;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px;
  }
  .kbd {
    background: #21262d;
    border: 1px solid #30363d;
    border-radius: 4px;
    padding: 1px 5px;
    color: #e6edf3;
    font-family: monospace;
    font-size: 11px;
  }
  .dialog-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 5000;
  }
  .dialog-box {
    width: 440px;
    padding: 18px 22px;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-size: 15px;
  }
  .dialog-row {
    display: flex;
    justify-content: space-between;
    padding: 4px 8px;
    border-radius: 4px;
  }
  .toast {
    position: absolute;
    bottom: 14px;
    right: 14px;
    background: rgba(13, 17, 23, 0.9);
    border: 1px solid #38d6ff;
    color: #e6edf3;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 12px;
    z-index: 6000;
    pointer-events: none;
  }
</style>
</head>
<body>
  <div class="toolbar">
    <span class="title" id="theme-title">OPL-UI Preview</span>
    <div class="btn-group">
      <button id="btn-43" onclick="setAspect('4:3')">4:3 (640×480)</button>
      <button id="btn-169" class="active" onclick="setAspect('16:9')">16:9 (854×480)</button>
    </div>
    <div class="btn-group">
      <button id="btn-main" class="active" onclick="setScreen('main')">Main</button>
      <button id="btn-info" onclick="setScreen('info')">Info</button>
      <button id="btn-settings" onclick="setScreen('settings')">Settings / Dialog</button>
    </div>
    <span class="status" id="status-badge">Connected</span>
  </div>

  <div class="stage-wrap">
    <div id="screen-frame" style="width:854px;height:480px;">
      <div id="screen-root"></div>
    </div>
    <div class="warnings-bar" id="warnings-bar"></div>
  </div>

  <div class="footer-bar">
    <div>
      PS2 Controls:
      <span class="kbd">↑↓←→</span> D-Pad ·
      <span class="kbd">Num2</span>/<span class="kbd">Enter</span> × Confirm ·
      <span class="kbd">Num6</span>/<span class="kbd">Esc</span> ○ Back ·
      <span class="kbd">Num4</span> □ Info ·
      <span class="kbd">Num8</span> △ Options ·
      <span class="kbd">Num7</span> Select ·
      <span class="kbd">Num9</span> Start
    </div>
    <div id="focus-info">Focus: —</div>
  </div>

<script>
let previewState = null;
let aspect = '16:9';
let activeScreen = 'main'; // 'main' | 'info' | 'settings'
let dialogMode = null; // null | 'settings' | 'options'
let dialogCursor = 0;

// Simulated OPL runtime state
let activeDeviceIdx = 0;
const listSelected = {}; // key -> selected item index
let focusedInstanceId = null;
const focusGroupMemory = {}; // groupId -> instanceId
let toastTimer = null;

function showToast(msg) {
  let el = document.getElementById('opl-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'opl-toast';
    el.className = 'toast';
    document.getElementById('screen-frame').appendChild(el);
  }
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = 'none'; }, 1600);
}

function setAspect(mode) {
  aspect = mode;
  const frame = document.getElementById('screen-frame');
  frame.style.width = mode === '16:9' ? '854px' : '640px';
  frame.style.height = '480px';
  document.getElementById('btn-43').classList.toggle('active', mode === '4:3');
  document.getElementById('btn-169').classList.toggle('active', mode === '16:9');
}

function setScreen(scr) {
  if (scr === 'settings') {
    dialogMode = 'settings';
    dialogCursor = 0;
  } else {
    dialogMode = null;
    activeScreen = scr;
    focusedInstanceId = null;
  }
  document.getElementById('btn-main').classList.toggle('active', !dialogMode && activeScreen === 'main');
  document.getElementById('btn-info').classList.toggle('active', !dialogMode && activeScreen === 'info');
  document.getElementById('btn-settings').classList.toggle('active', !!dialogMode);
  render();
}

function rgbaCss(c) {
  if (!c) return 'transparent';
  return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (c[3] / 255).toFixed(3) + ')';
}

function getDevices() {
  return (previewState && previewState.devices) || [
    { id: 'BDM', name: 'USB Games', icon: 'usb', enabled: true, recognized: true },
    { id: 'ETH', name: 'ETH Games', icon: 'eth', enabled: true, recognized: true },
    { id: 'HDD', name: 'HDD Games', icon: 'hdd', enabled: true, recognized: false },
    { id: 'APPS', name: 'Apps', icon: 'app', enabled: true, recognized: true },
  ];
}

function getActiveDevice() {
  const devs = getDevices();
  return devs[activeDeviceIdx] || devs[0];
}

function getGamesForDataSource(ds) {
  const games = (previewState && previewState.games) || [];
  if (ds === 'APPS') return games.filter(g => g.device === 'APPS');
  if (ds === 'BDM' || ds === 'ETH' || ds === 'HDD') return games.filter(g => g.device === ds || !g.device);
  const dev = getActiveDevice();
  if (dev.id === 'APPS') return games.filter(g => g.device === 'APPS');
  return games.filter(g => g.device !== 'APPS');
}

function getSelectedGame(ds) {
  const key = ds || 'CURRENT_MENU';
  const games = getGamesForDataSource(key);
  if (!games.length) return null;
  const idx = Math.max(0, Math.min(games.length - 1, listSelected[key] || 0));
  return games[idx];
}

function resolveStyle(node, state) {
  const base = node.style || {};
  if (state === 'focus' && node.focusStyle) return Object.assign({}, base, node.focusStyle);
  if (state === 'focus' && node.selectedStyle) return Object.assign({}, base, node.selectedStyle);
  if (state === 'selected' && node.selectedStyle) return Object.assign({}, base, node.selectedStyle);
  if (state === 'unrecognized' && (node.unrecognizedStyle || node.disabledStyle)) {
    return Object.assign({}, base, node.unrecognizedStyle || node.disabledStyle);
  }
  if (state === 'disabled' && node.disabledStyle) return Object.assign({}, base, node.disabledStyle);
  return base;
}

function applyStyleToEl(el, st, defaultAnimMs) {
  if (!st) return;
  const ms = st.transitionMs === 0 ? 0 : (st.transitionMs > 0 ? st.transitionMs : (defaultAnimMs || 200));
  if (ms > 0) {
    el.style.transition = 'transform ' + ms + 'ms ease-out, opacity ' + ms + 'ms ease-out, width ' + ms + 'ms ease-out, height ' + ms + 'ms ease-out, max-width ' + ms + 'ms ease-out, max-height ' + ms + 'ms ease-out, background-color ' + ms + 'ms ease-out, border-color ' + ms + 'ms ease-out, padding ' + ms + 'ms ease-out';
  }
  if (st.display === 'none') {
    if (ms === 0) { el.style.display = 'none'; return; }
    el.style.maxWidth = '0px';
    el.style.maxHeight = '0px';
    el.style.opacity = '0';
    el.style.padding = '0px';
    el.style.margin = '0px';
    el.style.overflow = 'hidden';
    el.style.pointerEvents = 'none';
    return;
  }
  if (st.display === 'flex') {
    el.style.maxWidth = '360px';
    el.style.maxHeight = '240px';
  }
  if (st.flex) el.style.flex = String(st.flex);
  if (st.width !== undefined && st.width !== 'auto') el.style.width = typeof st.width === 'number' ? st.width + 'px' : st.width;
  if (st.height !== undefined && st.height !== 'auto') el.style.height = typeof st.height === 'number' ? st.height + 'px' : st.height;
  el.style.flexDirection = st.flexDirection || 'column';
  el.style.justifyContent = st.justifyContent || 'flex-start';
  el.style.alignItems = st.alignItems || 'stretch';
  if (st.gap) el.style.gap = st.gap + 'px';

  const padT = st.paddingTop ?? st.paddingVertical ?? st.padding ?? 0;
  const padR = st.paddingRight ?? st.paddingHorizontal ?? st.padding ?? 0;
  const padB = st.paddingBottom ?? st.paddingVertical ?? st.padding ?? 0;
  const padL = st.paddingLeft ?? st.paddingHorizontal ?? st.padding ?? 0;
  if (padT || padR || padB || padL) el.style.padding = padT + 'px ' + padR + 'px ' + padB + 'px ' + padL + 'px';

  const marT = st.marginTop ?? st.marginVertical ?? st.margin ?? 0;
  const marR = st.marginRight ?? st.marginHorizontal ?? st.margin ?? 0;
  const marB = st.marginBottom ?? st.marginVertical ?? st.margin ?? 0;
  const marL = st.marginLeft ?? st.marginHorizontal ?? st.margin ?? 0;
  if (marT || marR || marB || marL) el.style.margin = marT + 'px ' + marR + 'px ' + marB + 'px ' + marL + 'px';

  if (st.position === 'absolute') {
    el.style.position = 'absolute';
    if (st.top !== undefined) el.style.top = st.top + 'px';
    if (st.left !== undefined) el.style.left = st.left + 'px';
    if (st.right !== undefined) el.style.right = st.right + 'px';
    if (st.bottom !== undefined) el.style.bottom = st.bottom + 'px';
  }

  if (st.overflow === 'hidden') el.style.overflow = 'hidden';
  if (st.zIndex !== undefined) el.style.zIndex = String(st.zIndex);

  const bT = st.borderTopWidth ?? st.borderWidth ?? 0;
  const bR = st.borderRightWidth ?? st.borderWidth ?? 0;
  const bB = st.borderBottomWidth ?? st.borderWidth ?? 0;
  const bL = st.borderLeftWidth ?? st.borderWidth ?? 0;
  if (bT || bR || bB || bL) {
    el.style.borderStyle = 'solid';
    el.style.borderWidth = bT + 'px ' + bR + 'px ' + bB + 'px ' + bL + 'px';
    el.style.borderColor = rgbaCss(st.borderColorRgba);
  }
  if (st.borderRadius !== undefined) {
    el.style.borderRadius = typeof st.borderRadius === 'number' ? st.borderRadius + 'px' : st.borderRadius;
  }
  if (st.backgroundColorRgba && st.backgroundColorRgba[3] > 0) {
    el.style.backgroundColor = rgbaCss(st.backgroundColorRgba);
  }
  if (st.opacity !== undefined) {
    const op = st.opacity <= 1 ? st.opacity : st.opacity / 255;
    el.style.opacity = String(op);
  }
  const trScale = Array.isArray(st.transform) ? (st.transform.find(t => t && typeof t.scale === 'number') || {}).scale : undefined;
  if (trScale && trScale !== 1) {
    el.style.transform = 'scale(' + trScale + ')';
  }
}

function resolveImageUrl(node, ctx) {
  const src = node.imageSource || 'THEME';
  const game = ctx.game || getSelectedGame('CURRENT_MENU');
  if (src === 'COVER' && game && game.cover) return '/__preview__/' + game.cover;
  if (src === 'BG' && game && game.bg) return '/__preview__/' + game.bg;
  if (src === 'DISC' && game && game.disc) return '/__preview__/' + game.disc;
  if (src === 'LOGO' && game && game.logo) return '/__preview__/' + game.logo;
  if (src === 'SCR' && game && game.scr) return '/__preview__/' + game.scr;
  if (src === 'SCR2' && game && game.scr2) return '/__preview__/' + game.scr2;
  if (src === 'DEVICE_ICON') {
    const icon = (ctx.device && ctx.device.icon) || getActiveDevice().icon || 'usb';
    return '/__builtin__/' + icon + '.png';
  }
  if (src === 'LOADING_ICON') return '/__builtin__/load0.png';
  if (node.builtin) return '/__builtin__/' + node.builtin + '.png';
  if (node.image) return '/__theme__/' + node.image.replace(/^\\.\\//, '');
  if (src === 'COVER') return '/__builtin__/cover.png';
  if (src === 'BG') return '/__builtin__/background.png';
  if (src === 'DISC') return '/__builtin__/disc.png';
  return '';
}

function resolveText(node, ctx) {
  const src = node.textSource || 'STATIC';
  const game = ctx.game || getSelectedGame('CURRENT_MENU');
  const dev = ctx.device || getActiveDevice();
  switch (src) {
    case 'GAME_TITLE': return (game && game.title) || 'Untitled Game';
    case 'GAME_ID': return (game && game.id) || 'SLUS_000.00';
    case 'GAME_ATTR': return (game && game.attrs && game.attrs[node.attrKey]) || (node.attrKey ? '[' + node.attrKey + ']' : '');
    case 'SELECTED_TITLE': {
      const sg = getSelectedGame('CURRENT_MENU');
      return (sg && sg.title) || 'No Games';
    }
    case 'SELECTED_ID': {
      const sg = getSelectedGame('CURRENT_MENU');
      return (sg && sg.id) || '';
    }
    case 'DEVICE_NAME': return dev.name;
    case 'DEVICE_COUNT': return String(getGamesForDataSource('CURRENT_MENU').length);
    case 'CLOCK': return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    default: return node.text || '';
  }
}

let focusRegistry = []; // { instId, nodeId, groupId, el, node, kind, dataSource, deviceIdx, state }

function buildDom(node, ctx, pathKey) {
  const defaultAnimMs = (previewState.config && previewState.config.animDurationMs) || 200;

  // FlatList handling
  if (node.type === 'FlatList') {
    const el = document.createElement('div');
    el.className = 'opl-node';
    el.dataset.oplType = 'FlatList';
    if (node.id) el.dataset.oplId = node.id;
    el.dataset.oplDataSource = node.dataSource || 'CURRENT_MENU';

    const listStyle = { ...(node.style || {}) };
    if (node.horizontal) listStyle.flexDirection = 'row';
    else if (node.numColumns > 1) {
      el.style.display = 'grid';
      el.style.gridTemplateColumns = 'repeat(' + node.numColumns + ', auto)';
    }
    applyStyleToEl(el, listStyle, defaultAnimMs);

    const ds = node.dataSource || 'CURRENT_MENU';
    const template = node.children && node.children[0];

    if (ds === 'DEVICES') {
      const devs = getDevices();
      const groupId = node.id || pathKey;
      devs.forEach((dev, di) => {
        if (node.hideDisabled && !dev.enabled) return;
        if (node.hideUnrecognized && !dev.recognized) return;
        if (!template) return;
        const instId = pathKey + ':dev:' + di;
        const isFocused = focusedInstanceId === instId;
        const isActive = di === activeDeviceIdx;
        let state = 'normal';
        if (isFocused) state = 'focus';
        else if (isActive) state = 'selected';
        else if (!dev.enabled) state = 'disabled';
        else if (!dev.recognized) state = 'unrecognized';

        const childEl = buildDom(template, { ...ctx, device: dev, deviceIdx: di, inheritedState: state, forcedInstId: instId, groupId }, instId);
        el.appendChild(childEl);
      });
    } else {
      const instId = pathKey;
      const isFocused = focusedInstanceId === instId;
      const games = getGamesForDataSource(ds);
      const selIdx = Math.max(0, Math.min(games.length - 1, listSelected[ds] || 0));
      const winSize = node.windowSize || (node.horizontal ? 7 : 10);
      const half = Math.floor(winSize / 2);
      let start = Math.max(0, selIdx - half);
      let end = Math.min(games.length, start + winSize);
      start = Math.max(0, end - winSize);

      el.dataset.oplState = isFocused ? 'focus' : 'normal';
      focusRegistry.push({
        instId,
        nodeId: node.id,
        groupId: ctx.groupId || null,
        el,
        node,
        kind: 'flatlist',
        dataSource: ds,
        initialFocus: !!node.initialFocus,
      });

      const isGrid = !node.horizontal && node.numColumns > 1;
      const isAnchored = !isGrid && (node.horizontal ? node.scrollMode !== 'edge' : node.scrollMode === 'anchored');

      if (node.horizontal && isAnchored && template) {
        const tplSt = template.style || {};
        const itemW = typeof tplSt.width === 'number' ? tplSt.width : 110;
        const gap = typeof listStyle.gap === 'number' ? listStyle.gap : 12;
        const stride = itemW + gap;
        const justify = listStyle.justifyContent || 'flex-start';
        el.style.justifyContent = 'flex-start';
        const track = document.createElement('div');
        track.style.display = 'flex';
        track.style.flexDirection = 'row';
        track.style.alignItems = listStyle.alignItems || 'center';
        track.style.gap = gap + 'px';
        track.style.flexShrink = '0';
        if (justify === 'center') track.style.marginLeft = 'calc(50% - ' + (itemW / 2) + 'px)';
        else if (justify === 'flex-end') track.style.marginLeft = 'calc(100% - ' + itemW + 'px)';
        const listMs = listStyle.transitionMs === 0 ? 0 : (listStyle.transitionMs > 0 ? listStyle.transitionMs : defaultAnimMs);
        if (listMs > 0) track.style.transition = 'transform ' + listMs + 'ms ease-out';
        track.style.transform = 'translateX(' + (-selIdx * stride) + 'px)';

        for (let gi = 0; gi < games.length; gi++) {
          const isItemFocused = isFocused && gi === selIdx;
          const isItemActive = !isFocused && gi === selIdx;
          const state = isItemFocused ? 'focus' : (isItemActive ? 'selected' : 'normal');
          const itemEl = buildDom(template, { ...ctx, game: games[gi], inheritedState: state, insideFlatList: true }, pathKey + ':g:' + gi);
          track.appendChild(itemEl);
        }
        el.appendChild(track);
      } else if (!node.horizontal && isAnchored && template) {
        const tplSt = template.style || {};
        const itemH = typeof tplSt.height === 'number' ? tplSt.height : 34;
        const gap = typeof listStyle.gap === 'number' ? listStyle.gap : 8;
        const stride = itemH + gap;
        const justify = listStyle.justifyContent || 'flex-start';
        el.style.justifyContent = 'flex-start';
        el.style.overflow = 'hidden';
        const track = document.createElement('div');
        track.style.display = 'flex';
        track.style.flexDirection = 'column';
        track.style.alignItems = listStyle.alignItems || 'stretch';
        track.style.gap = gap + 'px';
        track.style.flexShrink = '0';
        if (justify === 'center') track.style.marginTop = 'calc(50% - ' + (itemH / 2) + 'px)';
        else if (justify === 'flex-end') track.style.marginTop = 'calc(100% - ' + itemH + 'px)';
        const listMs = listStyle.transitionMs === 0 ? 0 : (listStyle.transitionMs > 0 ? listStyle.transitionMs : defaultAnimMs);
        if (listMs > 0) track.style.transition = 'transform ' + listMs + 'ms ease-out';
        track.style.transform = 'translateY(' + (-selIdx * stride) + 'px)';

        for (let gi = 0; gi < games.length; gi++) {
          const isItemFocused = isFocused && gi === selIdx;
          const isItemActive = !isFocused && gi === selIdx;
          const state = isItemFocused ? 'focus' : (isItemActive ? 'selected' : 'normal');
          const itemEl = buildDom(template, { ...ctx, game: games[gi], inheritedState: state, insideFlatList: true }, pathKey + ':g:' + gi);
          track.appendChild(itemEl);
        }
        el.appendChild(track);
      } else if (template) {
        for (let gi = start; gi < end; gi++) {
          const isItemFocused = isFocused && gi === selIdx;
          const isItemActive = !isFocused && gi === selIdx;
          const state = isItemFocused ? 'focus' : (isItemActive ? 'selected' : 'normal');
          const itemEl = buildDom(template, { ...ctx, game: games[gi], inheritedState: state, insideFlatList: true }, pathKey + ':g:' + gi);
          el.appendChild(itemEl);
        }
      }
    }
    return el;
  }

  const instId = ctx.forcedInstId || pathKey;
  const isTouchable = node.type === 'Pressable' && !ctx.insideFlatList;
  const isFocused = isTouchable && focusedInstanceId === instId;
  const state = ctx.inheritedState || (isFocused ? 'focus' : 'normal');
  const st = resolveStyle(node, state);

  const el = document.createElement(node.type === 'Image' ? 'img' : 'div');
  el.className = 'opl-node';
  el.dataset.oplType = node.type;
  if (node.id) el.dataset.oplId = node.id;
  el.dataset.oplState = state;
  if (node.action && node.action !== 'NONE') el.dataset.oplAction = node.action;

  applyStyleToEl(el, st, defaultAnimMs);

  const isSkipped = (state === 'disabled' && node.skipDisabled) || (state === 'unrecognized' && node.skipUnrecognized);
  if (isTouchable && !isSkipped) {
    focusRegistry.push({
      instId,
      nodeId: node.id,
      groupId: ctx.groupId || null,
      el,
      node,
      kind: 'touchable',
      deviceIdx: ctx.deviceIdx,
      initialFocus: !!node.initialFocus,
      isActive: state === 'selected',
    });
  }

  if (node.type === 'Text') {
    el.classList.add('opl-text');
    if (node.numberOfLines === 0) el.classList.add('wrap');
    el.style.color = rgbaCss(st.colorRgba || [255, 255, 255, 255]);
    el.style.textAlign = st.textAlign || 'left';
    const fontSlot = st.fontFamily || 0;
    const fontCfg = previewState.config && previewState.config.fonts && previewState.config.fonts[fontSlot];
    el.style.fontSize = ((fontCfg && fontCfg.size) || (fontSlot > 0 ? 17 + fontSlot * 3 : 16)) + 'px';
    el.textContent = resolveText(node, ctx);
    return el;
  }

  if (node.type === 'Image') {
    el.classList.add('opl-img');
    const url = resolveImageUrl(node, ctx);
    if (url) el.src = url;
    const rm = node.resizeMode || st.resizeMode || 'contain';
    el.style.objectFit = rm === 'stretch' ? 'fill' : (rm === 'center' ? 'none' : rm);
    return el;
  }

  const nextGroupId = (node.type === 'View' && node.focusRestore) ? (node.id || pathKey) : ctx.groupId;
  const childInherited = (node.type === 'Pressable') ? state : ctx.inheritedState;
  (node.children || []).forEach((ch, ci) => {
    el.appendChild(buildDom(ch, { ...ctx, groupId: nextGroupId, inheritedState: childInherited, forcedInstId: null }, pathKey + '.' + ci));
  });
  return el;
}

function renderDialogOverlay(root) {
  const dlg = (previewState.config && previewState.config.dialog) || {};
  const overlay = document.createElement('div');
  overlay.className = 'dialog-overlay';
  overlay.dataset.oplType = 'OplDialogMockup';
  overlay.style.backgroundColor = rgbaCss(dlg.bgOverlayRgba || [8, 14, 26, 200]);

  const box = document.createElement('div');
  box.className = 'dialog-box';
  box.style.backgroundColor = 'rgba(10, 16, 28, 0.92)';
  box.style.border = '2px solid ' + rgbaCss(dlg.borderColorRgba || [70, 130, 190, 255]);
  box.style.color = rgbaCss(dlg.textColorRgba || [235, 242, 255, 255]);

  const title = document.createElement('div');
  title.style.fontWeight = '700';
  title.style.fontSize = '18px';
  title.style.color = rgbaCss(dlg.uiTextColorRgba || [150, 185, 225, 255]);
  title.textContent = dialogMode === 'options' ? 'Game Settings (Triangle)' : 'OPL Settings (Start)';
  box.appendChild(title);

  const items = dialogMode === 'options'
    ? ['Mode 1 — Accurate Reads: OFF', 'Mode 2 — Synchronous Mode: OFF', 'GSM Settings', 'Cheat Settings', 'VMC Slot 1: Not set', 'Save Changes']
    : ['Settings', 'Display Settings', 'Network Config', 'Save Changes', 'About', 'Power Off'];

  items.forEach((label, idx) => {
    const row = document.createElement('div');
    row.className = 'dialog-row';
    if (idx === dialogCursor) {
      row.style.color = rgbaCss(dlg.selectedTextColorRgba || [56, 214, 255, 255]);
      row.style.backgroundColor = 'rgba(255,255,255,0.08)';
      row.style.fontWeight = '600';
    }
    row.textContent = label;
    box.appendChild(row);
  });

  const hint = document.createElement('div');
  hint.style.fontSize = '12px';
  hint.style.marginTop = '6px';
  hint.style.color = rgbaCss(dlg.uiTextColorRgba || [150, 185, 225, 255]);
  hint.textContent = 'Num6 / Esc: Close Dialog';
  box.appendChild(hint);

  overlay.appendChild(box);
  root.appendChild(overlay);
}

function pickInitialFocus() {
  if (!focusRegistry.length) return null;
  const pref = focusRegistry.find(f => f.initialFocus);
  if (pref) return pref.instId;
  const fl = focusRegistry.find(f => f.kind === 'flatlist');
  if (fl) return fl.instId;
  return focusRegistry[0].instId;
}

function render() {
  const root = document.getElementById('screen-root');
  root.innerHTML = '';
  if (!previewState) return;

  document.getElementById('theme-title').textContent =
    (previewState.config && previewState.config.name) || 'OPL-UI Preview';

  const status = document.getElementById('status-badge');
  const warnBar = document.getElementById('warnings-bar');

  if (previewState.error) {
    status.textContent = 'Build Error';
    status.classList.add('error');
    const ov = document.createElement('div');
    ov.className = 'error-overlay';
    ov.textContent = previewState.error;
    root.appendChild(ov);
    return;
  }

  status.textContent = 'OK · ' + previewState.stats.nodes + ' nodes · ' + previewState.stats.totalBytes + 'B';
  status.classList.remove('error');

  if (previewState.warnings && previewState.warnings.length) {
    warnBar.innerHTML = previewState.warnings.map(w => '⚠ ' + w).join('<br>');
    warnBar.classList.add('show');
  } else {
    warnBar.classList.remove('show');
  }

  const screenTree = activeScreen === 'info'
    ? (previewState.screens.info || previewState.screens.main)
    : previewState.screens.main;

  if (!screenTree) {
    root.innerHTML = '<div class="error-overlay">No screen defined in theme.tsx</div>';
    return;
  }

  focusRegistry = [];
  const dom = buildDom(screenTree, {}, activeScreen);
  root.appendChild(dom);

  if (!focusedInstanceId || !focusRegistry.some(f => f.instId === focusedInstanceId)) {
    focusedInstanceId = pickInitialFocus();
    // Re-render once with initial focus applied
    focusRegistry = [];
    root.innerHTML = '';
    root.appendChild(buildDom(screenTree, {}, activeScreen));
  }

  if (dialogMode) {
    renderDialogOverlay(root);
  }

  const cur = focusRegistry.find(f => f.instId === focusedInstanceId);
  document.getElementById('focus-info').textContent = cur
    ? 'Focus: ' + (cur.nodeId || cur.node.type) + (cur.node.action && cur.node.action !== 'NONE' ? ' (' + cur.node.action + ')' : '')
    : 'Focus: none';
}

function navigateSpatial(dir) {
  const cur = focusRegistry.find(f => f.instId === focusedInstanceId);
  if (!cur) return;

  // Handle FlatList internal axis first (matching oplui.c)
  if (cur.kind === 'flatlist') {
    const games = getGamesForDataSource(cur.dataSource);
    const curIdx = listSelected[cur.dataSource] || 0;
    if (cur.node.horizontal) {
      if (dir === 'left' && curIdx > 0) { listSelected[cur.dataSource] = curIdx - 1; render(); return; }
      if (dir === 'right' && curIdx < games.length - 1) { listSelected[cur.dataSource] = curIdx + 1; render(); return; }
      if (dir === 'left' || dir === 'right') return;
    } else if (cur.node.numColumns > 1) {
      const cols = cur.node.numColumns;
      if (dir === 'left' && curIdx % cols > 0) { listSelected[cur.dataSource] = curIdx - 1; render(); return; }
      if (dir === 'right' && curIdx % cols < cols - 1 && curIdx + 1 < games.length) { listSelected[cur.dataSource] = curIdx + 1; render(); return; }
      if (dir === 'up' && curIdx >= cols) { listSelected[cur.dataSource] = curIdx - cols; render(); return; }
      if (dir === 'down' && curIdx + cols < games.length) { listSelected[cur.dataSource] = curIdx + cols; render(); return; }
    } else {
      if (dir === 'up' && curIdx > 0) { listSelected[cur.dataSource] = curIdx - 1; render(); return; }
      if (dir === 'down' && curIdx < games.length - 1) { listSelected[cur.dataSource] = curIdx + 1; render(); return; }
    }
  }

  // Explicit nextFocus* target
  const explicitKey = dir === 'up' ? 'nextFocusUp' : dir === 'down' ? 'nextFocusDown' : dir === 'left' ? 'nextFocusLeft' : 'nextFocusRight';
  const explicit = cur.node[explicitKey];
  if (explicit === 'lock') return;
  if (explicit && explicit !== 'auto') {
    const target = focusRegistry.find(f => f.nodeId === explicit || f.groupId === explicit);
    if (target) { moveFocusTo(target, cur.groupId); return; }
  }

  // Spatial navigation matching oplui.c: score = primaryDist + 4.0 * perpDist
  const r0 = cur.el.getBoundingClientRect();
  const cx0 = r0.left + r0.width / 2;
  const cy0 = r0.top + r0.height / 2;
  let best = null;
  let bestScore = Infinity;

  for (const cand of focusRegistry) {
    if (cand.instId === cur.instId) continue;
    const r = cand.el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;

    let primary = 0;
    let perp = 0;
    if (dir === 'up') {
      if (cy >= cy0 - 2) continue;
      primary = Math.max(0, r0.top - r.bottom);
      perp = (cx0 >= r.left && cx0 <= r.right) ? 0 : Math.min(Math.abs(cx0 - r.left), Math.abs(cx0 - r.right));
    } else if (dir === 'down') {
      if (cy <= cy0 + 2) continue;
      primary = Math.max(0, r.top - r0.bottom);
      perp = (cx0 >= r.left && cx0 <= r.right) ? 0 : Math.min(Math.abs(cx0 - r.left), Math.abs(cx0 - r.right));
    } else if (dir === 'left') {
      if (cx >= cx0 - 2) continue;
      if (r.bottom <= r0.top || r.top >= r0.bottom) continue;
      primary = Math.max(0, r0.left - r.right);
      perp = Math.abs(cy0 - cy);
    } else if (dir === 'right') {
      if (cx <= cx0 + 2) continue;
      if (r.bottom <= r0.top || r.top >= r0.bottom) continue;
      primary = Math.max(0, r.left - r0.right);
      perp = Math.abs(cy0 - cy);
    }
    const score = primary + 4.0 * perp;
    if (score < bestScore) { bestScore = score; best = cand; }
  }

  if (best) moveFocusTo(best, cur.groupId);
}

function moveFocusTo(target, prevGroupId) {
  let finalTarget = target;
  if (target.groupId && target.groupId !== prevGroupId) {
    const activeInGroup = focusRegistry.find(f => f.groupId === target.groupId && f.isActive);
    const memId = focusGroupMemory[target.groupId];
    const memInGroup = memId && focusRegistry.find(f => f.instId === memId);
    if (activeInGroup) finalTarget = activeInGroup;
    else if (memInGroup) finalTarget = memInGroup;
  }
  focusedInstanceId = finalTarget.instId;
  if (finalTarget.groupId) focusGroupMemory[finalTarget.groupId] = finalTarget.instId;

  // Auto-select device tab if parent FlatList had autoSelect
  if (finalTarget.deviceIdx !== undefined) {
    activeDeviceIdx = finalTarget.deviceIdx;
  }
  render();
}

function handleConfirm() {
  const cur = focusRegistry.find(f => f.instId === focusedInstanceId);
  if (!cur) return;
  const act = cur.node.action || 'NONE';
  if (act === 'RUN_GAME') {
    const g = getSelectedGame(cur.dataSource);
    showToast('Launching: ' + ((g && g.title) || 'Game'));
  } else if (act === 'OPEN_INFO') {
    setScreen('info');
  } else if (act === 'OPEN_OPTIONS') {
    dialogMode = 'options'; dialogCursor = 0; render();
  } else if (act === 'OPEN_MENU') {
    dialogMode = 'settings'; dialogCursor = 0; render();
  } else if (act === 'REFRESH') {
    showToast('Refreshed game list');
  } else if (act === 'SELECT_DEVICE' && cur.deviceIdx !== undefined) {
    activeDeviceIdx = cur.deviceIdx;
    render();
  } else if (act === 'FOCUS_NODE' && cur.node.focusTarget) {
    const t = focusRegistry.find(f => f.nodeId === cur.node.focusTarget);
    if (t) moveFocusTo(t, cur.groupId);
  }
}

window.addEventListener('keydown', (e) => {
  if (dialogMode) {
    if (e.key === 'ArrowUp') { e.preventDefault(); dialogCursor = Math.max(0, dialogCursor - 1); render(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); dialogCursor = Math.min(5, dialogCursor + 1); render(); }
    else if (e.code === 'Numpad6' || e.key === 'Escape') { e.preventDefault(); setScreen(activeScreen); }
    else if (e.code === 'Numpad2' || e.key === 'Enter') { e.preventDefault(); showToast('Dialog option selected'); }
    return;
  }

  if (e.key === 'ArrowUp') { e.preventDefault(); navigateSpatial('up'); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); navigateSpatial('down'); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); navigateSpatial('left'); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); navigateSpatial('right'); }
  else if (e.code === 'Numpad2' || e.key === 'Enter') { e.preventDefault(); handleConfirm(); }
  else if (e.code === 'Numpad6' || e.key === 'Escape') { e.preventDefault(); if (activeScreen === 'info') setScreen('main'); }
  else if (e.code === 'Numpad4') { e.preventDefault(); setScreen(activeScreen === 'info' ? 'main' : 'info'); }
  else if (e.code === 'Numpad8') { e.preventDefault(); dialogMode = 'options'; dialogCursor = 0; render(); }
  else if (e.code === 'Numpad7') { e.preventDefault(); showToast('Refreshed (Select)'); }
  else if (e.code === 'Numpad9') { e.preventDefault(); setScreen('settings'); }
});

async function fetchState() {
  const res = await fetch('/api/state');
  previewState = await res.json();
  render();
}

fetchState();
const ev = new EventSource('/events');
ev.onmessage = () => fetchState();
</script>
</body>
</html>`;
}
