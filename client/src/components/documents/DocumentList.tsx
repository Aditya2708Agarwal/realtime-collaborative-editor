import { useNavigate } from 'react-router-dom';
import { DocumentCard } from './DocumentCard';
import { FilePlus } from 'lucide-react';

interface Document {
  id: string;
  title: string;
  updatedAt: string;
  users: { userId: string; role: string; user: { name: string; color: string } }[];
}

interface DocumentListProps {
  documents: Document[];
  onDelete: (id: string) => void;
  onCreateClick: () => void;
}

export function DocumentList({ documents, onDelete, onCreateClick }: DocumentListProps) {
  const navigate = useNavigate();

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
          <FilePlus className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-1">No documents yet</h3>
        <p className="text-sm text-slate-500 mb-4">Create your first document to get started</p>
        <button
          onClick={onCreateClick}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create Document
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {documents.map((doc) => (
        <DocumentCard
          key={doc.id}
          id={doc.id}
          title={doc.title}
          updatedAt={doc.updatedAt}
          users={doc.users}
          onClick={() => navigate(`/documents/${doc.id}`)}
          onDelete={() => onDelete(doc.id)}
        />
      ))}
    </div>
  );
}
