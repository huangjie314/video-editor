import { Col, Row } from "antd";
import React, { useState } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";

const dubList = Array.from({ length: 9 }, (_, index) => ({
  id: index,
  name: "小雨" + index,
  sex: "女生" + index,
  src: new URL("src/assets/image/1.jpeg", import.meta.url).href,
}));

const DubPane: React.FC = () => {
  const [activeKey, setActiveKey] = useState<number>();

  const onChooseDigital = (id: number) => {
    setActiveKey(id);
  };

  return (
    <div className={styles.dub__pane}>
      <Row gutter={8}>
        {dubList.map(item => (
          <Col className="gutter-row" span={12} key={item.id}>
            <div
              className={classNames([
                styles.dub__items,
                activeKey === item.id ? styles.active : null,
              ])}
              onClick={() => onChooseDigital(item.id)}
            >
              <img src={item.src} />
              <div>
                <div className={styles.dub__items__nickname}>{item.name}</div>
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
