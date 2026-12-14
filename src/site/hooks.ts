import { useCallback, useEffect, useState } from "react";

import { NotFoundError } from "./api";

/** Load data once per `key`; `retry` loads again. Ignores answers that arrive after a newer request. */
export function useData<T>(load: (signal: AbortSignal) => Promise<T>, key: string) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ key: string; data?: T; error?: string; missing?: boolean } | null>(null);
  const stamp = `${key}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => !controller.signal.aborted && setState({ key: stamp, data }),
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof NotFoundError) setState({ key: stamp, missing: true });
        else setState({ key: stamp, error: "We could not reach EduNext SL. Check your connection and try again." });
      },
    );
    return () => controller.abort();
    // `load` is rebuilt every render; `stamp` says when to load again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stamp]);

  const current = state?.key === stamp ? state : null;
  return {
    data: current?.data,
    error: current?.error,
    missing: Boolean(current?.missing),
    loading: !current,
    retry: useCallback(() => setAttempt((n) => n + 1), []),
  };
}

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | EduNext SL` : "EduNext SL";
  }, [title]);
}
