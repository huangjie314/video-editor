import type React from "react";
import { useRef } from "react";
import T8tUplod from "src/components/t8t-upload";
import styles from "./style.module.less";
import MusicList from "./music-list";
import { uploadMaterial } from "src/api/material";
import type { UploadResponse } from "src/components/t8t-upload/api";
import { EContentType } from "src/types/enum";
import { BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { TRef } from "./music-list";
import { getAudioDuration } from "src/utils/utils";
import CMaterialPanel from "../components/c-material-panel";

const EditPane: React.FC = () => {
  const musicListRef = useRef<TRef>();

  const handleUploadSuccess = async (result: UploadResponse["result"], rawFile: File) => {
    const tempUrl = URL.createObjectURL(rawFile);
    const audioInfo = await getAudioDuration(tempUrl);
    URL.revokeObjectURL(tempUrl);
    uploadMaterial({
      contentName: rawFile.name,
      contentUrl: result.url,
      contentType: EContentType.MUSIC,
      contentDuration: audioInfo?.duration,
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
          accept="audio/*"
          onUploadSuccess={handleUploadSuccess}
          bizId={BIZ_ID_TYPE.VIDEO}
        />
      </div>
      <MusicList ref={musicListRef} />
    </div>
  );
};

const BgEdit: React.FC = () => (
  <CMaterialPanel
    defaultActiveKey="editpane"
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
