import { getInitials } from '../../lib/colors';

interface PresenceUser {
  id: string;
  name: string;
  color: string;
}

interface AvatarStackProps {
  users: PresenceUser[];
  currentUser?: { name: string; color: string };
}

export function AvatarStack({ users, currentUser }: AvatarStackProps) {
  const all = currentUser ? [{ id: 'me', ...currentUser }, ...users] : users;

  return (
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        {all.slice(0, 5).map((u, i) => (
          <div
            key={u.id || i}
            className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-semibold text-white shadow-sm"
            style={{ backgroundColor: u.color }}
            title={u.name}
          >
            {getInitials(u.name)}
          </div>
        ))}
        {all.length > 5 && (
          <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-300 flex items-center justify-center text-[10px] font-medium text-slate-700">
            +{all.length - 5}
          </div>
        )}
      </div>
      {all.length > 0 && (
        <span className="text-xs text-slate-500">{all.length} online</span>
      )}
    </div>
  );
}
