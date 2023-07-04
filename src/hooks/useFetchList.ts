import { useState, useEffect, useMemo, useCallback } from "react";
import { fetchMaterialList } from "src/api/material";
import type { IListResult, IPageParams, TFetchMaterialParams } from "src/types/api";

export function useMaterialList<T>({
  page,
  size = 50,
  contentType,
  pictureRule,
}: TFetchMaterialParams) {
  const [pagenum, setPagenum] = useState<number>(page);
  const [rowsList, setRowsList] = useState<Array<Array<T>>>([]);
  const [total, setTotal] = useState<number>(Infinity);
  const [loading, setLoading] = useState<boolean>(false);

  const rows = useMemo(() => {
    const totalList = [];
    for (let i = 0, len = rowsList.length; i < len; i++) {
      totalList.push(...rowsList[i]);
    }
    return totalList;
  }, [rowsList]);

  const refetch = useCallback(() => {
    const params: TFetchMaterialParams = {
      contentType: contentType,
      page: pagenum,
      size,
    };
    if (pictureRule) {
      params.pictureRule = pictureRule;
    }
    setLoading(true);
    fetchMaterialList(params).then(res => {
      if (res) {
        setRowsList(prev => {
          prev[pagenum - 1] = res.rows;
          return [...prev];
        });
        setTotal(res.total);
      }
      setLoading(false);
    });
  }, [pagenum, size, contentType, pictureRule]);

  useEffect(() => {
    refetch();
    return () => {};
  }, [refetch]);

  return {
    rows,
    total,
    loading,
    refetch,
    next: () => {
      setPagenum(prev => prev + 1);
    },
  };
}

interface IService<T> {
  (page: IPageParams["page"], size: IPageParams["size"]): Promise<IListResult<T> | void>;
}

export function useFetchList<T>(service: IService<T>, defaultParams: IPageParams) {
  const [pagenum, setPagenum] = useState<number>(defaultParams.page);
  const [rowsList, setRowsList] = useState<Array<Array<T>>>([]);
  const [rows, setRows] = useState<Array<T>>([]);
  const [total, setTotal] = useState<number>(Infinity);
  const [loading, setLoading] = useState<boolean>(false);

  const { size = 50 } = defaultParams;

  const refetch = useCallback(() => {
    setLoading(true);
    service(pagenum, size).then(res => {
      if (res) {
        rowsList[pagenum - 1] = res.rows;
        setRowsList([...rowsList]);
        const totalList = [];
        for (let i = 0, len = rowsList.length; i < len; i++) {
          totalList.push(...rowsList[i]);
        }
        setRows(totalList);
        setTotal(res.total);
      }
      setLoading(false);
    });
  }, [pagenum, size]);

  const reload = useCallback(() => {
    setRowsList([]);
    setTotal(Infinity);
    if (pagenum === 1) {
      refetch();
    } else {
      setPagenum(1);
    }
  }, [pagenum]);

  useEffect(() => {
    refetch();
    return () => {};
  }, [refetch]);

  return {
    rows,
    total,
    loading,
    refetch,
    next: () => {
      setPagenum(prev => prev + 1);
    },
    setRows: (rows: Array<T>, deleteCount: number) => {
      setRows(rows);
      setTotal(prev => prev - deleteCount);
    },
    reload,
  };
}
