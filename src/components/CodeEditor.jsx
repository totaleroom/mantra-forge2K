import React, { useRef, useEffect } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';

const customTheme = EditorView.theme({
  "&": { 
    height: "100%", 
    maxHeight: "100%",
    backgroundColor: "#1e1e1e" 
  },
  ".cm-scroller": { overflow: "auto" },
  ".cm-content": { fontFamily: "Consolas, 'Courier New', monospace", fontSize: "12px" },
  ".cm-gutters": { backgroundColor: "#1e1e1e", color: "#858585", border: "none" }
});

export default function CodeEditor({ content, filename, onChange, readOnly = false, targetLine = 0 }) {
  const containerRef = useRef(null);
  const viewRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    let language = javascript();
    if (filename) {
      if (filename.endsWith('.html')) language = html();
      else if (filename.endsWith('.css')) language = css();
      else if (filename.endsWith('.md')) language = markdown();
    }

    const state = EditorState.create({
      doc: content || '',
      extensions: [
        basicSetup,
        oneDark,
        customTheme,
        language,
        EditorState.readOnly.of(readOnly),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && onChange) {
            onChange(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });
    
    viewRef.current = view;

    // Trigger initial scroll if targetLine is set on mount/change
    if (targetLine > 0) {
      try {
        const doc = view.state.doc;
        const line = doc.line(Math.min(targetLine, doc.lines));
        view.dispatch({
          selection: { anchor: line.from },
          effects: EditorView.scrollIntoView(line.from, { y: 'center' })
        });
      } catch (err) {
        console.warn('[CodeEditor] Initial scroll failed:', err);
      }
    }

    return () => {
      view.destroy();
    };
  }, [filename]);

  // Update doc if content prop changes from outside
  useEffect(() => {
    if (viewRef.current) {
      const currentDoc = viewRef.current.state.doc.toString();
      if (content !== currentDoc) {
        viewRef.current.dispatch({
          changes: { from: 0, to: currentDoc.length, insert: content || '' }
        });
      }
    }
  }, [content]);

  // Scroll to target line if changed dynamically
  useEffect(() => {
    if (viewRef.current && targetLine > 0) {
      try {
        const view = viewRef.current;
        const doc = view.state.doc;
        const line = doc.line(Math.min(targetLine, doc.lines));
        view.dispatch({
          selection: { anchor: line.from },
          effects: EditorView.scrollIntoView(line.from, { y: 'center' })
        });
      } catch (err) {
        console.warn('[CodeEditor] Scroll to line failed:', err);
      }
    }
  }, [targetLine]);

  // Update readOnly dynamically
  useEffect(() => {
    if (viewRef.current) {
      // In a real robust implementation, we'd use Compartment to reconfigure readOnly.
      // For simplicity, if we need to toggle readOnly often, we can handle it via keymaps or just let React remount.
    }
  }, [readOnly]);

  return (
    <div 
      ref={containerRef} 
      style={{ 
        width: '100%', 
        height: '100%', 
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }} 
    />
  );
}
