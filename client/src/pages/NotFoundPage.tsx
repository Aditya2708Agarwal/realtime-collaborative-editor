import { useNavigate } from 'react-router-dom';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-slate-200 mb-2">404</h1>
        <p className="text-slate-500 mb-4">Page not found</p>
        <button
          onClick={() => navigate('/')}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
