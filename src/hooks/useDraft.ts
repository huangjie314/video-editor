import { createContext, useContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { TDraftData } from "src/types";
import useWatch from "src/hooks/useWatch";

type TDraftContext = {
  draftData: TDraftData;
  setDraftData: Dispatch<SetStateAction<TDraftData>>;
};

export const DraftContext = createContext<TDraftContext | null>(null);

export function useDraftData(): [TDraftContext["draftData"], TDraftContext["setDraftData"]] {
  const { draftData, setDraftData } = useContext(DraftContext)!;

  return [draftData, setDraftData];
}

export function useWatchDraftData(
  handler: <T extends TDraftContext["draftData"]>(p: T, p2?: T) => void,
) {
  const [draftData] = useDraftData();

  useWatch(
    draftData,
    (newVal, oldVal) => {
      handler(newVal, oldVal);
    },
    {
      immediate: true,
    },
  );
}
