import React, { useRef } from "react";
import { Col } from "antd";
import { classNames, secondToTime } from "src/utils/utils";
import styles from "../style.module.less";
import { DeleteFilled } from "@ant-design/icons";
import { useBackground } from "src/hooks/useMaterialMap";
import { EMaterialType } from "src/types/materialType";
import { deleteMaterial } from "src/api/material";
import VideoPreview from "./video-preview";
import { useToggle } from "ahooks";

const VideoList: React.FC<{
  activeKey?: number;
  setActiveKey?: (key: number) => void;
  data: Record<string, any>[];
  canDelete?: boolean;
  onDeleteItem?: (index: number) => void;
}> = ({ data, canDelete, onDeleteItem, activeKey, setActiveKey = () => {} }) => {
  const [, setBackground] = useBackground();
  const [open, { toggle }] = useToggle(false);
  const cache = useRef<Record<string, any>>();

  const handleChooseVideo = (video: object) => {
    toggle();
    cache.current = video;
  };

  const handleDelete = (e: React.SyntheticEvent, id: number, index: number) => {
    e.stopPropagation();
    deleteMaterial(id).then(res => {
      if (res) {
        onDeleteItem && onDeleteItem(index);
      }
    });
  };

  const handlePreviewOkBtn = () => {
    const { id, contentUrl } = cache.current || {};
    toggle();
    setActiveKey(id);
    setBackground({
      id: id,
      type: EMaterialType.VIDEO,
      url: contentUrl,
    });
  };

  return (
    <>
      {data.map((video, index) => (
        <Col className="gutter-row" span={6} key={video.id}>
          <div
            className={classNames([styles.thumb, activeKey === video.id ? styles.active : null])}
            onClick={() => handleChooseVideo(video)}
          >
            <div className={styles.video__thumb}>
              <img loading="lazy" src={video.contentCover} />
              <span className={styles.duration}>{secondToTime(video.contentDuration)}</span>
            </div>
            <div className={styles.video__name}>{video.contentName}</div>
            {canDelete && (
              <div
                className={styles.icon__delete}
                onClick={evt => {
                  handleDelete(evt, video.id, index);
                }}
              >
                <DeleteFilled />
              </div>
            )}
          </div>
        </Col>
      ))}
      <VideoPreview
        open={open}
        toggle={toggle}
        src={cache.current?.contentUrl}
        onOk={handlePreviewOkBtn}
      />
    </>
  );
};

export default VideoList;
