interface PresenceIndicatorProps {
  connected: boolean;
}

export function PresenceIndicator({ connected }: PresenceIndicatorProps) {
  return (
    <div className="flex items-center gap-1.5">
      <div
        className={`w-2 h-2 rounded-full ${
          connected ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
        }`}
      />
      <span className="text-xs text-slate-500">
        {connected ? 'Connected' : 'Reconnecting...'}
      </span>
    </div>
  );
}
