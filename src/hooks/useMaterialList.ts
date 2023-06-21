import { useState, useEffect, useCallback } from "react";
import { fetchMaterialList } from "src/api/material";
import type { TFetchMaterialParams } from "src/types/api";

export default function useMaterialList({
  page,
  size = 50,
  contentType,
  pictureRule,
}: TFetchMaterialParams) {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);

  const refetch = useCallback(() => {
    const params: TFetchMaterialParams = {
      contentType: contentType,
      page,
      size,
    };
    if (pictureRule) {
      params.pictureRule = pictureRule;
    }
    fetchMaterialList(params).then(res => {
      if (res) {
        const { rows, total } = res;
        setRows(rows);
        setTotal(total);
      }
    });
  }, [page, size, contentType, pictureRule]);

  useEffect(() => {
    refetch();
    return () => {};
  }, [refetch]);

  return {
    rows,
    total,
    refetch,
  };
}
