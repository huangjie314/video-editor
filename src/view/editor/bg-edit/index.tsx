import React from "react";
import { Tabs } from "antd";
import styles from "./style.module.less";
import ColorPane from "./color-pane";
import ImagePane from "./image-pane";
import VideoPane from "./video-pane";
import CMaterialPanel from "../components/c-material-panel";

const EditPane: React.FC = () => {
  return (
    <div className={styles.editpane}>
      <Tabs
        defaultActiveKey="colorpane"
        tabBarGutter={15}
        className={styles.second__tabs}
        items={[
          {
            key: "colorpane",
            label: "颜色",
            children: <ColorPane />,
          },
          {
            key: "imagepane",
            label: "图片",
            children: <ImagePane />,
          },
          {
            key: "videopane",
            label: "视频",
            children: <VideoPane />,
          },
        ]}
      />
    </div>
  );
};

const BgEdit: React.FC = () => (
  <CMaterialPanel
    defaultActiveKey="editpane"
    items={[
      {
        key: "editpane",
        label: "编辑",
        children: <EditPane />,
      },
    ]}
  />
);

export default BgEdit;
