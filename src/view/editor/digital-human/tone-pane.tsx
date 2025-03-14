import React, { useState } from "react";
import { Col, Row } from "antd";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { fetchDubList } from "src/api/digitalHuman";
import { useWatchDraftData } from "src/hooks/useDraft";
import AudioPlayer from "../music-edit/audio";
import InfiniteScroll from "react-infinite-scroll-component";
import { useFetchList } from "src/hooks/useFetchList";
import { useDigitalManVoice } from "src/hooks/useMaterialMap";
import { EndMessage, Loading } from "src/components/customize";
import type { TToneItem } from "src/types/api";

type TTonePane = {
  onSelectTone?: (p: Partial<TToneItem>) => void;
};

const TonePane: React.FC<TTonePane> = props => {
  const [activeKey, setActiveKey] = useState<number>();
  const [timbreUrl, setTimbreUrl] = useState<TToneItem["timbreUrl"]>();
  const [, setDigitalManVoice] = useDigitalManVoice();

  const { rows, total, next } = useFetchList<TToneItem>(fetchDubList, {
    page: 1,
  });

  useWatchDraftData(newVal => {
    if (newVal && newVal.speechSynthesisParam) {
      setActiveKey(newVal.speechSynthesisParam.timbreId);
      props.onSelectTone && props.onSelectTone(newVal.speechSynthesisParam);
    }
  });

  const onChooseTone = (item: TToneItem) => {
    setActiveKey(item.timbreId);
    setTimbreUrl(item.timbreUrl);
    props.onSelectTone && props.onSelectTone(item);
    setDigitalManVoice({
      timbreId: item?.timbreId,
      toneId: item?.toneId,
    });
  };

  return (
    <div className={styles.tone__pane} id="tonePane">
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
              <Col className="gutter-row" span={8} key={item.timbreId}>
                <div
                  className={classNames([styles.tone__items, activeKey === item.timbreId ? styles.active : null])}
                  onClick={() => onChooseTone(item)}
                >
                  <img src={item.timbreLogoImg} />
                  <div>
                    <div className={styles.tone__items__nickname}>{item.timbreName}</div>
                    <span className={styles.tone__items__sex}>{item.timbreDesc}</span>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        ) : null}
      </InfiniteScroll>
      {timbreUrl ? <AudioPlayer src={timbreUrl} autoPlay style={{ display: "none" }} /> : null}
    </div>
  );
};

export default TonePane;
