import React, { useState } from "react";
import { classNames } from "utils/utils";
import styles from "./style.module.less";
import { Col, Row } from "antd";
import { fetchDigitalHumanList } from "src/api/digital-human";
import { useDigitalMan } from "src/hooks/useMaterialMap";
import { useWatchDraftData } from "src/hooks/useDraft";
import { EndMessage, Loading } from "src/components/customize";
import { useFetchList } from "src/hooks/useFetchList";
import InfiniteScroll from "react-infinite-scroll-component";

const DigitalPane: React.FC = () => {
  const [activeKey, setActiveKey] = useState<string>();
  const [, setDigitalMan] = useDigitalMan();
  const { rows, total, next } = useFetchList(fetchDigitalHumanList, {
    page: 1,
  });

  useWatchDraftData(newVal => {
    if (newVal && newVal.videoSynthesisParam) {
      setActiveKey(newVal.videoSynthesisParam.digitalHumanId);
    }
  });

  const onChooseDigital = (item: any) => {
    setActiveKey(item.digitalHumanId);
    setDigitalMan({
      ...item,
      url: item.previewUrl,
    });
  };

  return (
    <div className={styles.digital__pane} id="digitalPane">
      <InfiniteScroll
        dataLength={rows.length}
        next={next}
        hasMore={rows.length < total}
        loader={<Loading />}
        endMessage={<EndMessage len={rows.length} customize />}
        scrollableTarget="tonePane"
        style={{ overflow: "hidden" }}
      >
        {rows.length ? (
          <Row gutter={8}>
            {rows.map(item => (
              <Col className="gutter-row" span={6} key={item.digitalHumanId}>
                <div
                  className={classNames([
                    styles.digital__items,
                    activeKey === item.digitalHumanId ? styles.active : null,
                  ])}
                  onClick={() => onChooseDigital(item)}
                >
                  <img src={item.anchorHeadImg} />
                  <span className={styles.digital__items__nickname}>{item.anchorName}</span>
                </div>
              </Col>
            ))}
          </Row>
        ) : null}
      </InfiniteScroll>
    </div>
  );
};

export default DigitalPane;
