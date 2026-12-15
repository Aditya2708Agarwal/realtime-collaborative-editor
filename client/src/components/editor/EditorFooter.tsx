import { Editor } from '@tiptap/react';
import { PresenceIndicator } from '../presence/PresenceIndicator';

interface EditorFooterProps {
  editor: Editor | null;
  connected: boolean;
}

export function EditorFooter({ editor, connected }: EditorFooterProps) {
  const text = editor?.getText() || '';
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  return (
    <footer className="flex items-center justify-between px-4 py-2 border-t border-slate-200 bg-white text-xs text-slate-400">
      <div className="flex items-center gap-4">
        <span>{wordCount} words</span>
        <span>{charCount} characters</span>
      </div>
      <PresenceIndicator connected={connected} />
    </footer>
  );
}
