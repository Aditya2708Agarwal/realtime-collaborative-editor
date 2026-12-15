import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  userName: string;
  userColor: string;
  onLogout: () => void;
}

export function AppLayout({ userName, userColor, onLogout }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar userName={userName} userColor={userColor} onLogout={onLogout} />
      <main className="flex-1 flex flex-col min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
