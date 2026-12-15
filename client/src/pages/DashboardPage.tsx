import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Button } from '../components/common/Button';
import { DocumentList } from '../components/documents/DocumentList';
import { CreateDocumentModal } from '../components/documents/CreateDocumentModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useDocuments } from '../hooks/useDocuments';

export function DashboardPage() {
  const { documents, loading, createDocument, deleteDocument } = useDocuments();
  const [showCreate, setShowCreate] = useState(false);

  const handleCreate = async (title: string) => {
    await createDocument(title);
  };

  return (
    <>
      <Header title="Dashboard">
        <Button onClick={() => setShowCreate(true)} size="sm">
          <Plus className="w-4 h-4 mr-1.5" />
          New Document
        </Button>
      </Header>

      <div className="flex-1 p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Your Documents</h1>
          <p className="text-sm text-slate-500 mt-1">
            Create and collaborate on documents in real time
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <DocumentList
            documents={documents}
            onDelete={deleteDocument}
            onCreateClick={() => setShowCreate(true)}
          />
        )}
      </div>

      <CreateDocumentModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={handleCreate}
      />
    </>
  );
}
