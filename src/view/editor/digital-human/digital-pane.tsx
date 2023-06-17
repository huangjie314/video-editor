import React, { useState } from "react";
import { classNames } from "utils/utils";
import styles from "./style.module.less";
import { Col, Row } from "antd";
import { useMount } from "ahooks";
import { fetchDigitalHumanList } from "src/api/digital-human";

const DigitalPane: React.FC = () => {
  const [activeKey, setActiveKey] = useState<number>();
  const [rows, setRows] = useState<Record<string, any>[]>([]);

  useMount(() => {
    fetchDigitalHumanList(1).then(res => {
      setRows(res ? res.rows : []);
    });
  });

  const onChooseDigital = (id: number) => {
    setActiveKey(id);
  };

  return (
    <div className={styles.digital__pane}>
      <Row gutter={8}>
        {rows.map(item => (
          <Col className="gutter-row" span={8} key={item.digitalHumanId}>
            <div
              className={classNames([
                styles.digital__items,
                activeKey === item.digitalHumanId ? styles.active : null,
              ])}
              onClick={() => onChooseDigital(item.digitalHumanId)}
            >
              <img src={item.anchorHeadImg} />
              <span className={styles.digital__items__nickname}>{item.anchorName}</span>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default DigitalPane;
