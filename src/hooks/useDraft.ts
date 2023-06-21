import { createContext, useContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { TDraftData } from "src/types";

type TDraftContext = {
  draftData: TDraftData;
  setDraftData: Dispatch<SetStateAction<TDraftData>>;
};

export const Context = createContext<TDraftContext | null>(null);

export function useDraftData(): [TDraftContext["draftData"], TDraftContext["setDraftData"]] {
  const { draftData, setDraftData } = useContext(Context)!;

  return [draftData, setDraftData];
}
