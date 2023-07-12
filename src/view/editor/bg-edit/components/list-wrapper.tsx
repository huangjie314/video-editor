import React from "react";
import styles from "../style.module.less";
import { Row, Skeleton } from "antd";
import InfiniteScroll from "react-infinite-scroll-component";
import type { EPicRule } from "src/types/enum";
import { EContentType } from "src/types/enum";
import { EndMessage, Loading } from "src/components/customize";
import { useFetchList } from "src/hooks/useFetchList";
import { fetchCommonMaterialList } from "src/api/material";
import ImageList from "./image-list";
import VideoList from "./video-list";

type TPictureGalleryProps = {
  picRule: EPicRule;
  contentType: EContentType;
  scrollableTarget: string;
  activeKey?: number;
  setActiveKey?: (key: number) => void;
};

const ListWrapper: React.FC<TPictureGalleryProps> = ({
  picRule,
  contentType,
  scrollableTarget,
  activeKey,
  setActiveKey,
}) => {
  const { rows, total, next } = useFetchList(fetchCommonMaterialList, {
    page: 1,
    contentType,
    pictureRule: picRule,
  });

  return (
    <div className={styles.list__wrapper}>
      <InfiniteScroll
        dataLength={rows.length}
        next={next}
        hasMore={rows.length < total}
        loader={total === Infinity ? <Loading /> : <Skeleton.Image active />}
        endMessage={<EndMessage len={rows.length} />}
        scrollableTarget={scrollableTarget}
        style={{ overflow: "hidden" }}
      >
        <Row gutter={8}>
          {contentType === EContentType.IMAGE ? (
            <ImageList data={rows} activeKey={activeKey} setActiveKey={setActiveKey} />
          ) : (
            <VideoList data={rows} activeKey={activeKey} setActiveKey={setActiveKey} />
          )}
        </Row>
      </InfiniteScroll>
    </div>
  );
};

export default ListWrapper;
