import { useEffect, useState } from 'react';
import { request } from './api';

export function useApiList(path) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ rows: null, error: '', loading: true });

  useEffect(() => {
    const controller = new AbortController();
    request(path, { signal: controller.signal }).then((rows) => {
      if (!Array.isArray(rows)) throw new Error('Django returned an unexpected list.');
      if (!controller.signal.aborted) setState({ rows, error: '', loading: false });
    }).catch((error) => {
      if (!controller.signal.aborted) setState({ rows: null, error: error.message, loading: false });
    });
    return () => controller.abort();
  }, [path, attempt]);

  function refresh() {
    setState((previous) => ({ ...previous, loading: true, error: '' }));
    setAttempt((previous) => previous + 1);
  }
  return { ...state, refresh };
}
