import { jsx } from './jsx-runtime.js';
import type {
  FlatListProps,
  ImageProps,
  OplElement,
  OplStyle,
  PressableProps,
  TextProps,
  ThemeDefinition,
  ViewProps,
} from './types.js';

export * from './types.js';
export { Fragment } from './jsx-runtime.js';

export function View(props: ViewProps): OplElement {
  return jsx('View', props as Record<string, unknown>);
}

export function Text(props: TextProps): OplElement {
  return jsx('Text', props as Record<string, unknown>);
}

export function Image(props: ImageProps): OplElement {
  return jsx('Image', props as Record<string, unknown>);
}

export function FlatList(props: FlatListProps): OplElement {
  return jsx('FlatList', props as Record<string, unknown>);
}

export function Pressable(props: PressableProps): OplElement {
  return jsx('Pressable', props as Record<string, unknown>);
}

export const StyleSheet = {
  create<T extends Record<string, OplStyle>>(styles: T): T {
    return styles;
  },
};

export function defineTheme(def: ThemeDefinition): ThemeDefinition {
  return def;
}
