import { useCallback, useEffect, useState } from "react";
import { RootState } from "src/store";
import { setMaterialMap } from "src/store/modules/player";
import { EMaterialType, TMateirals } from "src/types/materialType";
import { analyzeData } from "src/view/video/playerDataManage";
import { useAppDispatch, useAppSelector } from "./hooks";

export function useMaterialMap() {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const dispatch = useAppDispatch();
  const [mM, setMM] = useState<Map<EMaterialType, TMateirals[]>>();
  useEffect(() => {
    setMM(materialMap);
  }, [materialMap]);

  const setMateiralMapDataByDraft = useCallback(
    async (draft: any) => {
      const tempMaterialMap = analyzeData(draft);
      dispatch(setMaterialMap(tempMaterialMap));
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [mM],
  );
  return [mM, setMateiralMapDataByDraft];
}
