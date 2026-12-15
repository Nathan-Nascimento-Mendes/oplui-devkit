import React, { useMemo, useRef, useState } from 'react';
import { compileOplSnippet } from '../engine/oplRuntime';
import { OplPreviewCanvas } from '../engine/OplPreviewCanvas';
import type { LocaleMessages } from '../i18n';
import { CodeEditor } from './CodeEditor';

export interface LiveExampleProps {
  title: string;
  description?: string;
  initialCode: string;
  height?: number;
  interactive?: boolean;
  defaultShowCode?: boolean;
  t: LocaleMessages;
}

export const LiveExample: React.FC<LiveExampleProps> = ({
  title,
  description,
  initialCode,
  height = 240,
  interactive = false,
  defaultShowCode = false,
  t,
}) => {
  const [code, setCode] = useState(initialCode.trim());
  const [showCode, setShowCode] = useState(defaultShowCode);
  const [aspect, setAspect] = useState<'4:3' | '16:9'>('16:9');
  const [copied, setCopied] = useState(false);
  const actionRef = useRef<((cmd: string) => void) | null>(null);

  const isDirty = code !== initialCode.trim();
  const compiled = useMemo(() => compileOplSnippet(code), [code]);

  const send = (cmd: string) => actionRef.current?.(cmd);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="example-card">
      <div className="example-header">
        <div>
          <h4 className="example-title">{title}</h4>
          {description && <p className="example-desc">{description}</p>}
        </div>
        <div className="example-actions">
          <div className="pill-group">
            <button
              className={aspect === '4:3' ? 'active' : ''}
              onClick={() => setAspect('4:3')}
              title="640×480"
            >
              4:3
            </button>
            <button
              className={aspect === '16:9' ? 'active' : ''}
              onClick={() => setAspect('16:9')}
              title="854×480"
            >
              16:9
            </button>
          </div>
          <button className="btn-secondary" onClick={() => setShowCode((s) => !s)}>
            {showCode ? t.ui.hideCode : t.ui.showCode}
          </button>
          {isDirty && (
            <button className="btn-reset" onClick={() => setCode(initialCode.trim())}>
              {t.ui.reset}
            </button>
          )}
        </div>
      </div>

      <div className="example-stage">
        <OplPreviewCanvas
          root={compiled.root}
          error={compiled.error}
          aspect={aspect}
          height={height}
          interactive={interactive}
          onActionRef={actionRef}
        />

        {interactive && (
          <div className="ps2-pad-bar">
            <span className="pad-hint">{t.ui.padHint}</span>
            <div className="pad-buttons">
              <button onClick={() => send('left')}>◀</button>
              <button onClick={() => send('up')}>▲</button>
              <button onClick={() => send('down')}>▼</button>
              <button onClick={() => send('right')}>▶</button>
              <button className="ps2-cross" onClick={() => send('confirm')}>× (Num2)</button>
              <button className="ps2-circle" onClick={() => send('back')}>○ (Num6)</button>
              <button className="ps2-square" onClick={() => send('info')}>□ (Num4)</button>
              <button className="ps2-triangle" onClick={() => send('options')}>△ (Num8)</button>
            </div>
          </div>
        )}
      </div>

        {showCode && (
        <div className="code-editor-wrap">
          <div className="code-editor-bar">
            <span>TSX ({t.ui.liveEditable})</span>
            <div className="code-editor-bar-actions">
              <button className="btn-copy-sm" onClick={handleCopy}>
                {copied ? t.ui.copied : t.ui.copyCode}
              </button>
              {isDirty && (
                <button className="btn-reset-sm" onClick={() => setCode(initialCode.trim())}>
                  {t.ui.resetCode}
                </button>
              )}
            </div>
          </div>
          <CodeEditor value={code} onChange={setCode} minRows={8} maxRows={26} />
        </div>
      )}
      <div className="example-sim-note">{t.ui.previewDisclaimerShort}</div>
    </div>
  );
};
