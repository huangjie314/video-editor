import { useCallback } from "react";
import { RootState } from "src/store";
import { useAppDispatch, useAppSelector } from "./hooks";
import { IUserEquity } from "src/types/my";
import { setUserEquityList } from "src/store/modules/my";

export function useUserEquityList(): [
  IUserEquity[] | undefined,
  (uE: IUserEquity[]) => Promise<void>,
] {
  const userEquityList = useAppSelector((state: RootState) => state.my.userEquityList);
  const dispatch = useAppDispatch();

  const setUserEquityListData = useCallback(
    async (uE: IUserEquity[]) => {
      dispatch(setUserEquityList(uE));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userEquityList],
  );
  return [userEquityList, setUserEquityListData];
}
