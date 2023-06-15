import React, { useState } from "react";
import { classNames } from "utils/utils";
import styles from "./style.module.less";
import { Col, Row } from "antd";

const digitalList = Array.from({ length: 9 }, (_, index) => ({
  id: index,
  name: "小雨" + index,
  src: new URL("src/assets/image/1.jpeg", import.meta.url).href,
}));

const DigitalPane: React.FC = () => {
  const [activeKey, setActiveKey] = useState<number>();

  const onChooseDigital = (id: number) => {
    setActiveKey(id);
  };

  return (
    <div className={styles.digital__pane}>
      <Row gutter={8}>
        {digitalList.map(item => (
          <Col className="gutter-row" span={8} key={item.id}>
            <div
              className={classNames([
                styles.digital__items,
                activeKey === item.id ? styles.active : null,
              ])}
              onClick={() => onChooseDigital(item.id)}
            >
              <img src={item.src} />
              <span className={styles.digital__items__nickname}>{item.name}</span>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default DigitalPane;
