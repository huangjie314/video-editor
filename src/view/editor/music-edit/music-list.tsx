import React, { useState, useRef } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { Col, Row } from "antd";
import AudioPlayer from "./audio";
import { useBackgroundMusic } from "src/hooks/useMaterialMap";
import { IBackgroundMusic } from "src/types/materialType";

type TMusicListProps = {
  data: Array<any>;
};

const MusicList: React.FC<TMusicListProps> = props => {
  console.log("MusicList render");
  const audioRefList = useRef<HTMLAudioElement[]>([]);

  const [activeKey, setActiveKey] = useState<number>();
  const [, setBackgroundMusic] = useBackgroundMusic();
  const bindAudioRef = (index: number) => (r: any) => {
    audioRefList.current[index] = r;
  };

  const onClick = (item: any, index: number) => {
    setActiveKey(item.id);
    console.log(audioRefList);
    audioRefList.current[index].play();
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
                  {/* <audio
                    src={item.contentUrl}
                    controls={true}
                    autoPlay={false}
                    // ref={ele => { console.log(11); audioRef.current[index] = ele! }}
                    onLoadedMetadata={onLoadedMetadata}
                    onPlay={onPlay}
                    onTimeUpdate={onTimeUpdate}
                  /> */}
                </div>
                <p className={styles.music__title}>
                  音效音频音效音频-音效01音效音频音效音频-音效01
                </p>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    </>
  );
};

export default MusicList;
