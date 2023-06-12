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
    key: "1",
    label: `密码登录`,
    children: <PwdLogin />,
  },
  {
    key: "2",
    label: `短信登录`,
    children: <MsgLogin />,
  },
];

const Login: React.FC<TabsProps> = () => (
  <Tabs
    centered
    tabBarGutter={180}
    size="large"
    className={styles.loginTab}
    defaultActiveKey="2"
    items={items}
    onChange={onChange}
  />
);

export default Login;
