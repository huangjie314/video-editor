import React, { useState, useRef } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { Col, Row } from "antd";
import AudioPlayer from "./audio";
import { useBackgroundMusic } from "src/hooks/useMaterialMap";
import { IBackgroundMusic } from "src/types/materialType";
import { useWatchDraftData } from "src/hooks/useDraft";

type TMusicListProps = {
  data: Array<any>;
};

const MusicList: React.FC<TMusicListProps> = props => {
  const audioRefList = useRef<HTMLAudioElement[]>([]);
  const [activeKey, setActiveKey] = useState<number>();
  const [, setBackgroundMusic] = useBackgroundMusic();
  const curPlayingAudio = useRef<HTMLAudioElement>();

  useWatchDraftData(newVal => {
    if (newVal && newVal.backgroundMusicParam) {
      setActiveKey(newVal.backgroundMusicParam.resourceId);
    }
  });

  const bindAudioRef = (index: number) => (r: HTMLAudioElement) => {
    audioRefList.current[index] = r;
  };

  const onClick = (item: any, index: number) => {
    setActiveKey(item.id);
    const clickedAudio = audioRefList.current[index];
    if (clickedAudio.paused) {
      curPlayingAudio.current?.pause();
      clickedAudio.play();
    } else {
      clickedAudio.pause();
    }
    curPlayingAudio.current = clickedAudio;

    (setBackgroundMusic as (music: IBackgroundMusic) => void)({
      id: item.id,
      url: item.contentUrl,
    });
  };

  return (
    <>
      <div className={styles.music__list}>
        <Row gutter={16}>
          {props.data.map((item, index) => (
            <Col className="gutter-row" span={12} key={item.id}>
              <div className={styles.music__item} onClick={() => onClick(item, index)}>
                <div
                  className={classNames([
                    styles.music__cover,
                    activeKey === item.id ? styles.active : null,
                  ])}
                >
                  <div className={styles.disc__img}></div>
                  <AudioPlayer
                    ref={bindAudioRef(index)}
                    className={styles.audio}
                    src={item.contentUrl}
                  />
                </div>
                <p className={styles.music__title}>{item.contentName}</p>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    </>
  );
};

export default MusicList;
