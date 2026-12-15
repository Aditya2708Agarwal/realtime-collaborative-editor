import { useState, useCallback } from 'react';
import api from '../lib/api';

interface Revision {
  id: string;
  documentId: string;
  userId: string;
  createdAt: string;
  user?: { name: string; color: string };
}

export function useRevisions(documentId: string) {
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRevisions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/documents/${documentId}/revisions`);
      setRevisions(res.data);
    } catch (err) {
      console.error('Failed to fetch revisions', err);
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  const restoreRevision = useCallback(
    async (revisionId: string) => {
      await api.post(`/documents/${documentId}/revisions/${revisionId}/restore`);
    },
    [documentId]
  );

  return { revisions, loading, fetchRevisions, restoreRevision };
}
