import { useEffect } from 'react';
import { X, Clock, RotateCcw } from 'lucide-react';
import { useRevisions } from '../../hooks/useRevisions';
import { getInitials } from '../../lib/colors';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface RevisionPanelProps {
  documentId: string;
  open: boolean;
  onClose: () => void;
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function RevisionPanel({ documentId, open, onClose }: RevisionPanelProps) {
  const { revisions, loading, fetchRevisions, restoreRevision } = useRevisions(documentId);

  useEffect(() => {
    if (open) fetchRevisions();
  }, [open, fetchRevisions]);

  if (!open) return null;

  const handleRestore = async (revisionId: string) => {
    if (window.confirm('Restore this version? This will replace the current document content.')) {
      await restoreRevision(revisionId);
      window.location.reload();
    }
  };

  return (
    <div className="w-80 border-l border-slate-200 bg-white flex flex-col h-full shrink-0">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-500" />
          <h3 className="text-sm font-semibold text-slate-800">Version History</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-10">
            <LoadingSpinner />
          </div>
        ) : revisions.length === 0 ? (
          <div className="text-center py-10 px-4">
            <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-500">No revision history yet</p>
            <p className="text-xs text-slate-400 mt-1">
              Edits will be tracked automatically
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {revisions.map((rev) => (
              <div
                key={rev.id}
                className="px-4 py-3 hover:bg-slate-50 transition-colors group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {rev.user ? (
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold text-white"
                        style={{ backgroundColor: rev.user.color }}
                      >
                        {getInitials(rev.user.name)}
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] text-slate-500">
                        S
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-medium text-slate-700">
                        {rev.user?.name || 'Auto-save'}
                      </p>
                      <p className="text-[11px] text-slate-400">{formatTime(rev.createdAt)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRestore(rev.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-blue-600 rounded transition-all"
                    title="Restore this version"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
