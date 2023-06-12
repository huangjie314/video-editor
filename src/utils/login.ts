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
  H5 = 4
}

export const sendVerifyCodeRequest = async (phoneNum: string) => {
  const signData = genSignature({
    phone: phoneNum,
  });
  console.log("signData", signData);
  const res = await http.post(`/user/h5/login/sms`, {
    appName: "to8to-pc",
    imgUuid: "",
    imgCode: "",
    platform: EPlatform.H5,
    encodePhoneNumber: encryptStr(phoneNum),
    accessKey: signData.sign,
    accessKeyVersion: signData.version,
    timestamp: signData.timestamp,
  });
  console.log(res);
  if (res && res.status === 200) {
    message.success("验证码已发送，请留意手机短信");
  } else if (res.status === 10000) {
    message.error(res.message || "获取验证码失败，请稍候重试~");
  } else {
    getGraphVerifyCode();
    message.error(res.message || "获取验证码失败，请稍候重试~");
  }
};

// 获取图形验证码
export const getGraphVerifyCode = async () => {
  const res = await http.post(`/user/pic/captcha/info`, {
    args: {
      type: 1,
    },
  }).catch(() => ({}));
  if (res.status === 200 && res.result) {
    const { img, verifyKey } = res.result;
    console.log(res.result);
    // this.verifyCodeImg = img;
    // this.verifyKey = verifyKey;
  }
}

export const sendLoginRequest = async (params: { phone: string, code: string }) => {
  const res = await http.post(`/user/h5/login`, {
    args: JSON.stringify({
      appName: "to8to-pc",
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
