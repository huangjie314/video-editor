import React from "react";
import styles from "./style.module.less";
import { Tabs } from "antd";
import type { TabsProps } from "antd";
// import PwdLogin from "./pwd-login";
import SmsLogin from "./sms-login";

const items = [
  // {
  //   key: "pwdLogin",
  //   label: `密码登录`,
  //   children: <PwdLogin />,
  // },
  {
    key: "smsLogin",
    label: `短信登录`,
    children: <SmsLogin />,
  },
];

const Login: React.FC<TabsProps> = () => (
  <div className={styles.page}>
    <div className={styles.page__bg}></div>
    <section className={styles.login__section}>
      <div className={styles.left}></div>
      <Tabs
        centered
        tabBarGutter={180}
        size="large"
        className={styles.login__tabs}
        defaultActiveKey="smsLogin"
        items={items}
      />
    </section>
  </div>
);

export default Login;
