import React from "react";
import styles from "./style.module.less";
import { useState } from "react";
import { classNames } from "utils/utils";

type TMusicListProps = {
  data: Array<any>;
};

const MusicList: React.FC<TMusicListProps> = props => {
  console.log("MusicList render");

  const [activeKey, setActiveKey] = useState<number>();

  const onChooseImg = (index: number) => {
    setActiveKey(index);
  };

  return (
    <>
      <div className={styles.picture__gallery}>
        {props.data.map(image => (
          <div
            className={classNames([styles.thumb, activeKey === image.id ? styles.active : null])}
            key={image.id}
          >
            <img src={image.contentUrl} onClick={() => onChooseImg(image.id)} />
          </div>
        ))}
      </div>
    </>
  );
};

export default MusicList;
