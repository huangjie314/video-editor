import { message } from "antd";
import user from "utils/user";
import config from "config/config";
import OssUploader, { SignResult, ACCESS_TYPE, BIZ_ID_TYPE } from "@to8to/oss-uploader";

type UploadParams = {
  accessType: ACCESS_TYPE;
  customPath: string;
  bizId: BIZ_ID_TYPE;
  file: File;
  contentType?: string;
  expire?: number;
  accountId?: number;
  appName?: string;
  success?: () => void;
  fail?: () => void;
};
type DownloadParams = {
  bizId: BIZ_ID_TYPE;
  path: string;
  expire?: number;
  ossProcess?: string;
  accountId?: number;
  appName?: string;
  success?: () => void;
  fail?: () => void;
};
type SignResponse = SignResult & {
  url: string;
};
export type UploadResponse = {
  status: 200;
  result: {
    name: string;
    path: string;
    url: string;
    originalurl: string;
    host: string;
  };
};

const ossUploader = new OssUploader();
const BOSS_ENV: string = import.meta.env.BOSS_ENV;
console.log("BOSS_ENV", BOSS_ENV, import.meta.env.MODE);
export const PUBLIC_ACCESS_DOMAIN = "https://pic.to8to.com/";
export const DOMAIN_REGEXP = /^https?:\/\/pic[1-9]?\.to8to\.com\//;

export async function postObject(params: UploadParams): Promise<UploadResponse | void> {
  const response = await ossUploader
    .upload({
      ...params,
      env: BOSS_ENV,
      appName: config.appName,
      uid: user.getAccountId(),
      ticket: user.getTicket(),
    })
    .catch(() => {});
  if (response) {
    const { bucket, filename } = response;
    let url = PUBLIC_ACCESS_DOMAIN + filename;
    const originalurl = bucket + "/" + filename;
    if (params.bizId === BIZ_ID_TYPE.VIDEO) {
      // video's bucket
      url = originalurl;
    }
    return {
      status: 200,
      result: {
        name: filename,
        path: filename,
        url,
        originalurl,
        host: bucket,
      },
    };
  }
}

export async function checkPermissionSign(params: UploadParams): Promise<SignResponse | false> {
  const response = await ossUploader
    .upload(
      {
        ...params,
        env: BOSS_ENV,
        appName: config.appName,
        uid: user.getAccountId(),
        ticket: user.getTicket(),
      },
      true,
    )
    .catch(() => {});
  if (response && response.accessId) {
    const { newPath } = response.data;
    response.url = PUBLIC_ACCESS_DOMAIN + newPath;
    return response;
  }
  message.error("获取文件签名失败");
  return false;
}

export async function downloadPrivate(params: DownloadParams): Promise<string | void> {
  const response = await ossUploader
    .downloadPrivate({
      ...params,
      env: BOSS_ENV,
      uid: user.getAccountId(),
      ticket: user.getTicket(),
    })
    .catch(() => {});
  if (response) {
    return response.signedUrl;
  }
}
