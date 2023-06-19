import { Col, Row } from "antd";
import React, { useState } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { useMount } from "ahooks";
import { fetchDubList } from "src/api/digital-human";

const DubPane: React.FC = () => {
  const [activeKey, setActiveKey] = useState<number>();
  const [rows, setRows] = useState<Record<string, any>[]>([]);

  useMount(() => {
    fetchDubList(1).then(res => {
      setRows(res ? res.rows : []);
    });
  });

  const onChooseDigital = (id: number) => {
    setActiveKey(id);
  };

  return (
    <div className={styles.dub__pane}>
      <Row gutter={8}>
        {rows.map(item => (
          <Col className="gutter-row" span={12} key={item.toneId}>
            <div
              className={classNames([
                styles.dub__items,
                activeKey === item.toneId ? styles.active : null,
              ])}
              onClick={() => onChooseDigital(item.toneId)}
            >
              <img src={item.timbreUrl} />
              <div>
                <div className={styles.dub__items__nickname}>{item.timbreName}</div>
                <span className={styles.dub__items__sex}>{item.sex}</span>
              </div>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default DubPane;
