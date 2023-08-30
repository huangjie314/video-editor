import { useState, forwardRef, useImperativeHandle } from "react";
import styles from "./style.module.less";
import { classNames, secondToTime } from "utils/utils";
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
import { fetchUserMaterialList } from "src/api/material";

export type TRef = {
  refetch: () => void;
};

const MusicList = forwardRef<TRef | undefined>((props, ref) => {
  const [activeKey, setActiveKey] = useState<number>();
  const [musicUrl, setMusicUrl] = useState<string>();
  const [, setBackgroundMusic] = useBackgroundMusic();

  const { rows, total, refetch, next } = useFetchList(fetchUserMaterialList, {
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

  const handleClick = (item: any) => {
    let payload: IBackgroundMusic;
    if (activeKey === item.id) {
      setActiveKey(undefined);
      setMusicUrl("");
      payload = {
        id: 0,
        url: "",
      };
    } else {
      setMusicUrl(item.contentUrl);
      setActiveKey(item.id);
      payload = {
        id: item.id,
        url: item.contentUrl,
      };
    }
    setBackgroundMusic(payload);
  };

  return (
    <div className={styles.music__list} id="musicListContainer">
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
        scrollableTarget="musicListContainer"
        style={{ overflow: "hidden" }}
      >
        <Row gutter={16}>
          {rows.map(item => (
            <Col className="gutter-row" span={8} key={item.id}>
              <div className={styles.music__item} onClick={() => handleClick(item)}>
                <div
                  className={classNames([
                    styles.music__cover,
                    activeKey === item.id ? styles.active : null,
                  ])}
                >
                  <div className={styles.disc__img}></div>
                  {item.contentDuration ? (
                    <div className={styles.duration}>{secondToTime(item.contentDuration)}</div>
                  ) : (
                    // 兼容老方案显示时长
                    <AudioPlayer className={styles.audio} src={item.contentUrl} />
                  )}
                </div>
                <p className={styles.music__title}>{item.contentName}</p>
              </div>
            </Col>
          ))}
        </Row>
      </InfiniteScroll>
      {musicUrl ? <AudioPlayer src={musicUrl} autoPlay style={{ display: "none" }} /> : null}
    </div>
  );
});

export default MusicList;
