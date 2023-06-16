import React, { useState } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { Col, Row } from "antd";

type TMusicListProps = {
  data: Array<any>;
};

const MusicList: React.FC<TMusicListProps> = props => {
  console.log("MusicList render");

  const [activeKey, setActiveKey] = useState<number>();

  const onClick = (index: number) => {
    setActiveKey(index);
  };

  return (
    <>
      <div className={styles.music__list}>
        <Row gutter={16}>
          {props.data.map(item => (
            <Col className="gutter-row" span={12} key={item.id}>
              <div className={styles.music__item} onClick={() => onClick(item.id)}>
                <div
                  className={classNames([
                    styles.music__cover,
                    activeKey === item.id ? styles.active : null,
                  ])}
                >
                  <div className={styles.disc__img}></div>
                </div>
                <p className={styles.music__title}>
                  音效音频音效音频-音效01音效音频音效音频-音效01
                </p>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    </>
  );
};

export default MusicList;
