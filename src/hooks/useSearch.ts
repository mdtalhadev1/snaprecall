import { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { cleanQuery, hybridSearch } from '../lib/searchEngine';
import type { CollectionSlug, SearchMode, SearchResult } from '../types/screenshot';

export interface UseSearchParams {
  query: string;
  mode: SearchMode;
  collection: CollectionSlug | 'all' | 'favorites';
  encodeText?: (text: string) => Promise<Float32Array | null>;
  debounceMs?: number;
}

export interface UseSearchReturn {
  results: SearchResult[];
  isSearching: boolean;
  cleanedQuery: string;
  totalCount: number;
  searchLatencyMs: number;
}

/**
 * TRACK 4 — Reactive Hybrid Search Hook
 * Combines Dexie live screenshots with debounced CLIP text encoding and instant Fuzzy OCR search.
 */
export function useSearch({
  query,
  mode,
  collection,
  encodeText,
  debounceMs = 220,
}: UseSearchParams): UseSearchReturn {
  const screenshots = useLiveQuery(
    () => db.screenshots.orderBy('capturedAt').reverse().toArray(),
    [],
    []
  );

  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [queryEmbedding, setQueryEmbedding] = useState<Float32Array | null>(null);
  const [isEncoding, setIsEncoding] = useState(false);
  const [searchLatencyMs, setSearchLatencyMs] = useState(0);

  // Small in-memory cache so repeated queries encode in 0ms
  const embeddingCacheRef = useRef<Map<string, Float32Array>>(new Map());

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [query, debounceMs]);

  const cleaned = useMemo(() => cleanQuery(debouncedQuery), [debouncedQuery]);

  useEffect(() => {
    let cancelled = false;

    async function resolveEmbedding() {
      if (!cleaned || mode === 'text' || !encodeText) {
        setQueryEmbedding(null);
        setIsEncoding(false);
        return;
      }

      const cached = embeddingCacheRef.current.get(cleaned);
      if (cached) {
        setQueryEmbedding(cached);
        setIsEncoding(false);
        return;
      }

      setIsEncoding(true);
      try {
        const vec = await encodeText(cleaned);
        if (!cancelled && vec) {
          embeddingCacheRef.current.set(cleaned, vec);
          setQueryEmbedding(vec);
        }
      } catch {
        if (!cancelled) setQueryEmbedding(null);
      } finally {
        if (!cancelled) setIsEncoding(false);
      }
    }

    void resolveEmbedding();
    return () => {
      cancelled = true;
    };
  }, [cleaned, mode, encodeText]);

  const results = useMemo(() => {
    const t0 = performance.now();
    const ranked = hybridSearch(debouncedQuery, screenshots, queryEmbedding, {
      mode,
      collection,
    });
    const elapsed = Math.round((performance.now() - t0) * 10) / 10;
    setSearchLatencyMs(elapsed);
    return ranked;
  }, [debouncedQuery, screenshots, queryEmbedding, mode, collection]);

  return {
    results,
    isSearching: isEncoding,
    cleanedQuery: cleaned,
    totalCount: screenshots.length,
    searchLatencyMs,
  };
}
