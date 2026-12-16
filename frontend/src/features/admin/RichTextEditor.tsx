import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  RemoveFormatting,
  Underline,
} from 'lucide-react';
import { useEffect, useRef } from 'react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value;
    }
  }, [value]);

  const exec = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleLink = () => {
    const url = window.prompt('Enter link URL (e.g. https://... or mailto:...):');
    if (url && url.trim()) {
      exec('createLink', url.trim());
    }
  };

  const toolbarBtnStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.25rem',
    padding: '0.35rem 0.55rem',
    borderRadius: '6px',
    border: '1px solid var(--border-color)',
    background: 'var(--bg-surface)',
    color: 'var(--text-primary)',
    fontSize: '0.78rem',
    fontWeight: 600,
    cursor: 'pointer',
  } as const;

  return (
    <div
      style={{
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
        background: 'var(--bg-surface)',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.35rem',
          padding: '0.55rem',
          borderBottom: '1px solid var(--border-color)',
          background: 'var(--bg-surface-hover)',
        }}
      >
        <button
          type="button"
          style={toolbarBtnStyle}
          title="Heading 2"
          onClick={() => exec('formatBlock', 'h2')}
        >
          <Heading2 size={14} /> H2
        </button>
        <button
          type="button"
          style={toolbarBtnStyle}
          title="Heading 3"
          onClick={() => exec('formatBlock', 'h3')}
        >
          <Heading3 size={14} /> H3
        </button>
        <button
          type="button"
          style={toolbarBtnStyle}
          title="Paragraph"
          onClick={() => exec('formatBlock', 'p')}
        >
          <Pilcrow size={14} /> P
        </button>
        <button
          type="button"
          style={toolbarBtnStyle}
          title="Bold"
          onClick={() => exec('bold')}
        >
          <Bold size={14} />
        </button>
        <button
          type="button"
          style={toolbarBtnStyle}
          title="Italic"
          onClick={() => exec('italic')}
        >
          <Italic size={14} />
        </button>
        <button
          type="button"
          style={toolbarBtnStyle}
          title="Underline"
          onClick={() => exec('underline')}
        >
          <Underline size={14} />
        </button>
        <button
          type="button"
          style={toolbarBtnStyle}
          title="Bullet List"
          onClick={() => exec('insertUnorderedList')}
        >
          <List size={14} />
        </button>
        <button
          type="button"
          style={toolbarBtnStyle}
          title="Numbered List"
          onClick={() => exec('insertOrderedList')}
        >
          <ListOrdered size={14} />
        </button>
        <button
          type="button"
          style={toolbarBtnStyle}
          title="Insert Link"
          onClick={handleLink}
        >
          <Link2 size={14} /> Link
        </button>
        <button
          type="button"
          style={toolbarBtnStyle}
          title="Clear Formatting"
          onClick={() => exec('removeFormat')}
        >
          <RemoveFormatting size={14} />
        </button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        style={{
          minHeight: '260px',
          maxHeight: '420px',
          overflowY: 'auto',
          padding: '0.9rem 1rem',
          color: 'var(--text-primary)',
          lineHeight: 1.65,
          fontSize: '0.92rem',
          outline: 'none',
        }}
      />
    </div>
  );
}
