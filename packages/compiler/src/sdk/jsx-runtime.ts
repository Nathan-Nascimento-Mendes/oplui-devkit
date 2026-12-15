import type {
  ComponentKind,
  FlatListProps,
  ImageProps,
  OplChild,
  OplElement,
  PressableProps,
  TextProps,
  ViewProps,
} from './types.js';

export type FunctionComponent<P = Record<string, unknown>> = (props: P) => OplElement | null;

export function Fragment(props: { children?: OplChild }): OplElement {
  return {
    $$opl: true,
    type: 'Fragment',
    props: {},
    children: props.children !== undefined ? [props.children] : [],
  };
}

export function jsx(
  type: ComponentKind | FunctionComponent,
  props: Record<string, unknown> | null,
): OplElement {
  const safeProps = props ?? {};
  if (typeof type === 'function') {
    const rendered = type(safeProps);
    if (!rendered) {
      return { $$opl: true, type: 'Fragment', props: {}, children: [] };
    }
    return rendered;
  }

  const { children, ...rest } = safeProps;
  const childList: OplChild[] =
    children === undefined ? [] : Array.isArray(children) ? children : [children as OplChild];

  return {
    $$opl: true,
    type,
    props: rest,
    children: childList,
  };
}

export const jsxs = jsx;
export const jsxDEV = jsx;

export namespace JSX {
  export type Element = OplElement;
  export interface ElementChildrenAttribute {
    children: {};
  }
  export interface IntrinsicElements {
    // OPL-UI uses imported components (<View>, <Text>, etc.) rather than HTML tags.
  }
}

export type { ViewProps, TextProps, ImageProps, FlatListProps, PressableProps };
