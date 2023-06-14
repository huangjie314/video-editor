import React from "react";
import { Tabs } from "antd";
import T8tUplod from "src/components/t8t-upload";
import type { TabsProps } from "antd";
import PictureGallery from "./picture-gallery";
import styles from "./style.module.less";

const onChange = (key: string) => {
  console.log(key);
};

const Interaction: React.FC = () => {
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: `横屏`,
      children: <PictureGallery />,
    },
    {
      key: "2",
      label: `竖屏`,
      children: `Content of Tab Pane 2`,
    },
  ];

  const beforeUpload = () => {
    return true;
  };

  return (
    <>
      <div className={styles.upload__section}>
        <T8tUplod
          className={styles.upload}
          beforeUpload={beforeUpload}
          format={["jpg", "png"]}
          maxWhSize={[100, 100]}
        />
      </div>
      <Tabs className={styles.gallery__tabs} tabBarGutter={12} defaultActiveKey="1" items={items} />
    </>
  );
};

const BgEdit: React.FC = () => (
  <Tabs
    defaultActiveKey="1"
    tabBarGutter={0}
    className={styles.bg__edit__tabs}
    onChange={onChange}
    items={[
      {
        key: "1",
        label: `编辑`,
        children: <Interaction />,
      },
    ]}
  />
);

export default BgEdit;
