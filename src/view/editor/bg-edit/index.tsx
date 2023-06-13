import React from "react";
import { Tabs } from "antd";
import T8tUplod from "src/components/t8t-upload";

const onChange = (key: string) => {
  console.log(key);
};

const Content: React.FC = () => {
  return (
    <>
      <T8tUplod />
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
