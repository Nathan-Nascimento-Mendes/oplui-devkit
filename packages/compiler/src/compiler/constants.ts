/**
 * Binary constants matching Open-PS2-Loader include/oplui.h (v5)
 */

export const OPLUI_MAGIC = 0x4e52504f; // "OPRN" little-endian
export const OPLUI_VERSION = 5;

export const MAX_NODES = 1024;
export const MAX_STYLES = 1024;
export const MAX_IMAGES = 128;
export const MAX_STRING_TABLE_BYTES = 262144;

export const RN_FOCUS_AUTO = -1;
export const RN_FOCUS_LOCK = -2;

export const COMPONENT_TYPE = {
  View: 0,
  Text: 1,
  Image: 2,
  FlatList: 3,
  Pressable: 4,
} as const;

export const UNIT = {
  AUTO: 0,
  PX: 1,
  PERCENT: 2,
} as const;

export const FLEX_DIRECTION = {
  column: 0,
  row: 1,
} as const;

export const ALIGN = {
  'flex-start': 0,
  center: 1,
  'flex-end': 2,
  stretch: 3,
} as const;

export const POSITION = {
  relative: 0,
  absolute: 1,
  'absolute-tl': 1,
  'absolute-tr': 2,
  'absolute-bl': 3,
  'absolute-br': 4,
} as const;

export const OVERFLOW = {
  visible: 0,
  hidden: 1,
} as const;

export const RESIZE_MODE = {
  contain: 0,
  cover: 1,
  stretch: 2,
  center: 3,
} as const;

export const DISPLAY = {
  flex: 0,
  none: 1,
} as const;

export const TEXT_ALIGN = {
  left: 0,
  center: 1,
  right: 2,
} as const;

export const NAV_MODE = {
  vertical: 0,
  horizontal: 1,
  grid: 2,
} as const;

export const TEXT_SOURCE = {
  STATIC: 0,
  GAME_TITLE: 1,
  GAME_ID: 2,
  GAME_ATTR: 3,
  SELECTED_TITLE: 4,
  SELECTED_ID: 5,
  DEVICE_NAME: 6,
  DEVICE_COUNT: 7,
  CLOCK: 8,
} as const;

export const IMAGE_SOURCE = {
  THEME: 0,
  COVER: 1,
  BG: 2,
  DISC: 3,
  LOGO: 4,
  SCR: 5,
  SCR2: 6,
  DEVICE_ICON: 7,
  LOADING_ICON: 8,
} as const;

export const NODE_ACTION = {
  NONE: 0,
  RUN_GAME: 1,
  OPEN_INFO: 2,
  OPEN_OPTIONS: 3,
  OPEN_MENU: 4,
  REFRESH: 5,
  DEVICE_PREV: 6,
  DEVICE_NEXT: 7,
  DEVICE_TABS: 8,
  SELECT_DEVICE: 9,
  FOCUS_NODE: 10,
  BACK: 11,
} as const;

export const DATA_SOURCE = {
  CURRENT_MENU: 0,
  BDM: 1,
  ETH: 2,
  HDD: 3,
  APPS: 4,
  DEVICES: 5,
} as const;

export const FOCUS_FLAG = {
  FOCUSABLE: 1 << 0,
  INITIAL_FOCUS: 1 << 1,
  HORIZONTAL_MENU: 1 << 2,
  AUTO_SELECT: 1 << 3,
  HIDE_DISABLED: 1 << 4,
  HIDE_UNRECOGNIZED: 1 << 5,
  FOCUS_RESTORE: 1 << 6,
  SCROLL_ALT: 1 << 7,
} as const;

export const DEVICE_FILTER = {
  ENABLED: 1 << 0,
  DISABLED: 1 << 1,
  RECOGNIZED: 1 << 2,
  UNRECOGNIZED: 1 << 3,
} as const;
