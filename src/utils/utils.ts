import { framerate } from "src/config/playerInfo";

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

export const fillInZero = (value: number): string => ("00" + value).slice(-2);

export const secondToTime = (second: number): string => {
  const currentSecond = second >= 60 ? second % 60 : second;
  const currentMin = second / 60 >= 1 ? Math.floor(second / 60) : 0;
  const time = fillInZero(currentMin) + ":" + fillInZero(Math.floor(currentSecond));
  return time;
};

export const secondToTimeStr = (second: number): string => {
  const currentSecond = second >= 60 ? second % 60 : second;
  const currentMin = second / 60 >= 1 ? Math.floor(second / 60) : 0;
  const time = `${fillInZero(currentMin)}分钟${fillInZero(Math.ceil(currentSecond))}秒`;
  return time;
};

export const frameToTime = (frame: number): string => {
  const tempFrame = Math.floor(frame);
  const currentFrame = tempFrame % framerate;
  const tempSecond = Math.floor(tempFrame / framerate);
  const time = secondToTime(tempSecond) + ":" + fillInZero(currentFrame);
  return time;
};

export const timeToFrame = (time: string): number => {
  const timer = time.split(":");
  return parseInt(timer[2]) + parseInt(timer[1]) * 30 + parseInt(timer[0]) * 30 * 60;
};

export const timeToMS = (frame: number): number => {
  const second = Math.floor(frame / 30) * 1000;
  const ms = ((frame % 30) * 1000) / 30;
  return second + ms;
};

export const classNames = (
  ...args: Array<
    string | Record<string, boolean> | Array<string | null | undefined | Record<string, boolean>>
  >
): string => {
  const classess = [];
  for (let i = 0, len = args.length; i < len; i++) {
    const value = args[i];
    if (!value) continue;
    if (typeof value === "string") {
      classess.push(value);
    } else if (Array.isArray(value)) {
      value.forEach(str => {
        if (str) {
          classess.push(classNames(str));
        }
      });
    } else if (typeof value === "object") {
      for (const key in value) {
        if (value[key]) {
          classess.push(key);
        }
      }
    }
  }
  return classess.join(" ");
};

export const cloneObj = <T extends Record<string, any>>(target: T, source?: T): T => {
  if (!source) return target;
  const result: any = {};
  Object.keys(target).forEach((key: keyof T) => {
    result[key] = (source as T)[key];
  });
  return result;
};

// 获取图片的宽高
export const getImageSize = async (url: string): Promise<{ width: number; height: number }> => {
  return new Promise(resolve => {
    const image: HTMLImageElement = new Image();
    image.onload = function () {
      const width = image.width;
      const height = image.height;
      resolve({ width, height });
    };
    image.onerror = err => {
      resolve({ width: 0, height: 0 });
      console.error("getImageSize", err);
    };
    image.src = url;
  });
};

// 获取视频的宽高
export const getVideoInfo = (
  url: string,
): Promise<{ width: number; height: number; duration: number }> => {
  return new Promise(resolve => {
    const videoObj: HTMLVideoElement = document.createElement("video");
    videoObj.preload = "metadata";
    videoObj.src = url;
    videoObj.onloadedmetadata = () => {
      const duration = videoObj?.duration || 0; // 获取视频的时长
      const width = videoObj?.videoWidth || 0; //获取视频的宽
      const height = videoObj?.videoHeight || 0; //获取视频的高
      resolve({ duration, width, height });
    };
    videoObj.onerror = () => {
      resolve({ duration: 0, width: 0, height: 0 });
    };
  });
};

// 获取音频的长度
export const getAudioDuration = (url: string): Promise<{ duration: number }> => {
  return new Promise(resolve => {
    const audioObj: HTMLAudioElement = document.createElement("audio");
    audioObj.preload = "metadata";
    audioObj.src = url;
    audioObj.onloadedmetadata = () => {
      const duration = audioObj?.duration || 0; // 获取视频的时长
      resolve({ duration });
    };
    audioObj.onerror = () => {
      resolve({ duration: 0 });
    };
  });
};

export const dataURLtoFile = (dataurl: any, filename: string): File => {
  const arr = dataurl.split(",");
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
};

export const throttle = (func: any, time: number, immediate = false) => {
  if (immediate) {
    let prevTime = 0;
    return (...args: any) => {
      const nowTime = Date.now();
      if (nowTime - prevTime >= time) {
        func.apply(this, args);
        prevTime = nowTime;
      }
    };
  } else {
    let timer: number | null = null;
    return (...args: any) => {
      if (!timer) {
        func.apply(this, args);
        timer = window.setTimeout(() => {
          if (timer) clearInterval(timer);
          timer = null;
        }, time);
      }
    };
  }
};

export const debounce = (func: any, delay: number): any => {
  let timer: any;
  return function (this: any, ...args: any[]) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
};

export const urlSymbol = (url: string): string => {
  const symbol = url.indexOf("?") > 0 ? "&" : "?";
  return symbol;
};

export const deepEqual = (obj1: any, obj2: any): boolean => {
  if (obj1 === obj2) {
    return true;
  }

  if (typeof obj1 !== "object" || obj1 === null || typeof obj2 !== "object" || obj2 === null) {
    return false;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) {
    return false;
  }

  for (const key of keys1) {
    if (!Object.prototype.hasOwnProperty.call(obj2, key) || !deepEqual(obj1[key], obj2[key])) {
      return false;
    }
  }

  return true;
};

/**
 * 生成指定长度的唯一ID
 * @param {*} len
 * @param {*} radix
 */
export const uuid = (len: number, radix: number) => {
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".split("");
  const uuid = [];
  radix = radix || chars.length;
  if (len) {
    for (let i = 0; i < len; i++) uuid[i] = chars[0 | (Math.random() * radix)];
  } else {
    let r;
    uuid[8] = uuid[13] = uuid[18] = uuid[23] = "-";
    uuid[14] = "4";
    for (let i = 0; i < 36; i++) {
      if (!uuid[i]) {
        r = 0 | (Math.random() * 16);
        uuid[i] = chars[i == 19 ? (r & 0x3) | 0x8 : r];
      }
    }
  }
  return uuid.join("").toLocaleLowerCase();
};

const getter = (propName: string, scope: Record<string, any>) => {
  const keys = propName.split(".");
  return keys.reduce((getter, key) => {
    return getter[key];
  }, scope);
};

export const isSameVariable = (var1: any, var2: any, prop: string | string[] = "id") => {
  if (var1 === var2) {
    return true;
  }
  if (var1 instanceof Object && var2 instanceof Object) {
    const keys = typeof prop === "string" ? [prop] : prop;
    for (const k of keys) {
      if (getter(k, var1) !== getter(k, var2)) {
        return false;
      }
    }
    return true;
  }
  return false;
};

export function toFixedTwo(num: number) {
  return parseFloat(num.toFixed(2));
}

export function getDistance(d1: number, d2: number) {
  return Math.sqrt(Math.pow(d1, 2) + Math.pow(d2, 2));
}

export function getDpr(canvas: HTMLCanvasElement) {
  const style = window.getComputedStyle(canvas);
  const canvasCssWidth = parseInt(style.width);
  return canvas.width / canvasCssWidth;
}

export function getFileName(str: string): string {
  const match = str.match(/(?<=\/)[^/]+$/);
  return match ? match[0] : "";
}
