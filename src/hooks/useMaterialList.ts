import { useState, useEffect, useMemo, useCallback } from "react";
import { fetchMaterialList } from "src/api/material";
import type { TFetchMaterialParams } from "src/types/api";

export default function useMaterialList<T>({
  page,
  size = 50,
  contentType,
  pictureRule,
}: TFetchMaterialParams) {
  const [pagenum, setPagenum] = useState(page);
  const [rowsList, setRowsList] = useState<Array<Array<T>>>([]);
  const [total, setTotal] = useState(0);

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
    fetchMaterialList(params).then(res => {
      if (res) {
        setRowsList(prev => {
          prev[pagenum - 1] = res.rows;
          return [...prev];
        });
        setTotal(res.total);
      }
    });
  }, [pagenum, size, contentType, pictureRule]);

  useEffect(() => {
    refetch();
    return () => {};
  }, [refetch]);

  return {
    rows,
    total,
    refetch,
    next: () => {
      setPagenum(prev => prev + 1);
    },
  };
}
