import React from "react";
import { Tabs } from "antd";
import T8tUplod from "src/components/t8t-upload";
import type { TabsProps } from "antd";

const onChange = (key: string) => {
  console.log(key);
};

const Content: React.FC = () => {
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: `横屏`,
      children: `Content of Tab Pane 1`,
    },
    {
      key: "2",
      label: `竖屏`,
      children: `Content of Tab Pane 2`,
    },
  ];
  return (
    <>
      <T8tUplod />
      <Tabs defaultActiveKey="1" items={items} />
    </>
  );
};

const items = [
  {
    key: "1",
    label: `编辑`,
    children: <Content />,
  },
];

const BgEdit: React.FC = () => <Tabs onChange={onChange} type="card" items={items} />;

export default BgEdit;
