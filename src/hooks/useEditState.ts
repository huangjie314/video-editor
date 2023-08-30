import { useCallback, useEffect, useState } from "react";
import { RootState } from "src/store";
import { setEditState } from "src/store/modules/player";
import { EEditState } from "src/types/enum";
import { useAppDispatch, useAppSelector } from "./hooks";
export function useEditState(): [EEditState, (state: EEditState) => void] {
  const editStateData = useAppSelector((state: RootState) => state.player.editState);
  const [editState, setEditStateTemp] = useState<EEditState>(editStateData);
  const dispatch = useAppDispatch();

  useEffect(() => {
    setEditStateTemp(editStateData);
  }, [editStateData]);

  return [
    editState,
    useCallback(
      (state: EEditState) => {
        dispatch(setEditState(state));
      },
      [dispatch],
    ),
  ];
}
