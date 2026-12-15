import { transform } from 'sucrase';

export type OplNodeKind = 'View' | 'Text' | 'Image' | 'FlatList' | 'Pressable' | 'Fragment';

export interface OplVirtualNode {
  $$opl: true;
  type: OplNodeKind;
  props: Record<string, any>;
  children: any[];
}

function createOplElement(
  type: OplNodeKind | ((props: any) => OplVirtualNode | null),
  props: Record<string, any> | null,
  ...children: any[]
): OplVirtualNode {
  const safeProps = props ?? {};
  const flatChildren = children.length === 1 && Array.isArray(children[0]) ? children[0] : children;
  if (typeof type === 'function') {
    const res = type({ ...safeProps, children: flatChildren.length === 1 ? flatChildren[0] : flatChildren });
    return res ?? { $$opl: true, type: 'Fragment', props: {}, children: [] };
  }
  return {
    $$opl: true,
    type,
    props: safeProps,
    children: flatChildren,
  };
}

const View = (props: any) => createOplElement('View', props, ...(Array.isArray(props.children) ? props.children : props.children !== undefined ? [props.children] : []));
const Text = (props: any) => createOplElement('Text', props, ...(Array.isArray(props.children) ? props.children : props.children !== undefined ? [props.children] : []));
const Image = (props: any) => createOplElement('Image', props);
const FlatList = (props: any) => createOplElement('FlatList', props, ...(Array.isArray(props.children) ? props.children : props.children !== undefined ? [props.children] : []));
const Pressable = (props: any) => createOplElement('Pressable', props, ...(Array.isArray(props.children) ? props.children : props.children !== undefined ? [props.children] : []));
const Fragment = (props: any) => createOplElement('Fragment', {}, ...(Array.isArray(props.children) ? props.children : props.children !== undefined ? [props.children] : []));

const StyleSheet = {
  create<T extends Record<string, any>>(styles: T): T {
    return styles;
  },
};

export interface CompileResult {
  root: OplVirtualNode | null;
  error: string | null;
}

/**
 * Compiles an editable OPL-UI TSX snippet directly in the browser using Sucrase
 * and evaluates it against the OPL-UI virtual component primitives.
 */
export function compileOplSnippet(source: string): CompileResult {
  try {
    // Strip import statements (primitives are injected into scope automatically)
    const stripped = source.replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
    // Convert `export default` into a returnable expression/assignment
    let wrapped = stripped;
    if (/export\s+default\s+function\b/.test(wrapped)) {
      wrapped = wrapped.replace(/export\s+default\s+function\s+([A-Za-z0-9_]+)?/, 'const __DEFAULT_EXPORT__ = function $1');
    } else if (/export\s+default\b/.test(wrapped)) {
      wrapped = wrapped.replace(/export\s+default\b/, 'const __DEFAULT_EXPORT__ =');
    } else {
      wrapped = `const __DEFAULT_EXPORT__ = (\n${wrapped}\n);`;
    }

    const { code } = transform(wrapped, {
      transforms: ['typescript', 'jsx'],
      jsxRuntime: 'classic',
      jsxPragma: 'h',
      jsxFragmentPragma: 'Fragment',
    });

    const fn = new Function(
      'h',
      'Fragment',
      'View',
      'Text',
      'Image',
      'FlatList',
      'Pressable',
      'StyleSheet',
      `${code}\nreturn typeof __DEFAULT_EXPORT__ === 'function' ? __DEFAULT_EXPORT__() : __DEFAULT_EXPORT__;`,
    );

    const out = fn(createOplElement, Fragment, View, Text, Image, FlatList, Pressable, StyleSheet);
    if (!out || !out.$$opl) {
      return { root: null, error: 'The example must return an OPL-UI element (e.g. <View>...</View>).' };
    }
    return { root: out as OplVirtualNode, error: null };
  } catch (err) {
    return {
      root: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
