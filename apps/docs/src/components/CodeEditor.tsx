import React, { useMemo, useRef } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  minRows?: number;
  maxRows?: number;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const TOKEN_RE =
  /(\/\/[^\n]*)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|(\b(?:const|let|var|export|default|function|return|import|from|true|false|null|undefined)\b)|(\b(?:View|Text|Image|FlatList|Pressable|StyleSheet|Fragment)\b)|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_][a-zA-Z0-9_]*(?=\s*[:=]))/g;

function highlightTsx(code: string): string {
  let out = '';
  let last = 0;
  let m: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code)) !== null) {
    if (m.index > last) {
      out += escapeHtml(code.slice(last, m.index));
    }
    const [full, cmt, str, kw, comp, num, prop] = m;
    const esc = escapeHtml(full);
    if (cmt) out += `<span class="tok-cmt">${esc}</span>`;
    else if (str) out += `<span class="tok-str">${esc}</span>`;
    else if (kw) out += `<span class="tok-kw">${esc}</span>`;
    else if (comp) out += `<span class="tok-tag">${esc}</span>`;
    else if (num) out += `<span class="tok-num">${esc}</span>`;
    else if (prop) out += `<span class="tok-prop">${esc}</span>`;
    else out += esc;
    last = m.index + full.length;
  }
  if (last < code.length) {
    out += escapeHtml(code.slice(last));
  }
  return out + '\n';
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  minRows = 8,
  maxRows = 26,
}) => {
  const preRef = useRef<HTMLPreElement | null>(null);
  const highlighted = useMemo(() => highlightTsx(value), [value]);
  const lineCount = value.split('\n').length;
  const rows = Math.min(maxRows, Math.max(minRows, lineCount + 1));

  const syncScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (!preRef.current) return;
    preRef.current.scrollTop = e.currentTarget.scrollTop;
    preRef.current.scrollLeft = e.currentTarget.scrollLeft;
  };

  return (
    <div className="syntax-editor" style={{ height: `${rows * 19 + 24}px` }}>
      <pre
        ref={preRef}
        className="syntax-highlight"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: highlighted }}
      />
      <textarea
        className="syntax-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={syncScroll}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
      />
    </div>
  );
};
