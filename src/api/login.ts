import { genSignature, encryptStr } from "utils/phone";
import http from "utils/http";
import { message } from "antd";
import config from "config/config";

enum EPlatform {
  /** app */
  APP = 1,
  /** 小程序 */
  MINIP = 2,
  /** pc */
  PC = 3,
  /** h5 */
  H5 = 4,
}

type TVerifyCodeParams = {
  phone?: string;
  phoneId?: string;
  imgUuid?: string;
  imgCode?: string;
};

export const sendVerifyCodeRequest = async (params: TVerifyCodeParams) => {
  const phoneKey: "phone" | "phoneId" = params.phone ? "phone" : "phoneId";
  const signData = genSignature({
    [phoneKey]: params[phoneKey],
  });
  const res = await http.post(`/user/h5/login/sms`, {
    appName: config.appName,
    imgUuid: params.imgUuid,
    imgCode: params.imgCode,
    platform: EPlatform.H5,
    encodePhoneNumber: encryptStr(params[phoneKey]!),
    accessKey: signData.sign,
    accessKeyVersion: signData.version,
    timestamp: signData.timestamp,
  });
  let showGraphCode = false;
  let sendSuccess = false;
  if (res && res.status === 200) {
    message.success("验证码已发送，请留意手机短信");
    sendSuccess = true;
  } else if (res.status === 10000) {
    message.error(res.message || "获取验证码失败，请稍候重试~");
    sendSuccess = true;
  } else {
    message.error(res.message || "获取验证码失败，请稍候重试~");
    showGraphCode = true;
  }
  return {
    sendSuccess,
    showGraphCode,
  };
};

export const sendGraphCodeRequest = async () => {
  const res = await http
    .post(`/user/pic/captcha/info`, {
      args: {
        type: 1,
      },
    })
    .catch(() => ({}));
  if (res.status === 200 && res.result) {
    return res.result;
  }
};

export type TLoginParams = {
  phone: string;
  code: string;
};

export const sendLoginRequest = async (params: TLoginParams) => {
  const res = await http.post(`/user/h5/login`, {
    args: JSON.stringify({
      appName: config.appName,
      encodePhoneNumber: encryptStr(params.phone),
      msgCode: params.code,
    }),
  });
  if (res && res.status === 200) {
    message.success("登录成功");
    return res.result;
  } else {
    message.error(res.message || "登录失败，请稍后重试");
  }
};
