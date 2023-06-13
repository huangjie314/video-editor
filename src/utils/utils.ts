// import { message } from 'antd'

export const RegExpObj = {
  zh: /^[u4E00-u9FFF]+$/g, // 匹配中文字符
};

/**
 * 过滤对象中undefined的值
 * @param obj
 * @returns
 */
export const filterUdfObj = (obj: any) => {
  const tmp: any = {};
  for (const key in obj) {
    if (typeof obj[key] !== "undefined") {
      tmp[key] = obj[key];
    }
  }
  return tmp;
};

/**
 * url search解析成object
 * @param url 要解析的url
 * @returns {{}} 返回的query对象，kv格式
 */
export const parseQuery = (url: string): any => {
  const query = url ? url.split("?")[1] || "" : "";
  const queryList = query.substr(0).split("&");
  const parseRes: any = {};

  if (queryList.length > 0) {
    for (let i = 0; i < queryList.length; i++) {
      const kv = queryList[i].split("=");
      const key = kv[0];
      const vaule = decodeURIComponent(kv[1]).split("#")[0];
      parseRes[key] = vaule;
    }
  }
  return parseRes;
};

/**
 * obj转成链接
 * @param obj
 * @returns {string}
 */
export const obj2url = (obj: any): string => {
  let url = "";
  for (const key in obj) {
    url += `&${key}=${obj[key]}`;
  }
  return url ? `?${url.substring(1, url.length)}` : "";
};

/**
 * 加载js文件
 * @param url
 * @returns
 */
export const loadScript = (url: string) => {
  return new Promise((resolve, reject) => {
    const scr = document.createElement("script");
    scr.setAttribute("charset", "utf-8");
    scr.setAttribute("type", "text/javascript");
    scr.setAttribute("src", url);
    document.getElementsByTagName("head")[0].appendChild(scr);
    scr.onload = () => {
      resolve(true);
    };
    scr.onerror = () => {
      reject(false);
    };
  });
};

export const frameToTime = (frame: number, frameCount: number) => {
  return frame / frameCount;
};

export const classNames = (classNameList: Array<string | null>): string => {
  return classNameList.join(" ");
};
