import { useEffect, useRef } from "react";
import { useMemoizedFn } from "ahooks";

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
  const callback = useMemoizedFn((newVal: T, oldVal?: T) => {
    fn(newVal, oldVal);
  });

  const { immediate } = options || {};

  useEffect(() => {
    if (firstCalled.current || immediate) {
      callback(observer, oldValue.current);
    } else {
      firstCalled.current = true;
    }
    oldValue.current = observer;
  }, [observer, immediate, callback]);
}
