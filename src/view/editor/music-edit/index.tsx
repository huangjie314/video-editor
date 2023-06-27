import React from "react";
import { Tabs } from "antd";
import T8tUplod from "src/components/t8t-upload";
import styles from "./style.module.less";
import MusicList from "./music-list";
import { uploadMaterial } from "src/api/material";
import type { UploadResponse } from "src/components/t8t-upload/api";
import { EContentType } from "src/types/enum";
import useMaterialList from "src/hooks/useMaterialList";
import { BIZ_ID_TYPE } from "@to8to/oss-uploader";

const EidtPane: React.FC = () => {
  const { rows, refetch } = useMaterialList({
    page: 1,
    contentType: EContentType.MUSIC,
  });

  const onUploadSuccess = (result: UploadResponse["result"], filename: string) => {
    uploadMaterial({
      contentName: filename,
      contentUrl: result.url,
      contentType: EContentType.MUSIC,
    }).then(res => {
      res && refetch();
    });
  };

  return (
    <div className={styles.music__edit__pane}>
      <div className={styles.upload__section}>
        <T8tUplod
          className={styles.upload}
          format={["mp3"]}
          onUploadSuccess={onUploadSuccess}
          bizId={BIZ_ID_TYPE.VIDEO}
        />
      </div>
      <MusicList data={rows} />
    </div>
  );
};

const BgEdit: React.FC = () => (
  <Tabs
    defaultActiveKey="editpane"
    tabBarGutter={0}
    className={styles.music__edit__tabs}
    items={[
      {
        key: "editpane",
        label: `编辑`,
        children: <EidtPane />,
      },
    ]}
  />
);

export default BgEdit;
