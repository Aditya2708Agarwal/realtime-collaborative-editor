import { FileText, Trash2, Clock } from 'lucide-react';
import { getInitials } from '../../lib/colors';

interface DocumentCardProps {
  id: string;
  title: string;
  updatedAt: string;
  users: { user: { name: string; color: string } }[];
  onClick: () => void;
  onDelete: () => void;
}

export function DocumentCard({ title, updatedAt, users, onClick, onDelete }: DocumentCardProps) {
  const timeAgo = getTimeAgo(updatedAt);

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl border border-slate-200 p-5 cursor-pointer
        hover:shadow-md hover:border-slate-300 transition-all duration-200 group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
          <FileText className="w-5 h-5 text-blue-600" />
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all p-1"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <h3 className="text-sm font-semibold text-slate-900 truncate mb-1">{title}</h3>

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <Clock className="w-3 h-3" />
          {timeAgo}
        </div>

        <div className="flex -space-x-1.5">
          {users.slice(0, 3).map((u, i) => (
            <div
              key={i}
              className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-semibold text-white"
              style={{ backgroundColor: u.user.color }}
              title={u.user.name}
            >
              {getInitials(u.user.name)}
            </div>
          ))}
          {users.length > 3 && (
            <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-medium text-slate-600">
              +{users.length - 3}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
