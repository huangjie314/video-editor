import { useEffect, useState } from "react";
import { RootState } from "src/store";
import { useAppSelector } from "./hooks";

export function useEditState() {
  const isEdit = useAppSelector((state: RootState) => state.player.isEdit);
  const [editState, setEditState] = useState<boolean>();
  useEffect(() => {
    setEditState(isEdit);
  }, [isEdit]);
  return [editState, setEditState];
}
