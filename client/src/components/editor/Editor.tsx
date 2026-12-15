import { useState } from 'react';
import { Extension } from '@tiptap/core';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import UnderlineExtension from '@tiptap/extension-underline';
import { ySyncPlugin, yCursorPlugin, yUndoPlugin } from 'y-prosemirror';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { Sparkles } from 'lucide-react';
import { Toolbar } from './Toolbar';
import { EditorFooter } from './EditorFooter';
import { AIPanel } from './AIPanel';
import { useCollaboration } from '../../hooks/useCollaboration';
import { usePresence } from '../../hooks/usePresence';
import { AvatarStack } from '../presence/AvatarStack';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface User {
  id: string;
  name: string;
  color: string;
}

interface CollabEditorProps {
  documentId: string;
  user: User;
}

/**
 * Single extension that registers all y-prosemirror plugins directly.
 * This avoids the mismatch between TipTap v3's Collaboration extension
 * and y-prosemirror's yCursorPlugin expecting a specific ySyncPlugin key.
 */
const YjsCollaboration = Extension.create<{
  ydoc: Y.Doc;
  provider: WebsocketProvider;
  user: { name: string; color: string };
}>({
  name: 'yjsCollaboration',

  addProseMirrorPlugins() {
    const fragment = this.options.ydoc.getXmlFragment('default');
    return [
      ySyncPlugin(fragment),
      yCursorPlugin(this.options.provider.awareness),
      yUndoPlugin(),
    ];
  },
});

function EditorInner({
  ydoc,
  provider,
  connected,
  user,
}: {
  ydoc: Y.Doc;
  provider: WebsocketProvider;
  connected: boolean;
  user: User;
}) {
  const presenceUsers = usePresence(provider);
  const [showAI, setShowAI] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UnderlineExtension,
      YjsCollaboration.configure({
        ydoc,
        provider,
        user: { name: user.name, color: user.color },
      }),
    ],
    editorProps: {
      attributes: {
        class: 'prose prose-slate max-w-none focus:outline-none min-h-[500px] px-8 py-6',
      },
    },
  });

  return (
    <div className="flex-1 flex bg-white">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
          <Toolbar editor={editor} />
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAI(!showAI)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                showAI
                  ? 'bg-violet-100 text-violet-700'
                  : 'bg-violet-50 text-violet-600 hover:bg-violet-100'
              }`}
              title="AI Assistant"
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI
            </button>
            <AvatarStack users={presenceUsers} currentUser={user} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <EditorContent editor={editor} />
          </div>
        </div>
        <EditorFooter editor={editor} connected={connected} />
      </div>
      <AIPanel editor={editor} open={showAI} onClose={() => setShowAI(false)} />
    </div>
  );
}

export function CollabEditor({ documentId, user }: CollabEditorProps) {
  const { ydoc, provider, connected } = useCollaboration(documentId, user);

  if (!ydoc || !provider) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="text-sm text-slate-500 mt-3">Connecting to document...</p>
        </div>
      </div>
    );
  }

  return <EditorInner ydoc={ydoc} provider={provider} connected={connected} user={user} />;
}
