// import { message } from 'antd'

import { frameCount } from "src/config/playerInfo";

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

export const fillInZero = (value: number): string => {
  const temp = value >= 10 ? value : "0" + value.toString();
  return "" + temp;
};

export const secondToTime = (second: number): string => {
  const currentSecond = second >= 60 ? second % 60 : second;
  const currentMin = Math.floor(second / 60) >= 1 ? Math.floor(second / 60) : 0;
  const time = fillInZero(currentMin) + ":" + fillInZero(currentSecond);
  return time;
};

export const frameToTime = (frame: number): string => {
  const currentFrame = frame % frameCount;
  const tempSecond = Math.floor(frame / frameCount);
  const currentSecond = tempSecond >= 60 ? tempSecond % 60 : tempSecond;
  const currentMin = Math.floor(tempSecond / 60) >= 1 ? Math.floor(tempSecond / 60) : 0;
  const time =
    fillInZero(currentMin) + ":" + fillInZero(currentSecond) + ":" + fillInZero(currentFrame);
  return time;
};

export const timeToFrame = (time: string): number => {
  const timer = time.split(":");
  return parseInt(timer[2]) + parseInt(timer[1]) * 30 + parseInt(timer[0]) * 30 * 60;
};

export const timeActuate = (time: string, speed: number): string => {
  const timer = time.split(":");
  const tempFrame = parseInt(timer[2]) + speed;
  const currentFrame = tempFrame > frameCount ? tempFrame % frameCount : tempFrame;
  const tempSecond = tempFrame > frameCount ? parseInt(timer[1]) + 1 : parseInt(timer[1]);
  const currentSecond = tempSecond >= 60 ? tempSecond % 60 : tempSecond;
  const currentMin = tempSecond >= 60 ? parseInt(timer[0]) + 1 : parseInt(timer[0]);
  return fillInZero(currentMin) + ":" + fillInZero(currentSecond) + ":" + fillInZero(currentFrame);
};

export const classNames = (classNameList: Array<string | null>): string => {
  return classNameList.join(" ");
};

// 获取图片的宽高
export const getImageSize = async (url: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    try {
      let image: HTMLImageElement | null = new Image();
      image.onload = function () {
        const width = image?.width || 0;
        const height = image?.height || 0;
        resolve({ width, height });
        image?.removeAttribute("src");
        image = null;
      };
      image.onerror = error => {
        reject(error);
        image = null;
      };
      // 换成你自己的URL
      image.src = url;
    } catch (error) {
      reject(error);
    }
  });
};

// 获取视频的宽高
export const getVideoInfo = (
  url: string,
): Promise<{ width: number; height: number; duration: number }> => {
  return new Promise((resolve, reject) => {
    try {
      const newvideoUrl = url;
      let videoObj: HTMLVideoElement | null = document.createElement("video");
      videoObj.preload = "metadata";
      videoObj.src = newvideoUrl;
      videoObj.onloadedmetadata = () => {
        URL.revokeObjectURL(newvideoUrl);
        const duration = videoObj?.duration || 0; // 获取视频的时长
        const width = videoObj?.videoWidth || 0; //获取视频的宽
        const height = videoObj?.videoHeight || 0; //获取视频的高
        resolve({ duration, width, height });
      };
      videoObj.onerror = error => {
        reject(error);
        videoObj = null;
      };
    } catch (error) {
      reject(error);
    }
  });
};

// 获取音频的长度
export const getAudioDuration = (url: string): Promise<{ duration: number }> => {
  return new Promise((resolve, reject) => {
    try {
      const newvideoUrl = url;
      let audioObj: HTMLAudioElement | null = document.createElement("audio");
      audioObj.preload = "metadata";
      audioObj.src = newvideoUrl;
      audioObj.onloadedmetadata = () => {
        URL.revokeObjectURL(newvideoUrl);
        const duration = audioObj?.duration || 0; // 获取视频的时长
        resolve({ duration });
      };
      audioObj.onerror = error => {
        reject(error);
        audioObj = null;
      };
    } catch (error) {
      reject(error);
    }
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
