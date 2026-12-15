import { ReactNode } from 'react';

interface HeaderProps {
  title: string;
  children?: ReactNode;
}

export function Header({ title, children }: HeaderProps) {
  return (
    <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
      <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
      <div className="flex items-center gap-3">{children}</div>
    </header>
  );
}
