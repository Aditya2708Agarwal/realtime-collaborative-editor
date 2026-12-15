import { useState, useCallback } from 'react';
import api from '../lib/api';

type AiAction = 'summarize' | 'improve' | 'continue' | 'fix-grammar' | 'change-tone' | 'translate';

interface UseAIReturn {
  result: string;
  loading: boolean;
  error: string;
  runAI: (action: AiAction, text: string, options?: { tone?: string; language?: string }) => Promise<string | null>;
  clearResult: () => void;
}

export function useAI(): UseAIReturn {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runAI = useCallback(async (action: AiAction, text: string, options?: { tone?: string; language?: string }) => {
    setLoading(true);
    setError('');
    setResult('');
    try {
      const res = await api.post('/ai', { action, text, tone: options?.tone, language: options?.language });
      setResult(res.data.result);
      return res.data.result as string;
    } catch (err: any) {
      const msg = err.response?.data?.error || 'AI request failed';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResult = useCallback(() => {
    setResult('');
    setError('');
  }, []);

  return { result, loading, error, runAI, clearResult };
}
