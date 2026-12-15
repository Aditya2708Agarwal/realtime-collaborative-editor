import { useState } from 'react';
import { Editor } from '@tiptap/react';
import {
  Sparkles,
  FileText,
  Wand2,
  PenLine,
  SpellCheck,
  Palette,
  Languages,
  X,
  Check,
  Copy,
  Replace,
  Loader2,
} from 'lucide-react';
import { useAI } from '../../hooks/useAI';

interface AIPanelProps {
  editor: Editor | null;
  open: boolean;
  onClose: () => void;
}

const TONE_OPTIONS = ['Professional', 'Casual', 'Friendly', 'Academic', 'Concise'];
const LANGUAGE_OPTIONS = ['Spanish', 'French', 'German', 'Hindi', 'Japanese', 'Chinese', 'Tamil'];

type AiAction = 'summarize' | 'improve' | 'continue' | 'fix-grammar' | 'change-tone' | 'translate';

interface ActionButton {
  action: AiAction;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const ACTIONS: ActionButton[] = [
  { action: 'summarize', label: 'Summarize', icon: <FileText className="w-4 h-4" />, description: 'Get a concise summary' },
  { action: 'improve', label: 'Improve Writing', icon: <Wand2 className="w-4 h-4" />, description: 'Enhance clarity & flow' },
  { action: 'continue', label: 'Continue Writing', icon: <PenLine className="w-4 h-4" />, description: 'AI writes the next part' },
  { action: 'fix-grammar', label: 'Fix Grammar', icon: <SpellCheck className="w-4 h-4" />, description: 'Fix spelling & grammar' },
  { action: 'change-tone', label: 'Change Tone', icon: <Palette className="w-4 h-4" />, description: 'Rewrite in a different tone' },
  { action: 'translate', label: 'Translate', icon: <Languages className="w-4 h-4" />, description: 'Translate to another language' },
];

export function AIPanel({ editor, open, onClose }: AIPanelProps) {
  const { result, loading, error, runAI, clearResult } = useAI();
  const [selectedTone, setSelectedTone] = useState('Professional');
  const [selectedLanguage, setSelectedLanguage] = useState('Spanish');
  const [lastAction, setLastAction] = useState<AiAction | null>(null);

  if (!open) return null;

  const getSelectedText = (): string => {
    if (!editor) return '';
    const { from, to } = editor.state.selection;
    if (from === to) return editor.getText();
    return editor.state.doc.textBetween(from, to, ' ');
  };

  const handleAction = async (action: AiAction) => {
    const text = getSelectedText();
    if (!text.trim()) return;
    setLastAction(action);
    await runAI(action, text, { tone: selectedTone, language: selectedLanguage });
  };

  const handleInsert = () => {
    if (!editor || !result) return;
    const { from, to } = editor.state.selection;
    if (from === to) {
      // No selection — append at end
      editor.chain().focus().insertContentAt(editor.state.doc.content.size - 1, result).run();
    } else {
      // Replace selection
      editor.chain().focus().insertContentAt({ from, to }, result).run();
    }
    clearResult();
  };

  const handleReplace = () => {
    if (!editor || !result) return;
    const { from, to } = editor.state.selection;
    if (from !== to) {
      editor.chain().focus().insertContentAt({ from, to }, result).run();
    } else {
      editor.commands.setContent(result);
    }
    clearResult();
  };

  const handleCopy = () => {
    if (result) navigator.clipboard.writeText(result);
  };

  const hasSelection = editor ? editor.state.selection.from !== editor.state.selection.to : false;

  return (
    <div className="w-80 border-l border-slate-200 bg-white flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-600" />
          <span className="text-sm font-semibold text-slate-800">AI Assistant</span>
        </div>
        <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Context indicator */}
      <div className="px-4 py-2 bg-slate-50 border-b border-slate-100">
        <p className="text-xs text-slate-500">
          {hasSelection ? (
            <span className="text-violet-600 font-medium">Using selected text</span>
          ) : (
            <span>Using entire document</span>
          )}
        </p>
      </div>

      {/* Actions */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {ACTIONS.map(({ action, label, icon, description }) => (
          <div key={action}>
            <button
              onClick={() => handleAction(action)}
              disabled={loading}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left
                hover:bg-violet-50 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="p-1.5 rounded-md bg-violet-100 text-violet-600 group-hover:bg-violet-200">
                {icon}
              </div>
              <div>
                <div className="text-sm font-medium text-slate-700">{label}</div>
                <div className="text-xs text-slate-400">{description}</div>
              </div>
            </button>

            {/* Tone selector for change-tone action */}
            {action === 'change-tone' && (
              <div className="flex flex-wrap gap-1.5 px-3 pb-1 pt-1">
                {TONE_OPTIONS.map((tone) => (
                  <button
                    key={tone}
                    onClick={() => setSelectedTone(tone)}
                    className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                      selectedTone === tone
                        ? 'bg-violet-100 border-violet-300 text-violet-700'
                        : 'border-slate-200 text-slate-500 hover:border-violet-200'
                    }`}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            )}

            {/* Language selector for translate action */}
            {action === 'translate' && (
              <div className="flex flex-wrap gap-1.5 px-3 pb-1 pt-1">
                {LANGUAGE_OPTIONS.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLanguage(lang)}
                    className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                      selectedLanguage === lang
                        ? 'bg-violet-100 border-violet-300 text-violet-700'
                        : 'border-slate-200 text-slate-500 hover:border-violet-200'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Loading state */}
        {loading && (
          <div className="flex items-center gap-2 px-3 py-4 text-sm text-violet-600">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>AI is thinking...</span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mx-1 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs text-red-600">{error}</p>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="mx-1 p-3 bg-violet-50 border border-violet-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-violet-700">
                {lastAction === 'summarize' ? 'Summary' : 'AI Result'}
              </span>
              <button onClick={clearResult} className="text-slate-400 hover:text-slate-600">
                <X className="w-3 h-3" />
              </button>
            </div>
            <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{result}</p>
            <div className="flex gap-2 pt-1">
              {lastAction !== 'summarize' && (
                <>
                  <button
                    onClick={handleInsert}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-violet-600 text-white rounded-md hover:bg-violet-700 transition-colors"
                  >
                    <Check className="w-3 h-3" />
                    Insert
                  </button>
                  <button
                    onClick={handleReplace}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-white border border-violet-300 text-violet-700 rounded-md hover:bg-violet-50 transition-colors"
                  >
                    <Replace className="w-3 h-3" />
                    Replace
                  </button>
                </>
              )}
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-md hover:bg-slate-50 transition-colors"
              >
                <Copy className="w-3 h-3" />
                Copy
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-slate-100 bg-slate-50">
        <p className="text-[10px] text-slate-400 text-center">Powered by OpenAI GPT-4o-mini</p>
      </div>
    </div>
  );
}
