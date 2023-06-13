import React from "react";
import { Tabs } from "antd";
import type { TabsProps } from "antd";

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

const DigitalHuman: React.FC = () => <Tabs onChange={onChange} type="card" items={items} />;

export default DigitalHuman;
