import { useNavigate } from "react-router-dom";
import { sendLoginRequest } from "src/api/login";
import type { TLoginParams } from "src/api/login";
import { useCallback } from "react";
import user from "utils/user";
import type { NavigateOptions } from "react-router/lib/hooks.d.ts";
import type { To } from "history";

interface INavigateOptions extends NavigateOptions {
  url: To;
}

export function useLogin() {
  const navigate = useNavigate();

  return useCallback(
    async (data: TLoginParams, navigateOptions: INavigateOptions) => {
      const res = await sendLoginRequest(data);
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

export function useLogout() {}
