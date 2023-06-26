import { message } from "antd";
import axios from "axios";
import cookie from "js-cookie";
import Config from "src/config/config";
import type { NavigateFunction } from "react-router/lib/hooks.d.ts";

function getLoginQueryString() {
  let uid = "",
    ticket = "";
  if (cookie.get(Config.ticketName) && cookie.get(Config.uidName)) {
    uid = cookie.get(Config.uidName);
    ticket = cookie.get(Config.ticketName);
  }
  return `uid=${uid}&ticket=${ticket}&appName=${Config.appName}`;
}

function composeUrl(url: string, needLogin = true): string {
  if (needLogin) {
    const spliceStr = url.indexOf("?") === -1 ? "?" : "";
    return `${url}${spliceStr}${getLoginQueryString()}`;
  }
  return url;
}

const instance = axios.create({
  baseURL: Config.serviceUrl,
  timeout: 10000,
});

export const registerInterceptors = (navigate: NavigateFunction) => {
  instance.interceptors.response.use(
    function (response) {
      if (response.status === 200) {
        const { status, result } = response.data;
        if (status === 605) {
          // token失效
          message.error(response.data.message);
          navigate("/login", { replace: true });
        } else if (status === 30001) {
          // 账号已禁用
          navigate("/login", { replace: true });
        } else if (result && result.status === 10000) {
          // 接口内部逻辑报错了
          response.data.result = null;
        }
      }
      return response;
    },
    function (error) {
      return Promise.reject(error);
    },
  );
};

export default {
  get: (url: string, data?: any): Promise<any> => {
    return new Promise(resolve => {
      if (data === undefined) data = {};

      if (
        cookie.get(Config.ticketName) &&
        cookie.get(Config.uidName) &&
        cookie.get(Config.userName) &&
        cookie.get(Config.userId)
      ) {
        data.cookieTicket = cookie.get(Config.ticketName); // oss ticket
        data.cookieUid = cookie.get(Config.uidName); // oss uid
        data.cookieUserName = cookie.get(Config.userName); // oss username
        data.cookieUserId = cookie.get(Config.userId); // userid
      }

      if (data) {
        url += "?";
        for (const key in data) {
          url += `${key}=${data[key]}&`;
        }
        url = url.substring(0, url.length - 1);
      }

      instance
        .get(url)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          } else {
            resolve({
              status: 2000,
              result: null,
              message: "服务异常：" + url,
            });
          }
        })
        .catch(() => {
          resolve({
            status: 3000,
            result: null,
            message: "服务异常：" + url,
          });
        });
    });
  },
  post: (url: string, data: any): Promise<any> => {
    return new Promise(resolve => {
      if (data === undefined) data = {};

      instance
        .post(composeUrl(url), data)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          } else {
            resolve({
              status: 2000,
              result: null,
              message: "服务异常：" + url,
            });
          }
        })
        .catch(() => {
          resolve({
            status: 3000,
            result: null,
            message: "服务异常：" + url,
          });
        });
    });
  },
};
