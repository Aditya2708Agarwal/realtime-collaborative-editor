import { useState, useEffect, useRef } from 'react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';

interface User {
  id: string;
  name: string;
  color: string;
}

export function useCollaboration(documentId: string, user: User) {
  const [connected, setConnected] = useState(false);
  const [ydoc, setYdoc] = useState<Y.Doc | null>(null);
  const [provider, setProvider] = useState<WebsocketProvider | null>(null);
  const providerRef = useRef<WebsocketProvider | null>(null);

  // Create/destroy connection only when documentId or user.id change
  useEffect(() => {
    setConnected(false);

    const nextYdoc = new Y.Doc();
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';
    const nextProvider = new WebsocketProvider(wsUrl, `collab/${documentId}`, nextYdoc);

    nextProvider.awareness.setLocalStateField('user', {
      name: user.name,
      color: user.color,
      id: user.id,
    });

    const handleStatus = ({ status }: { status: string }) => {
      setConnected(status === 'connected');
    };

    nextProvider.on('status', handleStatus);
    providerRef.current = nextProvider;
    setYdoc(nextYdoc);
    setProvider(nextProvider);

    return () => {
      providerRef.current = null;
      nextProvider.off('status', handleStatus);
      nextProvider.destroy();
      nextYdoc.destroy();
    };
  }, [documentId, user.id]);

  // Update awareness when user name/color change without reconnecting
  useEffect(() => {
    if (providerRef.current) {
      providerRef.current.awareness.setLocalStateField('user', {
        name: user.name,
        color: user.color,
        id: user.id,
      });
    }
  }, [user.name, user.color, user.id]);

  return {
    ydoc,
    provider,
    connected,
  };
}
