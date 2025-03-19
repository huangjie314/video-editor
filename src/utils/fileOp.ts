import FileSaver from "file-saver";
import { postObject } from "src/components/t8t-upload/api";
import { ACCESS_TYPE, BIZ_ID_TYPE } from "@to8to/oss-uploader";

export function getDataByFileUrl(
  url: string,
  responseType?: XMLHttpRequest["responseType"],
): Promise<string | Blob> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("get", url, true);
    xhr.responseType = typeof responseType === "undefined" ? "blob" : responseType;
    xhr.onload = () => {
      if (xhr.status === 200) {
        resolve(xhr.response);
      }
    };
    xhr.onerror = reject;
    xhr.send();
  });
}

export function download(url: string, filename: string) {
  return getDataByFileUrl(url)
    .then(blob => {
      FileSaver.saveAs(blob, filename);
    })
    .catch(err => {
      console.error("download", err);
    });
}

export function getContentByFileUrl(url: string, responseType?: XMLHttpRequestResponseType) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("get", url, true);
    xhr.responseType = typeof responseType === "undefined" ? "blob" : responseType;
    xhr.onload = () => {
      if (xhr.status === 200) {
        resolve(xhr.response);
      } else {
        resolve("");
      }
    };
    xhr.onerror = reject;
    xhr.send();
  });
}


/**
 * 上传文件到OSS
 * @param url
 * @returns
 */
type TFileToOss = { file: File | Blob | string; filename?: string; bizId?: BIZ_ID_TYPE; customPath?: string };

export function fileToOss(params: TFileToOss) {
  const { file } = params;

  if (!file) {
    return Promise.reject(new Error("fileToOss 参数错误"));
  }

  const uploadFile = (blob: Blob) => {
    const [, ext] = blob.type.split("/");
    const defaultFilename = `temp.${ext}`;
    return ossUpload({
      file: new File([blob], params.filename || defaultFilename, { type: blob.type }),
      bizId: params.bizId,
      customPath: params.customPath,
    });
  };

  if (typeof file === "string") {
    return getContentByFileUrl(file).then(blob => {
      if (blob) {
        return uploadFile(blob as Blob);
      }
    });
  }

  if (file instanceof File) {
    return ossUpload({
      file,
      bizId: params.bizId,
      customPath: params.customPath,
    });
  }

  if (file instanceof Blob) {
    return uploadFile(file);
  }

  return Promise.reject(new Error("文件类型错误"));
}

/**
 * File 对象上传文件到 OSS
 * @returns 上传成功返回的结果
 */
export async function ossUpload(params: TFileToOss) {
  const { bizId = BIZ_ID_TYPE.TE, customPath = "videoCreation" } = params;
  const res = await postObject({
    file: params.file as File,
    accessType: ACCESS_TYPE.PUBLIC,
    customPath,
    bizId,
  });
  return res ? res.result : {};
}