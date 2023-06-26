import React, { useRef } from "react";
import { Tabs } from "antd";
import T8tUplod from "src/components/t8t-upload";
import PictureGallery from "./picture-gallery";
import styles from "./style.module.less";
import { uploadMaterial } from "src/api/material";
import type { UploadResponse } from "src/components/t8t-upload/api";
import { EContentType, EPicRule } from "src/types/enum";
import useMaterialList from "src/hooks/useMaterialList";

const EditPane: React.FC = () => {
  const picRule = useRef<EPicRule>(EPicRule.Horizontal);
  const { rows: horizontalRows, refetch: refetch0 } = useMaterialList({
    page: 1,
    contentType: EContentType.IMAGE,
    pictureRule: EPicRule.Horizontal,
  });

  const { rows: verticalRows, refetch: refetch1 } = useMaterialList({
    page: 1,
    contentType: EContentType.IMAGE,
    pictureRule: EPicRule.Vertical,
  });

  const onChange = (key: string) => {
    picRule.current = key as EPicRule;
  };

  const onUploadSuccess = (result: UploadResponse["result"]) => {
    uploadMaterial({
      contentUrl: result.url,
      contentType: EContentType.IMAGE,
      pictureRule: picRule.current,
    }).then(res => {
      res && (picRule.current === EPicRule.Horizontal ? refetch0() : refetch1());
    });
  };

  return (
    <div className={styles.editpane}>
      <div className={styles.upload__section}>
        <T8tUplod
          className={styles.upload}
          format={["jpeg", "jpg", "png", "gif"]}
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
            children: <PictureGallery data={horizontalRows} />,
          },
          {
            key: EPicRule.Vertical,
            label: `竖屏`,
            children: <PictureGallery data={verticalRows} />,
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
