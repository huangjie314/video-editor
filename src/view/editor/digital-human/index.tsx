import React from "react";
import { Tabs } from "antd";
import type { TabsProps } from "antd";
import styles from "./style.module.less";
import { Col, Row } from "antd";
import { useState } from "react";
import { classNames } from "utils/utils";

const onChange = (key: string) => {
  console.log(key);
};

const digitalList = Array.from({ length: 9 }, (_, index) => ({
  id: index,
  name: "小雨" + index,
  src: new URL("src/assets/image/1.jpeg", import.meta.url).href,
}));

const dubList = Array.from({ length: 9 }, (_, index) => ({
  id: index,
  name: "小雨" + index,
  sex: "女生" + index,
  src: new URL("src/assets/image/1.jpeg", import.meta.url).href,
}));

const DigitalTabPane: React.FC = () => {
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
const DubTabPane: React.FC = () => {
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

const ContentPane = <div>11</div>;

const items: TabsProps["items"] = [
  {
    key: "1",
    label: `数字人`,
    children: <DigitalTabPane />,
  },
  {
    key: "2",
    label: `配音`,
    children: <DubTabPane />,
  },
  {
    key: "3",
    label: `内容`,
    children: ContentPane,
  },
];

const DigitalHuman: React.FC = () => (
  <Tabs
    defaultActiveKey="1"
    tabBarGutter={0}
    className={styles.digital_human_tabs}
    onChange={onChange}
    items={items}
  />
);

export default DigitalHuman;
