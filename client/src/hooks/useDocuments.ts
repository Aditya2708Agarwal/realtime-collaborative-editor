import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';

interface Document {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  users: { userId: string; role: string; user: { name: string; color: string } }[];
}

export function useDocuments() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await api.get('/documents');
      setDocuments(res.data);
    } catch (err) {
      console.error('Failed to fetch documents', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const createDocument = useCallback(async (title?: string) => {
    const res = await api.post('/documents', { title });
    setDocuments((prev) => [res.data, ...prev]);
    return res.data;
  }, []);

  const deleteDocument = useCallback(async (id: string) => {
    await api.delete(`/documents/${id}`);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  }, []);

  return { documents, loading, createDocument, deleteDocument, refetch: fetchDocuments };
}
