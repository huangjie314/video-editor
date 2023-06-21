import React, { useState } from "react";
import { Tabs } from "antd";
import T8tUplod from "src/components/t8t-upload";
import PictureGallery from "./picture-gallery";
import styles from "./style.module.less";
import { uploadMaterial } from "src/api/material";
import type { UploadResponse } from "src/components/t8t-upload/api";
import { EContentType, EPicRule } from "src/types/enum";
import useMaterialList from "src/hooks/useMaterialList";

const EditPane: React.FC = () => {
  const [picRule, setPicRule] = useState<EPicRule>(EPicRule.Horizontal);
  const { rows, refetch } = useMaterialList({
    page: 1,
    contentType: EContentType.IMAGE,
    pictureRule: picRule,
  });

  const onChange = (key: string) => {
    setPicRule(key as EPicRule);
  };

  const onUploadSuccess = (result: UploadResponse["result"]) => {
    uploadMaterial({
      contentUrl: result.url,
      contentType: EContentType.IMAGE,
      pictureRule: picRule,
    }).then(res => {
      res && refetch();
    });
  };

  return (
    <div className={styles.editpane}>
      <div className={styles.upload__section}>
        <T8tUplod
          className={styles.upload}
          format={["jpeg", "jpg", "png"]}
          onUploadSuccess={onUploadSuccess}
        />
      </div>
      <Tabs
        onChange={onChange}
        className={styles.gallery__tabs}
        tabBarGutter={12}
        defaultActiveKey={EPicRule.Horizontal}
        items={[
          {
            key: EPicRule.Horizontal,
            label: `横屏`,
            children: <PictureGallery data={rows} />,
          },
          {
            key: EPicRule.Vertical,
            label: `竖屏`,
            children: <PictureGallery data={rows} />,
          },
        ]}
      />
    </div>
  );
};

const BgEdit: React.FC = () => (
  <Tabs
    defaultActiveKey="editpane"
    tabBarGutter={0}
    className={styles.bg__edit__tabs}
    items={[
      {
        key: "editpane",
        label: `编辑`,
        children: <EditPane />,
      },
    ]}
  />
);

export default BgEdit;
