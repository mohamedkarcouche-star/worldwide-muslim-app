import { useEffect, useRef } from 'react';
import type { FlatList } from 'react-native';

/** Ouvre une liste à hauteurs variables sur l'élément `index` : on s'approche, puis on réessaie une fois la zone mesurée. */
export function useScrollTo<T>(index: number, ready: boolean) {
  const ref = useRef<FlatList<T>>(null);
  const tries = useRef(0);
  const go = () => ref.current?.scrollToIndex({ index, animated: false });
  useEffect(() => {
    if (!ready || index <= 0) return;
    const id = setTimeout(go, 50);
    return () => clearTimeout(id);
  }, [ready]);
  const onScrollToIndexFailed = ({ averageItemLength }: { averageItemLength: number }) => {
    ref.current?.scrollToOffset({ offset: averageItemLength * index, animated: false });
    if (tries.current++ < 20) setTimeout(go, 80);
  };
  return { ref, onScrollToIndexFailed };
}
