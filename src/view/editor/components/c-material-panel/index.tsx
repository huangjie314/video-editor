import type React from "react";
import { Tabs } from "antd";
import type { TabsProps } from "antd";
import styles from "./style.module.less";
import { classNames } from "src/utils/utils";

type TProps = {
  className?: string;
  defaultActiveKey: string;
  items: TabsProps["items"];
};

const CMaterialPanel: React.FC<TProps> = ({ className, defaultActiveKey, items }) => {
  return (
    <Tabs
      className={classNames([styles.material__tabs, className])}
      defaultActiveKey={defaultActiveKey}
      tabBarGutter={0}
      items={items}
    />
  );
};

export default CMaterialPanel;
