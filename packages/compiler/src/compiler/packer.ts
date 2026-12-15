import type {
  DeviceFilterFlag,
  DimensionValue,
  FocusTarget,
  OplChild,
  OplElement,
  OplStyle,
  StyleProp,
  ThemeDefinition,
} from '../sdk/types.js';
import { parseColor } from './color.js';
import {
  ALIGN,
  COMPONENT_TYPE,
  DATA_SOURCE,
  DEVICE_FILTER,
  DISPLAY,
  FLEX_DIRECTION,
  FOCUS_FLAG,
  IMAGE_SOURCE,
  MAX_IMAGES,
  MAX_NODES,
  MAX_STRING_TABLE_BYTES,
  MAX_STYLES,
  NAV_MODE,
  NODE_ACTION,
  OPLUI_MAGIC,
  OPLUI_VERSION,
  OVERFLOW,
  POSITION,
  RESIZE_MODE,
  RN_FOCUS_AUTO,
  RN_FOCUS_LOCK,
  TEXT_ALIGN,
  TEXT_SOURCE,
  UNIT,
} from './constants.js';

interface InternalNode {
  id?: string;
  type: number;
  textSource: number;
  imageSource: number;
  horizontal: number;
  styleIdx: number;
  focusStyleIdx: number;
  imageIdx: number;
  numColumns: number;
  windowSize: number;
  firstChild: number;
  nextSibling: number;
  selectedStyleIdx: number;
  textOffset: number;
  focusFlags: number;
  action: number;
  dataSource: number;
  nextFocusUp: FocusTarget | undefined;
  nextFocusDown: FocusTarget | undefined;
  nextFocusLeft: FocusTarget | undefined;
  nextFocusRight: FocusTarget | undefined;
  disabledStyleIdx: number;
  focusTargetId: string | undefined;
  unrecognizedStyleIdx: number;
  deviceFilter: number;
}

export interface ImageRef {
  /** Original path or builtin name */
  sourcePath: string;
  /** Name stored in theme.oplui (local paths have .png stripped for texDiscoverLoad) */
  binaryName: string;
  /** True when explicitly referencing an OPL built-in texture via builtin="..." */
  isBuiltin: boolean;
}

export interface PackResult {
  buffer: Buffer;
  referencedImages: ImageRef[];
  warnings: string[];
  stats: {
    nodes: number;
    styles: number;
    images: number;
    stringBytes: number;
    totalBytes: number;
  };
}

function flattenStyle(prop: StyleProp): OplStyle | null {
  if (!prop) return null;
  if (Array.isArray(prop)) {
    const acc: OplStyle = {};
    let hasAny = false;
    for (const item of prop) {
      const sub = flattenStyle(item);
      if (sub) {
        Object.assign(acc, sub);
        hasAny = true;
      }
    }
    return hasAny ? acc : null;
  }
  return prop;
}

function parseDimension(val: DimensionValue | undefined): { value: number; unit: number } {
  if (val === undefined || val === 'auto') {
    return { value: 0, unit: UNIT.AUTO };
  }
  if (typeof val === 'number') {
    return { value: val, unit: UNIT.PX };
  }
  if (typeof val === 'string' && val.endsWith('%')) {
    const num = parseFloat(val.slice(0, -1));
    if (Number.isNaN(num)) throw new Error(`Invalid percent dimension: "${val}"`);
    return { value: num, unit: UNIT.PERCENT };
  }
  throw new Error(`Invalid dimension value: "${String(val)}"`);
}

function parseOpacityByte(val: number | undefined, defaultByte = 255): number {
  if (val === undefined) return defaultByte;
  if (val <= 0) return 0;
  if (val <= 1) return Math.max(0, Math.min(255, Math.round(val * 255)));
  return Math.max(0, Math.min(255, Math.round(val)));
}

function extractTextContent(children: OplChild[]): string {
  const parts: string[] = [];
  const walk = (list: OplChild[]) => {
    for (const c of list) {
      if (c === null || c === undefined || typeof c === 'boolean') continue;
      if (typeof c === 'string' || typeof c === 'number') {
        parts.push(String(c));
      } else if (Array.isArray(c)) {
        walk(c);
      }
    }
  };
  walk(children);
  return parts.join('');
}

function flattenElementChildren(children: OplChild[]): OplElement[] {
  const result: OplElement[] = [];
  const walk = (list: OplChild[]) => {
    for (const c of list) {
      if (c === null || c === undefined || typeof c === 'boolean' || typeof c === 'string' || typeof c === 'number') {
        continue;
      }
      if (Array.isArray(c)) {
        walk(c);
      } else if (c.$$opl) {
        if (c.type === 'Fragment') {
          walk(c.children);
        } else {
          result.push(c);
        }
      }
    }
  };
  walk(children);
  return result;
}

class ThemePacker {
  private stringBuffers: Buffer[] = [Buffer.from([0])]; // offset 0 = ""
  private stringOffset = 1;
  private stringMap = new Map<string, number>([['', 0]]);

  private styleBuffers: Buffer[] = [];
  private styleDedup = new Map<string, number>();

  private imageOffsets: number[] = [];
  private imageRefs: ImageRef[] = [];
  private imageMap = new Map<string, number>();

  private nodes: InternalNode[] = [];
  private idToNodeIdx = new Map<string, number>();
  private warnings: string[] = [];
  private usedFontSlots = new Set<number>();

  addString(str: string): number {
    const existing = this.stringMap.get(str);
    if (existing !== undefined) return existing;
    const buf = Buffer.from(str + '\0', 'utf8');
    const offset = this.stringOffset;
    this.stringBuffers.push(buf);
    this.stringOffset += buf.length;
    this.stringMap.set(str, offset);
    if (this.stringOffset > MAX_STRING_TABLE_BYTES) {
      throw new Error(`String table exceeds PS2 limit (${MAX_STRING_TABLE_BYTES} bytes).`);
    }
    return offset;
  }

  addImage(sourcePath: string, isBuiltin: boolean): number {
    const normalized = sourcePath.replace(/\\/g, '/').replace(/^\.\//, '');
    const binaryName = isBuiltin ? normalized : normalized.replace(/\.png$/i, '');
    const dedupKey = `${isBuiltin ? 'B:' : 'L:'}${binaryName}`;
    const existing = this.imageMap.get(dedupKey);
    if (existing !== undefined) return existing;
    const idx = this.imageOffsets.length;
    if (idx >= MAX_IMAGES) {
      throw new Error(`Image count exceeds PS2 limit (${MAX_IMAGES}).`);
    }
    const off = this.addString(binaryName);
    this.imageOffsets.push(off);
    this.imageRefs.push({ sourcePath: normalized, binaryName, isBuiltin });
    this.imageMap.set(dedupKey, idx);
    return idx;
  }

  addStyle(
    styleProp: StyleProp,
    overrides?: { numberOfLines?: number; resizeMode?: OplStyle['resizeMode']; nonFocusable?: boolean },
  ): number {
    const base = flattenStyle(styleProp);
    if (!base && !overrides) return -1;
    const s: OplStyle = base ? { ...base } : {};

    const buf = Buffer.alloc(92);
    let o = 0;

    const w = parseDimension(s.width);
    const h = parseDimension(s.height);
    const scaleVal =
      s.transform?.find((t) => typeof t.scale === 'number')?.scale ?? 0;

    // 8 floats (32 bytes)
    buf.writeFloatLE(s.flex ?? 0, o); o += 4;
    buf.writeFloatLE(w.value, o); o += 4;
    buf.writeFloatLE(h.value, o); o += 4;
    buf.writeFloatLE(s.top ?? 0, o); o += 4;
    buf.writeFloatLE(s.left ?? 0, o); o += 4;
    buf.writeFloatLE(s.right ?? 0, o); o += 4;
    buf.writeFloatLE(s.bottom ?? 0, o); o += 4;
    buf.writeFloatLE(scaleVal, o); o += 4;

    // 10 uint16 (20 bytes)
    const padT = s.paddingTop ?? s.paddingVertical ?? s.padding ?? 0;
    const padR = s.paddingRight ?? s.paddingHorizontal ?? s.padding ?? 0;
    const padB = s.paddingBottom ?? s.paddingVertical ?? s.padding ?? 0;
    const padL = s.paddingLeft ?? s.paddingHorizontal ?? s.padding ?? 0;
    const marT = s.marginTop ?? s.marginVertical ?? s.margin ?? 0;
    const marR = s.marginRight ?? s.marginHorizontal ?? s.margin ?? 0;
    const marB = s.marginBottom ?? s.marginVertical ?? s.margin ?? 0;
    const marL = s.marginLeft ?? s.marginHorizontal ?? s.margin ?? 0;

    buf.writeUInt16LE(padT, o); o += 2;
    buf.writeUInt16LE(padR, o); o += 2;
    buf.writeUInt16LE(padB, o); o += 2;
    buf.writeUInt16LE(padL, o); o += 2;
    buf.writeUInt16LE(marT, o); o += 2;
    buf.writeUInt16LE(marR, o); o += 2;
    buf.writeUInt16LE(marB, o); o += 2;
    buf.writeUInt16LE(marL, o); o += 2;
    buf.writeUInt16LE(s.gap ?? 0, o); o += 2;
    buf.writeUInt16LE(s.lineHeight ?? 0, o); o += 2;

    // Map React Native position: 'absolute' + top/bottom/left/right to PS2 RNPosition
    let posCode: number = POSITION.relative;
    if (s.position === 'absolute') {
      const useBottom = s.bottom !== undefined && s.top === undefined;
      const useRight = s.right !== undefined && s.left === undefined;
      if (useBottom && useRight) posCode = POSITION['absolute-br'];
      else if (useBottom) posCode = POSITION['absolute-bl'];
      else if (useRight) posCode = POSITION['absolute-tr'];
      else posCode = POSITION['absolute-tl'];
    }

    const effectiveResize = overrides?.resizeMode ?? s.resizeMode ?? 'contain';

    // 8 layout enums (8 bytes)
    buf.writeUInt8(w.unit, o++);
    buf.writeUInt8(h.unit, o++);
    buf.writeUInt8(FLEX_DIRECTION[s.flexDirection ?? 'column'], o++);
    buf.writeUInt8(ALIGN[s.justifyContent ?? 'flex-start'], o++);
    buf.writeUInt8(ALIGN[s.alignItems ?? 'stretch'], o++);
    buf.writeUInt8(posCode, o++);
    buf.writeUInt8(OVERFLOW[s.overflow ?? 'visible'], o++);
    buf.writeUInt8(RESIZE_MODE[effectiveResize], o++);

    // Borders & visuals (8 bytes)
    const bT = s.borderTopWidth ?? s.borderWidth ?? 0;
    const bR = s.borderRightWidth ?? s.borderWidth ?? 0;
    const bB = s.borderBottomWidth ?? s.borderWidth ?? 0;
    const bL = s.borderLeftWidth ?? s.borderWidth ?? 0;

    let radiusVal = 0;
    let radiusPct = 0;
    if (typeof s.borderRadius === 'string' && s.borderRadius.endsWith('%')) {
      radiusVal = Math.max(0, Math.min(255, Math.round(parseFloat(s.borderRadius.slice(0, -1)))));
      radiusPct = 1;
    } else if (typeof s.borderRadius === 'number') {
      radiusVal = Math.max(0, Math.min(255, Math.round(s.borderRadius)));
      radiusPct = 0;
    }

    const opacityByte = parseOpacityByte(s.opacity, 255);

    const fontSlot = s.fontFamily ?? 0;
    if (fontSlot < 0 || fontSlot > 15) {
      this.warnings.push(`fontFamily=${fontSlot} is out of range (0..15) and was clamped.`);
    }
    const clampedFont = Math.max(0, Math.min(15, fontSlot));
    if (clampedFont > 0) this.usedFontSlots.add(clampedFont);

    buf.writeUInt8(bT, o++);
    buf.writeUInt8(bR, o++);
    buf.writeUInt8(bB, o++);
    buf.writeUInt8(bL, o++);
    buf.writeUInt8(radiusVal, o++);
    buf.writeUInt8(radiusPct, o++);
    buf.writeUInt8(opacityByte, o++);
    buf.writeUInt8(clampedFont, o++);

    // Text & Z (4 bytes)
    buf.writeUInt8(TEXT_ALIGN[s.textAlign ?? 'left'], o++);
    buf.writeUInt8(overrides?.numberOfLines ?? 1, o++);
    buf.writeInt16LE(s.zIndex ?? 0, o); o += 2;

    // 4 Colors (16 bytes)
    const bg = parseColor(s.backgroundColor, [0, 0, 0, 0]);
    const borderCol = parseColor(s.borderColor, [0, 0, 0, 0]);
    const textCol = parseColor(s.color, [255, 255, 255, 255]);
    const tint = parseColor(s.tintColor, [0, 0, 0, 0]);

    for (const c of [bg, borderCol, textCol, tint]) {
      buf.writeUInt8(c[0], o++);
      buf.writeUInt8(c[1], o++);
      buf.writeUInt8(c[2], o++);
      buf.writeUInt8(c[3], o++);
    }

    // Transitions & Visibility (4 bytes)
    buf.writeInt16LE(s.transitionMs ?? -1, o); o += 2;
    buf.writeUInt8(DISPLAY[s.display ?? 'flex'], o++);
    buf.writeUInt8(overrides?.nonFocusable ? 1 : 0, o++);

    if (o !== 92) {
      throw new Error(`Internal error: RNStyle byte length mismatch (${o} !== 92)`);
    }

    // Deduplicate identical styles
    const key = buf.toString('hex');
    const existing = this.styleDedup.get(key);
    if (existing !== undefined) return existing;

    const idx = this.styleBuffers.length;
    if (idx >= MAX_STYLES) {
      throw new Error(`Style count exceeds PS2 limit (${MAX_STYLES}).`);
    }
    this.styleBuffers.push(buf);
    this.styleDedup.set(key, idx);
    return idx;
  }

  addElement(el: OplElement): number {
    if (el.type === 'Fragment') {
      const flat = flattenElementChildren(el.children);
      if (flat.length !== 1) {
        throw new Error('Screen root Fragment must contain exactly one root element.');
      }
      return this.addElement(flat[0]);
    }

    const idx = this.nodes.length;
    if (idx >= MAX_NODES) {
      throw new Error(`Node count exceeds PS2 limit (${MAX_NODES}).`);
    }

    const p = el.props as Record<string, any>;
    const nodeType = COMPONENT_TYPE[el.type];

    // Text source & offset
    let textSource = 0;
    let textOffset = 0;
    if (el.type === 'Text') {
      const srcName = (p.source ?? 'STATIC') as keyof typeof TEXT_SOURCE;
      textSource = TEXT_SOURCE[srcName];
      if (srcName === 'GAME_ATTR') {
        if (!p.attrKey) {
          this.warnings.push(`<Text source="GAME_ATTR"> is missing attrKey (e.g. attrKey="Genre").`);
        }
        textOffset = this.addString(String(p.attrKey ?? ''));
      } else if (srcName === 'STATIC') {
        textOffset = this.addString(extractTextContent(el.children));
      }
    }

    if (el.type === 'FlatList' && p.horizontal && typeof p.numColumns === 'number' && p.numColumns > 1) {
      this.warnings.push(`<FlatList horizontal numColumns={${p.numColumns}}>: Grid mode (numColumns > 1) only applies when horizontal is false.`);
    }

    if (p.action === 'FOCUS_NODE' && !p.focusTarget) {
      throw new Error(`<${el.type} action="FOCUS_NODE"> requires a focusTarget="<nodeId>" prop.`);
    }

    // Image source & idx
    let imageSource = 0;
    let imageIdx = -1;
    if (el.type === 'Image') {
      const srcName = (p.source ?? 'THEME') as keyof typeof IMAGE_SOURCE;
      imageSource = IMAGE_SOURCE[srcName];
      if (typeof p.builtin === 'string' && typeof p.image === 'string') {
        throw new Error(`<Image> cannot specify both builtin="${p.builtin}" and image="${p.image}". Choose one.`);
      }
      if (typeof p.builtin === 'string' && p.builtin.length > 0) {
        imageIdx = this.addImage(p.builtin, true);
      } else if (typeof p.image === 'string' && p.image.length > 0) {
        imageIdx = this.addImage(p.image, false);
      }
    }

    // Focus flags
    let focusFlags = 0;
    const defaultFocusable = el.type === 'Pressable' || el.type === 'FlatList';
    if (p.focusable ?? defaultFocusable) focusFlags |= FOCUS_FLAG.FOCUSABLE;
    if (p.initialFocus) focusFlags |= FOCUS_FLAG.INITIAL_FOCUS;
    if (p.horizontalMenu) focusFlags |= FOCUS_FLAG.HORIZONTAL_MENU;
    if (p.autoSelect) focusFlags |= FOCUS_FLAG.AUTO_SELECT;
    if (p.hideDisabled) focusFlags |= FOCUS_FLAG.HIDE_DISABLED;
    if (p.hideUnrecognized) focusFlags |= FOCUS_FLAG.HIDE_UNRECOGNIZED;
    if (p.focusRestore) focusFlags |= FOCUS_FLAG.FOCUS_RESTORE;
    if (el.type === 'FlatList') {
      const isHoriz = !!p.horizontal;
      const isGrid = !isHoriz && typeof p.numColumns === 'number' && p.numColumns > 1;
      if (!isGrid) {
        if ((isHoriz && p.scrollMode === 'edge') || (!isHoriz && p.scrollMode === 'anchored')) {
          focusFlags |= FOCUS_FLAG.SCROLL_ALT;
        }
      }
    }

    // Device filter bitmask
    let deviceFilter = 0;
    if (Array.isArray(p.deviceFilter)) {
      for (const f of p.deviceFilter as DeviceFilterFlag[]) {
        deviceFilter |= DEVICE_FILTER[f];
      }
    }

    const action = p.action ? NODE_ACTION[p.action as keyof typeof NODE_ACTION] : 0;
    const dataSource = p.dataSource ? DATA_SOURCE[p.dataSource as keyof typeof DATA_SOURCE] : 0;

    const styleOverrides =
      p.numberOfLines !== undefined || p.resizeMode !== undefined
        ? { numberOfLines: p.numberOfLines, resizeMode: p.resizeMode }
        : undefined;

    const disabledOverrides = p.skipDisabled ? { ...styleOverrides, nonFocusable: true } : styleOverrides;
    const unrecOverrides = p.skipUnrecognized ? { ...styleOverrides, nonFocusable: true } : styleOverrides;

    const node: InternalNode = {
      id: typeof p.id === 'string' ? p.id : undefined,
      type: nodeType,
      textSource,
      imageSource,
      horizontal: p.horizontal ? 1 : 0,
      styleIdx: this.addStyle(p.style, styleOverrides),
      focusStyleIdx: p.focusStyle ? this.addStyle([p.style, p.focusStyle], styleOverrides) : -1,
      imageIdx,
      numColumns: typeof p.numColumns === 'number' ? p.numColumns : 1,
      windowSize: typeof p.windowSize === 'number' ? p.windowSize : 0,
      firstChild: -1,
      nextSibling: -1,
      selectedStyleIdx: p.selectedStyle ? this.addStyle([p.style, p.selectedStyle], styleOverrides) : -1,
      textOffset,
      focusFlags,
      action,
      dataSource,
      nextFocusUp: p.nextFocusUp,
      nextFocusDown: p.nextFocusDown,
      nextFocusLeft: p.nextFocusLeft,
      nextFocusRight: p.nextFocusRight,
      disabledStyleIdx: p.disabledStyle || p.skipDisabled ? this.addStyle([p.style, p.disabledStyle], disabledOverrides) : -1,
      focusTargetId: typeof p.focusTarget === 'string' ? p.focusTarget : undefined,
      unrecognizedStyleIdx: p.unrecognizedStyle || p.skipUnrecognized ? this.addStyle([p.style, p.unrecognizedStyle], unrecOverrides) : -1,
      deviceFilter,
    };

    if (node.id) {
      if (this.idToNodeIdx.has(node.id)) {
        throw new Error(`Duplicate node id: "${node.id}"`);
      }
      this.idToNodeIdx.set(node.id, idx);
    }

    this.nodes.push(node);

    // Process element children
    const childElements = flattenElementChildren(el.children);
    const childIndices = childElements.map((child) => this.addElement(child));
    if (childIndices.length > 0) {
      node.firstChild = childIndices[0];
      for (let i = 0; i < childIndices.length - 1; i++) {
        this.nodes[childIndices[i]].nextSibling = childIndices[i + 1];
      }
    }

    return idx;
  }

  private resolveFocusTarget(target: FocusTarget | undefined): number {
    if (target === undefined || target === 'auto') return RN_FOCUS_AUTO;
    if (target === 'lock') return RN_FOCUS_LOCK;
    const idx = this.idToNodeIdx.get(target);
    if (idx === undefined) {
      throw new Error(`Unknown focus target node id: "${target}"`);
    }
    return idx;
  }

  pack(def: ThemeDefinition): PackResult {
    const resolveScreen = (screen: ThemeDefinition['screens'][keyof ThemeDefinition['screens']]): number => {
      if (!screen) return -1;
      const el = typeof screen === 'function' ? screen() : screen;
      return this.addElement(el);
    };

    const mainRoot = resolveScreen(def.screens.main);
    const infoRoot = resolveScreen(def.screens.info);
    const appsMainRoot = def.screens.appsMain ? resolveScreen(def.screens.appsMain) : mainRoot;
    const appsInfoRoot = def.screens.appsInfo ? resolveScreen(def.screens.appsInfo) : infoRoot;

    // Warn if any referenced font slot > 0 is not configured in config.fonts
    const configuredFonts = def.config?.fonts?.length ?? 0;
    for (const slot of this.usedFontSlots) {
      if (slot >= configuredFonts) {
        this.warnings.push(
          `Style uses fontFamily={${slot}}, but config.fonts only defines ${configuredFonts} slot(s) (OPL will fall back to default font).`,
        );
      }
    }

    // Warn if any screen exceeds OPL-UI's 32 focusable nodes per screen limit
    const countFocusables = (rootIdx: number): number => {
      if (rootIdx < 0) return 0;
      let count = 0;
      const visit = (idx: number) => {
        const n = this.nodes[idx];
        if ((n.focusFlags & FOCUS_FLAG.FOCUSABLE) !== 0) count++;
        let child = n.firstChild;
        while (child >= 0) {
          visit(child);
          child = this.nodes[child].nextSibling;
        }
      };
      visit(rootIdx);
      return count;
    };
    for (const [label, root] of [
      ['main', mainRoot],
      ['info', infoRoot],
      ['appsMain', appsMainRoot],
      ['appsInfo', appsInfoRoot],
    ] as const) {
      const fCount = countFocusables(root);
      if (fCount > 32) {
        this.warnings.push(
          `Screen "${label}" has ${fCount} focusable nodes (OPL-UI Focus Manager supports up to 32 per screen).`,
        );
      }
    }

    const cfg = def.config ?? {};
    const dlg = cfg.dialog ?? {};

    let dialogFlags = 0;
    if (dlg.textColor !== undefined) dialogFlags |= 0x01;
    if (dlg.uiTextColor !== undefined) dialogFlags |= 0x02;
    if (dlg.selectedTextColor !== undefined) dialogFlags |= 0x04;
    if (dlg.borderColor !== undefined) dialogFlags |= 0x08;
    if (dlg.bgOverlay !== undefined) dialogFlags |= 0x10;

    const dialogBgImageIdx = dlg.bgBuiltin
      ? this.addImage(dlg.bgBuiltin, true)
      : dlg.bgImage
        ? this.addImage(dlg.bgImage, false)
        : -1;

    // 1. Header (108 bytes)
    const hdr = Buffer.alloc(108);
    let o = 0;
    hdr.writeUInt32LE(OPLUI_MAGIC, o); o += 4;
    hdr.writeUInt16LE(OPLUI_VERSION, o); o += 2;
    hdr.writeUInt16LE(0, o); o += 2; // flags
    hdr.writeUInt16LE(this.nodes.length, o); o += 2;
    hdr.writeUInt16LE(this.styleBuffers.length, o); o += 2;
    hdr.writeUInt16LE(this.imageOffsets.length, o); o += 2;
    hdr.writeUInt16LE(0, o); o += 2; // headerPad
    hdr.writeUInt32LE(this.stringOffset, o); o += 4;

    hdr.writeInt16LE(mainRoot, o); o += 2;
    hdr.writeInt16LE(infoRoot, o); o += 2;
    hdr.writeInt16LE(appsMainRoot, o); o += 2;
    hdr.writeInt16LE(appsInfoRoot, o); o += 2;

    hdr.writeUInt8(NAV_MODE[cfg.navMode ?? 'horizontal'], o++);
    hdr.writeUInt8(cfg.gridColumns ?? 4, o++);
    hdr.writeUInt16LE(cfg.animDurationMs ?? 200, o); o += 2;

    const dlgColors = [
      parseColor(dlg.textColor, [235, 242, 255, 255]),
      parseColor(dlg.uiTextColor, [150, 185, 225, 255]),
      parseColor(dlg.selectedTextColor, [56, 214, 255, 255]),
      parseColor(dlg.borderColor, [70, 130, 190, 255]),
      parseColor(dlg.bgOverlay, [8, 14, 26, 200]),
    ];
    for (const c of dlgColors) {
      hdr.writeUInt8(c[0], o++);
      hdr.writeUInt8(c[1], o++);
      hdr.writeUInt8(c[2], o++);
      hdr.writeUInt8(c[3], o++);
    }

    hdr.writeInt16LE(dialogBgImageIdx, o); o += 2;
    hdr.writeUInt8(dlg.fontSlot ?? 0, o++);
    hdr.writeUInt8(dialogFlags, o++);

    const sc = cfg.shortcuts ?? {};
    const scrSc = cfg.screenShortcuts ?? {};
    const shortcutOrder = [
      'CROSS',
      'CIRCLE',
      'SQUARE',
      'TRIANGLE',
      'START',
      'SELECT',
      'L1',
      'R1',
      'L2',
      'R2',
    ] as const;
    for (const key of shortcutOrder) {
      const actName = sc[key];
      hdr.writeUInt8(actName ? NODE_ACTION[actName] : 0, o++);
    }
    const perScreen = [
      scrSc.main,
      scrSc.info,
      scrSc.appsMain ?? scrSc.main,
      scrSc.appsInfo ?? scrSc.info,
    ];
    for (const map of perScreen) {
      for (const key of shortcutOrder) {
        const actName = map?.[key];
        hdr.writeUInt8(actName !== undefined ? NODE_ACTION[actName] : 0xff, o++);
      }
    }
    hdr.writeUInt16LE(0, o); o += 2; // shortcutsPad

    if (o !== 108) {
      throw new Error(`Internal error: RNThemeHeader byte length mismatch (${o} !== 108)`);
    }

    // 2. Nodes (44 bytes each)
    const nodeBuffers = this.nodes.map((n) => {
      const b = Buffer.alloc(44);
      let no = 0;
      b.writeUInt8(n.type, no++);
      b.writeUInt8(n.textSource, no++);
      b.writeUInt8(n.imageSource, no++);
      b.writeUInt8(n.horizontal, no++);

      b.writeInt16LE(n.styleIdx, no); no += 2;
      b.writeInt16LE(n.focusStyleIdx, no); no += 2;
      b.writeInt16LE(n.imageIdx, no); no += 2;
      b.writeInt16LE(n.numColumns, no); no += 2;

      b.writeInt16LE(n.windowSize, no); no += 2;
      b.writeInt16LE(n.firstChild, no); no += 2;
      b.writeInt16LE(n.nextSibling, no); no += 2;
      b.writeInt16LE(n.selectedStyleIdx, no); no += 2;

      b.writeUInt32LE(n.textOffset, no); no += 4;

      b.writeUInt8(n.focusFlags, no++);
      b.writeUInt8(n.action, no++);
      b.writeUInt8(n.dataSource, no++);
      b.writeUInt8(n.deviceFilter, no++);

      b.writeInt16LE(this.resolveFocusTarget(n.nextFocusUp), no); no += 2;
      b.writeInt16LE(this.resolveFocusTarget(n.nextFocusDown), no); no += 2;
      b.writeInt16LE(this.resolveFocusTarget(n.nextFocusLeft), no); no += 2;
      b.writeInt16LE(this.resolveFocusTarget(n.nextFocusRight), no); no += 2;
      b.writeInt16LE(n.disabledStyleIdx, no); no += 2;

      let focusTargetIdx = -1;
      if (n.focusTargetId) {
        const found = this.idToNodeIdx.get(n.focusTargetId);
        if (found === undefined) {
          throw new Error(`Unknown focusTarget node id: "${n.focusTargetId}"`);
        }
        focusTargetIdx = found;
      }
      b.writeInt16LE(focusTargetIdx, no); no += 2;
      b.writeInt16LE(n.unrecognizedStyleIdx, no); no += 2;
      b.writeUInt16LE(0, no); no += 2; // nodePad

      if (no !== 44) {
        throw new Error(`Internal error: RNNode byte length mismatch (${no} !== 44)`);
      }
      return b;
    });

    // 3. Images (4 bytes each)
    const imgBuf = Buffer.alloc(this.imageOffsets.length * 4);
    this.imageOffsets.forEach((off, i) => {
      imgBuf.writeUInt32LE(off, i * 4);
    });

    const buffer = Buffer.concat([
      hdr,
      ...this.styleBuffers,
      ...nodeBuffers,
      imgBuf,
      ...this.stringBuffers,
    ]);

    return {
      buffer,
      referencedImages: [...this.imageRefs],
      warnings: [...this.warnings],
      stats: {
        nodes: this.nodes.length,
        styles: this.styleBuffers.length,
        images: this.imageOffsets.length,
        stringBytes: this.stringOffset,
        totalBytes: buffer.length,
      },
    };
  }
}

export function packTheme(def: ThemeDefinition): PackResult {
  const packer = new ThemePacker();
  return packer.pack(def);
}
