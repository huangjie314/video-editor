import React, { useState } from "react";
import { classNames } from "utils/utils";
import styles from "./style.module.less";
import { Col, Row } from "antd";
import { useMount } from "ahooks";
import { fetchDigitalHumanList } from "src/api/digital-human";
import { useDigitalMan } from "src/hooks/useMaterialMap";
import Customize from "src/components/customize";
import { useWatchDraftData } from "src/hooks/useDraft";

const DigitalPane: React.FC = () => {
  const [activeKey, setActiveKey] = useState<string>();
  const [rows, setRows] = useState<Record<string, any>[]>([]);
  const [, setDigitalMan] = useDigitalMan();

  useMount(() => {
    fetchDigitalHumanList(1).then(res => {
      setRows(res ? res.rows : []);
    });
  });

  useWatchDraftData(newVal => {
    if (newVal && newVal.videoSynthesisParam) {
      console.log(newVal);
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
    <div className={styles.digital__pane}>
      {rows.length ? (
        <Row gutter={8}>
          {rows.map(item => (
            <Col className="gutter-row" span={8} key={item.digitalHumanId}>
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
      ) : (
        <Customize
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        />
      )}
    </div>
  );
};

export default DigitalPane;
