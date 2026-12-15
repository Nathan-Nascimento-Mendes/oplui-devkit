/**
 * OPL-UI v5 TypeScript SDK Types
 * Matches Open-PS2-Loader include/oplui.h (RNStyle, RNNode, RNThemeHeader).
 */

export type ColorValue =
  | string
  | readonly [number, number, number]
  | readonly [number, number, number, number];

export type DimensionValue = number | `${number}%` | 'auto';

export type BorderRadiusValue = number | `${number}%`;

export type FlexDirection = 'column' | 'row';
export type AlignValue = 'flex-start' | 'center' | 'flex-end' | 'stretch';
export type PositionMode = 'relative' | 'absolute';
export type ResizeMode = 'contain' | 'cover' | 'stretch' | 'center';
export type OverflowMode = 'visible' | 'hidden';
export type DisplayMode = 'flex' | 'none';
export type TextAlign = 'left' | 'center' | 'right';

export type TransformItem = { scale: number };

export interface OplStyle {
  flex?: number;
  width?: DimensionValue;
  height?: DimensionValue;

  top?: number;
  left?: number;
  right?: number;
  bottom?: number;

  /** React Native transform array (supports [{ scale }]) */
  transform?: TransformItem[];

  padding?: number;
  paddingHorizontal?: number;
  paddingVertical?: number;
  paddingTop?: number;
  paddingRight?: number;
  paddingBottom?: number;
  paddingLeft?: number;

  margin?: number;
  marginHorizontal?: number;
  marginVertical?: number;
  marginTop?: number;
  marginRight?: number;
  marginBottom?: number;
  marginLeft?: number;

  gap?: number;
  lineHeight?: number;

  flexDirection?: FlexDirection;
  justifyContent?: AlignValue;
  alignItems?: AlignValue;
  position?: PositionMode;
  overflow?: OverflowMode;
  resizeMode?: ResizeMode;

  borderWidth?: number;
  borderTopWidth?: number;
  borderRightWidth?: number;
  borderBottomWidth?: number;
  borderLeftWidth?: number;

  /** Number in px, or percentage string like "50%" / "100%" for circles */
  borderRadius?: BorderRadiusValue;
  /** Opacity: 0..1 (0 = transparent, 1 = opaque, omitted = 1). Inherited by descendants. */
  opacity?: number;
  /** Pre-rasterized bitmap font slot (0..15). Instant switch (not smoothly animated). */
  fontFamily?: number;

  textAlign?: TextAlign;
  zIndex?: number;

  backgroundColor?: ColorValue;
  borderColor?: ColorValue;
  color?: ColorValue;
  tintColor?: ColorValue;

  /** -1 = inherit theme.animDurationMs, 0 = instant, >0 = custom duration in ms */
  transitionMs?: number;
  display?: DisplayMode;
}

export type StyleProp = OplStyle | false | null | undefined | StyleProp[];

export type NodeAction =
  | 'NONE'
  | 'RUN_GAME'
  | 'OPEN_INFO'
  | 'OPEN_OPTIONS'
  | 'OPEN_MENU'
  | 'REFRESH'
  | 'DEVICE_PREV'
  | 'DEVICE_NEXT'
  | 'DEVICE_TABS'
  | 'SELECT_DEVICE'
  | 'FOCUS_NODE'
  | 'BACK';

export type DataSource =
  | 'CURRENT_MENU'
  | 'BDM'
  | 'ETH'
  | 'HDD'
  | 'APPS'
  | 'DEVICES';

export type TextSource =
  | 'STATIC'
  | 'GAME_TITLE'
  | 'GAME_ID'
  | 'GAME_ATTR'
  | 'SELECTED_TITLE'
  | 'SELECTED_ID'
  | 'DEVICE_NAME'
  | 'DEVICE_COUNT'
  | 'CLOCK';

export type ImageSource =
  | 'THEME'
  | 'COVER'
  | 'BG'
  | 'DISC'
  | 'LOGO'
  | 'SCR'
  | 'SCR2'
  | 'DEVICE_ICON'
  | 'LOADING_ICON';

export type DeviceFilterFlag = 'ENABLED' | 'DISABLED' | 'RECOGNIZED' | 'UNRECOGNIZED';

/** Node ID string, or 'lock' to block movement in that direction, or 'auto' for spatial nav */
export type FocusTarget = string | 'lock' | 'auto';

export type OplChild = OplElement | string | number | boolean | null | undefined | OplChild[];

export interface CommonProps {
  /** Optional unique ID for nextFocus* and focusTarget references */
  id?: string;
  style?: StyleProp;
  focusStyle?: StyleProp;
  selectedStyle?: StyleProp;
  disabledStyle?: StyleProp;
  unrecognizedStyle?: StyleProp;
  children?: OplChild;
}

export interface FocusProps {
  focusable?: boolean;
  initialFocus?: boolean;
  horizontalMenu?: boolean;
  autoSelect?: boolean;
  hideDisabled?: boolean;
  hideUnrecognized?: boolean;
  focusRestore?: boolean;
  deviceFilter?: DeviceFilterFlag[];
  nextFocusUp?: FocusTarget;
  nextFocusDown?: FocusTarget;
  nextFocusLeft?: FocusTarget;
  nextFocusRight?: FocusTarget;
}

export interface ViewProps extends CommonProps {
  /** Opt-in focus group restoration (restores ACTIVE or last-focused child) */
  focusRestore?: boolean;
}

export interface TextProps extends CommonProps {
  /** Dynamic text source (default: 'STATIC' using children text) */
  source?: TextSource;
  /** Attribute key when source='GAME_ATTR' (e.g. 'Genre', 'Developer', 'Release', 'Size') */
  attrKey?: string;
  /** Maximum lines: 0 = unlimited/wrap, 1 = single line (default: 1) */
  numberOfLines?: number;
}

export type BuiltinTexture =
  | 'cross'
  | 'circle'
  | 'square'
  | 'triangle'
  | 'start'
  | 'select'
  | 'left'
  | 'right'
  | 'usb'
  | 'usb_bd'
  | 'ilk_bd'
  | 'm4s_bd'
  | 'hdd_bd'
  | 'hdd'
  | 'eth'
  | 'app'
  | 'Device_1'
  | 'Device_5'
  | 'Device_6'
  | 'background'
  | 'info'
  | 'cover'
  | 'disc'
  | 'screen'
  | 'logo'
  | 'case'
  | 'apps_case'
  | 'load0'
  | 'load1'
  | 'load2'
  | 'load3'
  | 'load4'
  | 'load5'
  | 'load6'
  | 'load7'
  | 'ELF'
  | 'HDL'
  | 'ISO'
  | 'ZSO'
  | 'UL'
  | 'APP'
  | 'APPS'
  | 'CD'
  | 'DVD'
  | 'Rating_0'
  | 'Rating_1'
  | 'Rating_2'
  | 'Rating_3'
  | 'Rating_4'
  | 'Rating_5';

export interface ImageProps extends CommonProps {
  /** Artwork or built-in source (default: 'THEME') */
  source?: ImageSource;
  /** Built-in texture embedded inside OPNPS2LD.ELF (never copied to dist/) */
  builtin?: BuiltinTexture;
  /** Local PNG file path relative to the theme folder (e.g. 'assets/hero.png') */
  image?: string;
  /** Image fitting mode inside its container (default: 'contain') */
  resizeMode?: ResizeMode;
}

export type FlatListScrollMode = 'anchored' | 'edge';

export interface FlatListProps extends CommonProps, FocusProps {
  horizontal?: boolean;
  numColumns?: number;
  windowSize?: number;
  dataSource?: DataSource;
  action?: NodeAction;
  /** Optional target node ID to focus after executing action (omit to keep focus on the list) */
  focusTarget?: string;
  /** Scroll mode for Horizontal & Vertical FlatLists: 'anchored' (carousel slides around anchor) or 'edge' (focus moves inside window, scrolls at edges). Grid always uses 'edge'. */
  scrollMode?: FlatListScrollMode;
}

export interface PressableProps extends CommonProps, FocusProps {
  action?: NodeAction;
  dataSource?: DataSource;
  /** Optional target node ID to focus after executing action (or for action='FOCUS_NODE'; omit to keep focus on this button) */
  focusTarget?: string;
  /** Skip this item in D-pad navigation when in the disabled state */
  skipDisabled?: boolean;
  /** Skip this item in D-pad navigation when in the unrecognized state */
  skipUnrecognized?: boolean;
}

export type ComponentKind =
  | 'View'
  | 'Text'
  | 'Image'
  | 'FlatList'
  | 'Pressable'
  | 'Fragment';

export interface OplElement {
  $$opl: true;
  type: ComponentKind;
  props: Record<string, unknown>;
  children: OplChild[];
}

export interface DialogThemeConfig {
  textColor?: ColorValue;
  uiTextColor?: ColorValue;
  selectedTextColor?: ColorValue;
  borderColor?: ColorValue;
  bgOverlay?: ColorValue;
  /** Local PNG path for Settings/Dialog background (e.g. 'assets/dialog_bg.png') */
  bgImage?: string;
  /** Built-in OPL texture for Settings/Dialog background */
  bgBuiltin?: BuiltinTexture;
  fontSlot?: number;
}

export interface FontSlotConfig {
  /** Font file path relative to the theme folder (e.g. 'assets/Inter.ttf') */
  file: string;
  /** Rasterized bitmap font size in pixels (default 17) */
  size?: number;
}

export type ShortcutButton =
  | 'CROSS'
  | 'CIRCLE'
  | 'SQUARE'
  | 'TRIANGLE'
  | 'START'
  | 'SELECT'
  | 'L1'
  | 'R1'
  | 'L2'
  | 'R2';

export type ShortcutsConfig = Partial<Record<ShortcutButton, NodeAction>>;

export interface ScreenShortcutsConfig {
  main?: ShortcutsConfig;
  info?: ShortcutsConfig;
  appsMain?: ShortcutsConfig;
  appsInfo?: ShortcutsConfig;
}

export interface ThemeConfig {
  name?: string;
  navMode?: 'vertical' | 'horizontal' | 'grid';
  gridColumns?: number;
  animDurationMs?: number;
  /** Bitmap font slots 0..15 written to conf_theme.cfg (slot 0 = default_font, 1..15 = font1..font15) */
  fonts?: FontSlotConfig[];
  dialog?: DialogThemeConfig;
  /** Optional global controller button shortcuts (all disabled/NONE by default unless explicitly declared) */
  shortcuts?: ShortcutsConfig;
  /** Optional per-screen shortcut overrides (use 'NONE' to disable a global shortcut on a specific screen) */
  screenShortcuts?: ScreenShortcutsConfig;
}

export type ScreenComponent = () => OplElement;

export interface ThemeDefinition {
  config?: ThemeConfig;
  screens: {
    main?: ScreenComponent | OplElement;
    info?: ScreenComponent | OplElement;
    appsMain?: ScreenComponent | OplElement;
    appsInfo?: ScreenComponent | OplElement;
  };
}
