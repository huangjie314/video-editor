import { useCallback, useEffect, useState } from "react";
import { RootState } from "src/store";
import { setDigitalMan } from "src/store/modules/player";
import { EMaterialType, IDigitalMan } from "src/types/materialType";
import { useAppDispatch, useAppSelector } from "./hooks";
import { setDigitalManPositionInfo } from "src/view/video/playerDataManage";

export function useDigitalMan() {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const dispatch = useAppDispatch();
  const [digitalMan, setDm] = useState<IDigitalMan>();
  useEffect(() => {
    const digitalManMaterial = materialMap.get(EMaterialType.DIGITALMAN) as IDigitalMan[];
    if (!digitalManMaterial || digitalManMaterial.length <= 0) {
      return;
    }
    setDm(digitalManMaterial[0]);
  }, [materialMap]);

  return [
    digitalMan,
    useCallback(
      async (dm: IDigitalMan) => {
        const res = await setDigitalManPositionInfo(dm, currentRate);
        dispatch(setDigitalMan(res));
        // eslint-disable-next-line react-hooks/exhaustive-deps
      },
      [currentRate],
    ),
  ];
}
