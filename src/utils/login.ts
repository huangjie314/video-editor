import { genSignature, encryptStr } from "./phone";
import http from "./http";
import { message } from "antd";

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
    appName: "to8to-pc",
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

export const sendLoginRequest = async (params: { phone: string; code: string }) => {
  const res = await http.post(`/user/h5/login`, {
    args: JSON.stringify({
      encodePhoneNumber: encryptStr(params.phone),
      msgCode: params.code,
    }),
  });
  if (res && res.status === 200) {
    message.error("登录成功");
  } else {
    message.error(res.message || "登录失败，请稍后重试");
  }
};
