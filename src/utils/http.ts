import { message } from "antd";
import axios from "axios";
import type { AxiosRequestConfig } from "axios";
import cookie from "js-cookie";
import Config from "src/config/config";
import user from "./user";

function getLoginQueryString() {
  let uid = "",
    ticket = "";
  if (cookie.get(Config.ticketName) && cookie.get(Config.uidName)) {
    uid = cookie.get(Config.uidName);
    ticket = cookie.get(Config.ticketName);
  }
  return `uid=${uid}&ticket=${ticket}&appName=${Config.appName}`;
}

export function composeUrl(url: string, needLogin = true): string {
  if (needLogin) {
    const spliceStr = url.indexOf("?") === -1 ? "?" : "&";
    return `${url}${spliceStr}${getLoginQueryString()}`;
  }
  return url;
}

const instance = axios.create({
  baseURL: Config.serviceUrl,
  timeout: 60000,
});

instance.interceptors.response.use(
  response => {
    if (response.status === 200) {
      const { status, result } = response.data;
      if (status === 605 || status === 30001 || (import.meta.env.PROD && response.data?.code === 1000)) {
        // token失效 | 账号已禁用
        message.error({
          key: "systemErrorMessage",
          content: response.data.message,
        });
        user.clearUserInfo();
        window.location.reload();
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

export default {
  get: (url: string, data?: any): Promise<any> => {
    return new Promise(resolve => {
      if (Object.prototype.toString.call(data) === "[object Object]") {
        const queryString = Object.keys(data)
          .reduce((list: string[], key) => {
            list.push(`${key}=${data[key]}`);
            return list;
          }, [])
          .join("&");
        url += (url.indexOf("?") === -1 ? "?" : "&") + queryString;
      }
      instance
        .get(composeUrl(url))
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
  post: (url: string, data?: any): Promise<any> => {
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
  fetch<T = any>(options: AxiosRequestConfig): Promise<T> {
    return new Promise((resolve, reject) => {
      instance(options)
        .then(res => {
          if (res.status !== 200) {
            return reject(res);
          }
          resolve(res.data);
        })
        .catch(err => {
          reject(err);
        });
    });
  },
};
