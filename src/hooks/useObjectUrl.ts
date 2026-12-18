import { useEffect, useState } from 'react';

/**
 * Memory-safe Blob -> ObjectURL hook.
 * Always revokes previous ObjectURLs on change or unmount to prevent memory leaks.
 */
export function useObjectUrl(blob: Blob | undefined | null): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setUrl(null);
      return;
    }

    const nextUrl = URL.createObjectURL(blob);
    setUrl(nextUrl);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [blob]);

  return url;
}
