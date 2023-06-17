import React, { useState, useRef } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { Col, Row } from "antd";
// import AudioPlayer from 'react-audio-player';
import AudioPlayer from './audio'

type TMusicListProps = {
  data: Array<any>;
};

const MusicList: React.FC<TMusicListProps> = props => {
  console.log("MusicList render");
  const audioRefList = useRef<any[]>([]);

  const [activeKey, setActiveKey] = useState<number>();

  const bindAudioRef = (index: number) => (r: any) => {
    audioRefList.current[index] =r;
  }
  
  const onClick = (id: number, index: number) => {
    setActiveKey(id);
    console.log(audioRefList);
    console.log(audioRefList.current[index].audioEl.current?.play())
    // audioRefList.current[index].audioEl.play();
  };

  const onLoadedMetadata = (e: any) => {
    console.log(e);
  }

  const onPlay = (e) => {
    console.log(e);
    // console.log(audioRefList);
    // audioRef.current.audioEl.current.play();
    // audioRef.current.pause();
    // audioRef.current.load();
  }

  const onTimeUpdate = (e) => {
    console.log('onTimeUpdate', e);
  }
  

  return (
    <>
      <div className={styles.music__list}>
        <Row gutter={16}>
          {props.data.map((item, index) => (
            <Col className="gutter-row" span={12} key={item.id}>
              <div className={styles.music__item} onClick={() => onClick(item.id, index)}>
                <div
                  className={classNames([
                    styles.music__cover,
                    activeKey === item.id ? styles.active : null,
                  ])}
                >
                  <div className={styles.disc__img}></div>
                  <AudioPlayer className={styles.audio} src={item.contentUrl} />
                  {/* <audio
                    src={item.contentUrl}
                    controls={true}
                    autoPlay={false}
                    // ref={ele => { console.log(11); audioRef.current[index] = ele! }}
                    ref={bindAudioRef(index)}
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
