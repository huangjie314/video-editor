import React from "react";
import styles from "../style.module.less";
import { Modal } from "antd";

const VideoPreview: React.FC<{
  src: string;
  open: boolean;
  toggle: () => void;
  onOk: () => void;
}> = ({ src, open, toggle, onOk }) => {
  return (
    <Modal
      className={styles.video__preview__modal}
      title="选择素材视频"
      destroyOnClose
      closable={false}
      open={open}
      onOk={onOk}
      onCancel={toggle}
    >
      <div className={styles.video__wrapper}>
        <video
          width="50%"
          src={src}
          preload="metadata"
          controls
          style={{ objectFit: "cover", maxHeight: "100%" }}
        />
      </div>
    </Modal>
  );
};

export default VideoPreview;
