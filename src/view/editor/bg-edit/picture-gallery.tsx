import React, { forwardRef, useImperativeHandle, useState } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { EMaterialType, IBackground } from "src/types/materialType";
import { useWatchDraftData } from "src/hooks/useDraft";
import { useBackground } from "src/hooks/useMaterialMap";
import { Col, Row, Skeleton } from "antd";
import InfiniteScroll from "react-infinite-scroll-component";
import type { EPicRule } from "src/types/enum";
import { EContentType } from "src/types/enum";
import { EndMessage, Loading } from "src/components/customize";
import { useFetchList } from "src/hooks/useFetchList";
import { fetchMaterialList } from "src/api/material";

type TPictureGalleryProps = {
  picRule: EPicRule;
};

export type TRef = {
  refetch: () => void;
};

const PictureGallery: React.ForwardRefRenderFunction<TRef, TPictureGalleryProps> = (
  { picRule },
  ref,
) => {
  const [activeKey, setActiveKey] = useState<number>();
  const [, setBackground] = useBackground();

  const { rows, total, refetch, next } = useFetchList(fetchMaterialList, {
    page: 1,
    contentType: EContentType.IMAGE,
    pictureRule: picRule,
  });

  useWatchDraftData(newVal => {
    if (newVal && newVal.pictureResourceList) {
      setActiveKey(newVal.pictureResourceList[0].resourceId);
    }
  });

  useImperativeHandle(ref, () => {
    return {
      refetch,
    };
  });

  const onChooseImg = (image: any) => {
    setActiveKey(image.id);
    const bcakground: IBackground = {
      id: image.id,
      type: EMaterialType.PICTURE,
      url: image.contentUrl,
    };
    setBackground(bcakground);
  };

  return (
    <div className={styles.picture__gallery} id={"pictureGallery" + picRule}>
      <InfiniteScroll
        dataLength={rows.length}
        next={next}
        hasMore={rows.length < total}
        loader={total === Infinity ? <Loading /> : <Skeleton.Image active />}
        endMessage={<EndMessage len={rows.length} />}
        scrollableTarget={"pictureGallery" + picRule}
        style={{ overflow: "hidden" }}
      >
        <Row gutter={8}>
          {rows.map(image => (
            <Col
              className="gutter-row"
              span={5}
              key={image.id}
              style={{
                maxWidth: "20%",
                flex: "0 0 20%",
              }}
            >
              <div
                className={classNames([
                  styles.thumb,
                  activeKey === image.id ? styles.active : null,
                ])}
              >
                <img loading="lazy" src={image.contentUrl} onClick={() => onChooseImg(image)} />
              </div>
            </Col>
          ))}
        </Row>
      </InfiniteScroll>
    </div>
  );
};

export default forwardRef(PictureGallery);
