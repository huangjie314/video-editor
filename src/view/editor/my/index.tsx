import React from "react";
import { Tabs } from "antd";
import type { TabsProps } from "antd";
import styles from "./style.module.less";
import WorksPane from "./works-pane";
import DraftPane from "./draft-pane";

const items: TabsProps["items"] = [
  {
    key: "works",
    label: `作品`,
    children: <WorksPane />,
  },
  {
    key: "draft",
    label: `草稿`,
    children: <DraftPane />,
  },
];

const My: React.FC = () => (
  <Tabs defaultActiveKey="1" tabBarGutter={0} className={styles.my__tabs} items={items} />
);

export default My;
