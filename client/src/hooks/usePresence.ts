import { useState, useEffect } from 'react';
import { WebsocketProvider } from 'y-websocket';

interface PresenceUser {
  id: string;
  name: string;
  color: string;
}

export function usePresence(provider: WebsocketProvider | null) {
  const [users, setUsers] = useState<PresenceUser[]>([]);

  useEffect(() => {
    if (!provider) return;

    const updateUsers = () => {
      const states = provider.awareness.getStates();
      const presenceUsers: PresenceUser[] = [];
      states.forEach((state, clientId) => {
        if (state.user && clientId !== provider.awareness.clientID) {
          presenceUsers.push(state.user);
        }
      });
      setUsers(presenceUsers);
    };

    provider.awareness.on('change', updateUsers);
    updateUsers();

    return () => {
      provider.awareness.off('change', updateUsers);
    };
  }, [provider]);

  return users;
}
