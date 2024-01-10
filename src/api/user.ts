import http from "src/utils/http";
import type { TLoginParams, TVerifyCodeParams } from "src/types/api";
import { EPlatform } from "src/types/enum";
import config from "src/config/config";
import { genSignature, encryptStr } from "utils/phone";
import { message } from "antd";

export const loginRequest = async (params: TLoginParams) => {
  const res = await http.post("/vms/user/login", {
    appName: config.appName,
    encodePhoneNumber: encryptStr(params.phone),
    msgCode: params.code,
  });
  if (res.status === 200) {
    message.success("登录成功");
    return res.result;
  } else {
    message.error(res.message || "登录失败，请稍后重试");
  }
};

export const logOutRequest = async () => {
  const res = await http.post("/vms/user/loginOut", {
    appName: config.appName,
  });
  if (res.status === 200) {
    message.success("退出成功");
    return true;
  } else {
    message.error(res.message || "退出失败，请稍后重试");
  }
};

export const smsRequest = async (params: TVerifyCodeParams) => {
  const phoneKey: "phone" | "phoneId" = params.phone ? "phone" : "phoneId";
  let sendSuccess = false;
  let showGraphCode = false;
  const signData = genSignature({
    [phoneKey]: params[phoneKey],
  });
  if (signData === null) {
    message.error('签名生成失败');
    return {
      sendSuccess,
      showGraphCode
    }
  }
  const res = await http.post("/vms/user/login/sms", {
    appName: config.appName,
    imgUuid: params.imgUuid,
    imgCode: params.imgCode,
    platform: EPlatform.H5,
    encodePhoneNumber: encryptStr(params[phoneKey]!),
    accessKey: signData.sign,
    accessKeyVersion: signData.version,
    timestamp: signData.timestamp,
  });
 
  if (res.status === 200) {
    message.success("验证码已发送，请留意手机短信");
    sendSuccess = true;
  } else if (res.status === 10000) {
    message.error(res.message || "获取验证码失败，请稍候重试~");
  } else {
    message.error(res.message || "获取验证码失败，请稍候重试~");
    showGraphCode = true;
  }
  return {
    sendSuccess,
    showGraphCode,
  };
};

export const graphCodeRequest = async () => {
  const res = await http.post(`/user/pic/captcha/info`, {
    args: {
      type: 1,
    },
  });
  if (res.status === 200 && res.result) {
    return res.result;
  }
};

export const fetchUserDetail = async () => {
  const res = await http.post("/vms/user/detail", {});
  const { status } = res;
  if (status === 200) {
    return res.result;
  }
  return false;
};
