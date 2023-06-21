import { useEffect, useRef } from "react";

interface IUseWatchOptions {
  immediate: boolean;
}

export default function useWatch<T>(
  observer: T,
  fn: (newVal: T, oldVal: T | undefined) => void,
  options?: IUseWatchOptions,
) {
  const firstCalled = useRef<boolean>(false);
  const oldValue = useRef<T>();

  useEffect(() => {
    if (firstCalled.current || options?.immediate) {
      fn(observer, oldValue.current);
    } else {
      firstCalled.current = true;
    }
    oldValue.current = observer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [observer]);
}
