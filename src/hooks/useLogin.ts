import { useNavigate } from "react-router-dom";
import { logOutRequest, loginRequest } from "src/api/user";
import type { TLoginParams } from "src/types/api";
import { useCallback } from "react";
import user from "utils/user";
import type { NavigateOptions, To } from "react-router";

interface INavigateOptions extends NavigateOptions {
  url: To;
}

export function useLogin() {
  const navigate = useNavigate();

  return useCallback(
    async (data: TLoginParams, navigateOptions: INavigateOptions) => {
      const res = await loginRequest(data);
      if (res) {
        const { accUserInfo, ticket } = res;
        user.setUseInfo({
          accountId: accUserInfo.id,
          ticket: ticket.value,
          username: accUserInfo.name,
        });
        navigate(navigateOptions.url, navigateOptions);
      }
    },
    [navigate],
  );
}

export function useLogout() {
  const navigate = useNavigate();

  return useCallback(
    async (navigateOptions: INavigateOptions) => {
      const res = await logOutRequest();
      if (res) {
        user.clearUserInfo();
        navigate(navigateOptions.url, navigateOptions);
      }
    },
    [navigate],
  );
}
