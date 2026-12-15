import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, History } from 'lucide-react';
import { CollabEditor } from '../components/editor/Editor';
import { RevisionPanel } from '../components/editor/RevisionPanel';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import api from '../lib/api';

interface User {
  id: string;
  name: string;
  color: string;
}

interface EditorPageProps {
  user: User;
}

export function EditorPage({ user }: EditorPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [docTitle, setDocTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (!id) return;
    api
      .get(`/documents/${id}`)
      .then((res) => {
        setDocTitle(res.data.title);
        return api.post(`/documents/${id}/join`);
      })
      .catch(() => setError('Document not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !id) {
    return (
      <div className="flex-1 flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-slate-500 mb-4">{error || 'Invalid document'}</p>
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleTitleChange = async (newTitle: string) => {
    setDocTitle(newTitle);
    try {
      await api.patch(`/documents/${id}`, { title: newTitle });
    } catch {
      // silently fail on title save
    }
  };

  return (
    <div className="flex h-screen">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center gap-3 px-4 py-2 border-b border-slate-200 bg-white">
          <button
            onClick={() => navigate('/')}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <input
            value={docTitle}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="text-sm font-semibold text-slate-800 bg-transparent border-none outline-none flex-1
              hover:bg-slate-50 focus:bg-slate-50 px-2 py-1 rounded-md transition-colors"
            placeholder="Untitled Document"
          />
          <button
            onClick={() => setShowHistory(!showHistory)}
            className={`p-1.5 rounded-md transition-colors ${
              showHistory
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
            title="Version History"
          >
            <History className="w-4 h-4" />
          </button>
        </div>
        <CollabEditor documentId={id} user={user} />
      </div>
      <RevisionPanel documentId={id} open={showHistory} onClose={() => setShowHistory(false)} />
    </div>
  );
}
