import { useEffect, useRef } from 'react';
import type { FlatList } from 'react-native';

/** Ouvre une liste à hauteurs variables sur l'élément `index` : on s'approche, puis on réessaie une fois la zone mesurée. */
export function useScrollTo<T>(index: number, ready: boolean) {
  const ref = useRef<FlatList<T>>(null);
  const tries = useRef(0);
  const target = useRef(index);
  const go = () => ref.current?.scrollToIndex({ index: target.current, animated: false, viewPosition: target.current === index ? 0 : 0.25 });
  useEffect(() => {
    if (!ready || index <= 0) return;
    const id = setTimeout(go, 50);
    return () => clearTimeout(id);
  }, [ready]);
  const onScrollToIndexFailed = ({ averageItemLength }: { averageItemLength: number }) => {
    ref.current?.scrollToOffset({ offset: averageItemLength * target.current, animated: false });
    if (tries.current++ < 20) setTimeout(go, 80);
  };
  /** Amène un autre élément à l'écran, par exemple le verset récité. */
  const follow = (i: number) => {
    target.current = i;
    tries.current = 0;
    ref.current?.scrollToIndex({ index: i, animated: true, viewPosition: 0.25 });
  };
  return { list: { ref, onScrollToIndexFailed }, follow };
}
