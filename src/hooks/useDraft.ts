import { createContext, useContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { TDraftData } from "src/types";

export const Context = createContext<{
  draftData: TDraftData;
  transmitDraftData: Dispatch<SetStateAction<TDraftData>>;
} | null>(null);

export function useDraftData(): [TDraftData, Dispatch<SetStateAction<TDraftData>>] {
  const { draftData, transmitDraftData } = useContext(Context)!;

  return [draftData, transmitDraftData];
}
