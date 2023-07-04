import React, { useRef } from "react";
import { Tabs } from "antd";
import T8tUplod from "src/components/t8t-upload";
import PictureGallery from "./picture-gallery";
import styles from "./style.module.less";
import { uploadMaterial } from "src/api/material";
import type { UploadResponse } from "src/components/t8t-upload/api";
import { BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { EContentType, EPicRule } from "src/types/enum";
import type { TRef } from "./picture-gallery";

const EditPane: React.FC = () => {
  const picRule = useRef<EPicRule>(EPicRule.Horizontal);
  const horizontalRef = useRef<TRef>();
  const verticalRef = useRef<TRef>();

  const onChange = (key: string) => {
    picRule.current = key as EPicRule;
  };

  const onUploadSuccess = (result: UploadResponse["result"]) => {
    uploadMaterial({
      contentUrl: result.url,
      contentType: EContentType.IMAGE,
      pictureRule: picRule.current,
    }).then(() => {
      (picRule.current === EPicRule.Horizontal ? horizontalRef : verticalRef).current?.refetch();
    });
  };

  return (
    <div className={styles.editpane}>
      <div className={styles.upload__section}>
        <T8tUplod
          className={styles.upload}
          format={["jpeg", "jpg", "png", "gif"]}
          onUploadSuccess={onUploadSuccess}
          bizId={BIZ_ID_TYPE.VIDEO}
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
            children: <PictureGallery picRule={EPicRule.Horizontal} ref={horizontalRef} />,
          },
          {
            key: EPicRule.Vertical,
            label: `竖屏`,
            children: <PictureGallery picRule={EPicRule.Vertical} ref={verticalRef} />,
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
