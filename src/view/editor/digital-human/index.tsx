import React from "react";
import { Tabs } from "antd";
import type { TabsProps } from "antd";
import styles from "./style.module.less";
import DigitalPane from "./digital-pane";
import DubPane from "./dub-pane";
import ContentPane from "./content-pane";

const onChange = (key: string) => {
  console.log(key);
};

const items: TabsProps["items"] = [
  {
    key: "digitalHumanPane",
    label: `数字人`,
    children: <DigitalPane />,
  },
  {
    key: "dubPane",
    label: `配音`,
    children: <DubPane />,
  },
  {
    key: "contentPane",
    label: `内容`,
    children: <ContentPane />,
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
