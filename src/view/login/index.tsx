import React from "react";
import styles from "./style.module.less";
import { Tabs } from "antd";
import type { TabsProps } from "antd";
import PwdLogin from "./pwd-login";
import MsgLogin from "./msg-login";

const onChange = (key: string) => {
  console.log(key);
};

const items = [
  {
    key: "pwdLogin",
    label: `密码登录`,
    children: <PwdLogin />,
  },
  {
    key: "msgLogin",
    label: `短信登录`,
    children: <MsgLogin />,
  },
];

const Login: React.FC<TabsProps> = () => (
  <div className={styles.login}>
    <div className={styles.login__bg}></div>
    <img className={styles.login__txt} src="/login-txt.png" />
    <Tabs
      centered
      tabBarGutter={180}
      size="large"
      className={styles.login__tabs}
      defaultActiveKey="msgLogin"
      items={items}
      onChange={onChange}
    />
  </div>
);

export default Login;
