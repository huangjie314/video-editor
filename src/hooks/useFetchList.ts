import { useState, useEffect, useCallback, useRef } from "react";
import type { IListResult, IPageParams } from "src/types/api";
import { useMemoizedFn } from "ahooks";

interface IService<T, P> {
  (params: P): Promise<IListResult<T> | void>;
}

export function useFetchList<T, P extends IPageParams = { page: 1 }>(
  service: IService<T, P>,
  defaultParams: P,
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
    request({ ...params.current, size: size, page: pagenum } as P).then(res => {
      if (res) {
        setRowsList(prev => {
          prev[pagenum - 1] = res.rows;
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
  }, [pagenum, size, request]);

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
