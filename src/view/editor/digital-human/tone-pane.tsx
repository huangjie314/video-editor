import { Col, Row } from "antd";
import React, { useState } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { useMount } from "ahooks";
import { fetchDubList } from "src/api/digital-human";
import type { TToneItem } from "src/types/api";
import Customize from "src/components/customize";
import { useWatchDraftData } from "src/hooks/useDraft";

type TTonePane = {
  onSelectTone?: (p: TToneItem) => void;
};

const TonePane: React.FC<TTonePane> = props => {
  const [activeKey, setActiveKey] = useState<number>();
  const [rows, setRows] = useState<TToneItem[]>([]);

  useMount(() => {
    fetchDubList(1).then(res => {
      setRows(res ? res.rows : []);
    });
  });

  useWatchDraftData(newVal => {
    if (newVal && newVal.speechSynthesisParam) {
      setActiveKey(newVal.speechSynthesisParam.timbreId);
      props.onSelectTone && props.onSelectTone(newVal.speechSynthesisParam);
    }
  });

  const onChooseTone = (item: TToneItem) => {
    setActiveKey(item.timbreId);
    props.onSelectTone && props.onSelectTone(item);
  };

  return (
    <div className={styles.dub__pane}>
      {rows.length ? (
        <Row gutter={8}>
          {rows.map(item => (
            <Col className="gutter-row" span={12} key={item.timbreId}>
              <div
                className={classNames([
                  styles.dub__items,
                  activeKey === item.timbreId ? styles.active : null,
                ])}
                onClick={() => onChooseTone(item)}
              >
                <img src={item.timbreLogoImg} />
                <div>
                  <div className={styles.dub__items__nickname}>{item.timbreName}</div>
                  <span className={styles.dub__items__sex}>{item.timbreDesc}</span>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      ) : (
        <Customize
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          image={new URL("src/assets/image/no-tone.png", import.meta.url).href}
          description="您还没有音色哦"
        />
      )}
    </div>
  );
};

export default TonePane;
