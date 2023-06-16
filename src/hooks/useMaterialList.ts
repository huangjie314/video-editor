import { useState, useEffect } from "react";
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

  const refetch = () => {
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
  };

  useEffect(() => {
    refetch();
    return () => {};
  }, [page, size, pictureRule]);

  return {
    rows,
    total,
    refetch,
  };
}
