import React, { useRef } from "react";
import { Tabs } from "antd";
import T8tUplod from "src/components/t8t-upload";
import styles from "./style.module.less";
import MusicList from "./music-list";
import { uploadMaterial } from "src/api/material";
import type { UploadResponse } from "src/components/t8t-upload/api";
import { EContentType } from "src/types/enum";
import { BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { TRef } from "./music-list";

const EidtPane: React.FC = () => {
  const musicListRef = useRef<TRef>();

  const onUploadSuccess = (result: UploadResponse["result"], rawFile: File) => {
    uploadMaterial({
      contentName: rawFile.name,
      contentUrl: result.url,
      contentType: EContentType.MUSIC,
    }).then(() => {
      musicListRef.current?.refetch();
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
      <MusicList ref={musicListRef} />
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
