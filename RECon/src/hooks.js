import { useEffect, useState } from 'react';
import { request } from './api';

export function useApiList(path, pollMs = 0) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ rows: null, error: '', loading: true });

  useEffect(() => {
    const controller = new AbortController();
    let timer;
    async function load() {
      try {
        const rows = await request(path, { signal: controller.signal });
        if (!Array.isArray(rows)) throw new Error('Django returned an unexpected list.');
        if (!controller.signal.aborted) setState({ rows, error: '', loading: false });
      } catch (error) {
        if (!controller.signal.aborted) {
          setState((previous) => ({
            rows: pollMs ? previous.rows : null,
            error: error.message,
            loading: false,
          }));
        }
      } finally {
        if (!controller.signal.aborted && pollMs > 0) timer = setTimeout(load, pollMs);
      }
    }
    load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [path, attempt, pollMs]);

  function refresh() {
    setState((previous) => ({ ...previous, loading: true, error: '' }));
    setAttempt((previous) => previous + 1);
  }
  return { ...state, refresh };
}
