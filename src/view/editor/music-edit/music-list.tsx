import React, { useState, useRef, forwardRef, useImperativeHandle } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { Col, Row, Skeleton } from "antd";
import InfiniteScroll from "react-infinite-scroll-component";
import AudioPlayer from "./audio";
import { useBackgroundMusic } from "src/hooks/useMaterialMap";
import type { IBackgroundMusic } from "src/types/materialType";
import { useWatchDraftData } from "src/hooks/useDraft";
import { useFetchList } from "src/hooks/useFetchList";
import { EContentType } from "src/types/enum";
import { LoadingOutlined } from "@ant-design/icons";
import { EndMessage, Loading } from "src/components/customize";
import { fetchMaterialList } from "src/api/material";

export type TRef = {
  refetch: () => void;
};

const MusicList: React.ForwardRefRenderFunction<TRef> = (props, ref) => {
  const audioRefList = useRef<HTMLAudioElement[]>([]);
  const [activeKey, setActiveKey] = useState<number>();
  const [, setBackgroundMusic] = useBackgroundMusic();
  const curPlayingAudio = useRef<HTMLAudioElement>();

  const { rows, total, refetch, next } = useFetchList(fetchMaterialList, {
    page: 1,
    contentType: EContentType.MUSIC,
  });

  useWatchDraftData(newVal => {
    if (newVal && newVal.backgroundMusicParam) {
      setActiveKey(newVal.backgroundMusicParam.resourceId);
    }
  });

  useImperativeHandle(ref, () => {
    return {
      refetch,
    };
  });

  const bindAudioRef = (index: number) => (r: HTMLAudioElement) => {
    audioRefList.current[index] = r;
  };

  const onClick = (item: any, index: number) => {
    const clickedAudio = audioRefList.current[index];
    let payload: IBackgroundMusic;
    if (activeKey === item.id) {
      setActiveKey(undefined);
      clickedAudio.pause();
      payload = {
        id: 0,
        url: "",
      };
    } else {
      setActiveKey(item.id);
      curPlayingAudio.current?.pause();
      clickedAudio.play();
      payload = {
        id: item.id,
        url: item.contentUrl,
      };
    }
    curPlayingAudio.current = clickedAudio;
    setBackgroundMusic(payload);
  };

  return (
    <div className={styles.music__list} id="musicListId">
      <InfiniteScroll
        dataLength={rows.length}
        next={next}
        hasMore={rows.length < total}
        loader={
          total === Infinity ? (
            <Loading />
          ) : (
            <Skeleton.Node active>
              <LoadingOutlined style={{ fontSize: 40, color: "#bfbfbf" }} />
            </Skeleton.Node>
          )
        }
        endMessage={<EndMessage len={rows.length} />}
        scrollableTarget="musicListId"
        style={{ overflowX: "hidden" }}
      >
        <Row gutter={16}>
          {rows.map((item, index) => (
            <Col className="gutter-row" span={8} key={item.id}>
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
      </InfiniteScroll>
    </div>
  );
};

export default forwardRef(MusicList);
