import { useState, useEffect, useCallback, useRef } from "react";
import type { IListResult, IPageParams } from "src/types/api";
import { useMemoizedFn } from "ahooks";

interface IService<T, P> {
  (params: P): Promise<IListResult<T> | void>;
}

// type ValueOf<T> = T[keyof T];

interface IOptions {
  refetchDeps: any[];
}

export function useFetchList<T, P extends IPageParams = { page: 1 }>(
  service: IService<T, P>,
  defaultParams: P,
  options: IOptions = {
    refetchDeps: [],
  },
) {
  const [pagenum, setPagenum] = useState<number>(defaultParams.page);
  const [rowsList, setRowsList] = useState<Array<Array<T>>>([]);
  const [rows, setRows] = useState<Array<T>>([]);
  const [total, setTotal] = useState<number>(Infinity);
  const [loading, setLoading] = useState<boolean>(false);
  const params = useRef<P>();
  const request = useMemoizedFn(service);

  params.current = defaultParams;
  const { size = 50 } = params.current;

  const refetch = useCallback(() => {
    setLoading(true);
    const requestParams = {
      ...params.current,
      size: size,
      page: pagenum,
    };
    request(requestParams as P).then(res => {
      if (res) {
        setRowsList(prev => {
          prev[requestParams.page - 1] = res.rows;
          const totalList = [];
          for (let i = 0, len = prev.length; i < len; i++) {
            if (prev[i]) {
              totalList.push(...prev[i]);
            }
          }
          setRows(totalList);
          return prev;
        });
        setTotal(res.total);
      }
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagenum, size, request, ...options.refetchDeps]);

  const reload = useCallback(() => {
    setRowsList([]);
    setTotal(Infinity);
    if (pagenum === 1) {
      refetch();
    } else {
      setPagenum(1);
    }
  }, [pagenum, refetch]);

  useEffect(() => {
    refetch();
    return () => {};
  }, [refetch]);

  return {
    rows,
    total,
    loading,
    rowsList,
    refetch,
    next: () => {
      setPagenum(prev => prev + 1);
    },
    setRows: (rows: Array<T>, deleteCount: number) => {
      setRows(rows.slice());
      setTotal(prev => prev - deleteCount);
    },
    reload,
  };
}
