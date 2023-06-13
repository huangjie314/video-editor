import React from "react";
import { Tabs } from "antd";
import type { TabsProps } from "antd";
import styles from "./style.module.less";

const onChange = (key: string) => {
  console.log(key);
};

interface ITabsProps extends TabsProps {
  items: Array<{
    key: string;
    label: string;
    children: string;
  }>;
}

const items: ITabsProps["items"] = [
  {
    key: "1",
    label: `数字人`,
    children: `Content of Tab Pane 1`,
  },
  {
    key: "2",
    label: `配音`,
    children: `Content of Tab Pane 2`,
  },
  {
    key: "3",
    label: `内容`,
    children: `Content of Tab Pane 3`,
  },
];

const DigitalHuman: React.FC = () => (
  <Tabs
    defaultActiveKey="1"
    tabBarGutter={0}
    className={styles.digital_human_tabs}
    onChange={onChange}
    items={items}
  />
);

export default DigitalHuman;
