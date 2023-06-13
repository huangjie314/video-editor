import React from "react";
import styles from "./style.module.less";
import { useState } from "react";
import { classNames } from "utils/utils";

const imageList = [
  new URL("src/assets/image/1.jpeg", import.meta.url).href,
  new URL("src/assets/image/2.jpg", import.meta.url).href,
  new URL("src/assets/image/3.jpg", import.meta.url).href,
  new URL("src/assets/image/150.jpg", import.meta.url).href,
];

const PictureGallery: React.FC = () => {
  const [activeKey, setActiveKey] = useState<number>();

  const onChooseImg = (index: number) => {
    setActiveKey(index);
  };

  return (
    <>
      <div className={styles.picture__gallery}>
        {imageList.map((image, index) => {
          return (
            <div
              className={classNames([styles.thumb, activeKey === index ? styles.active : null])}
              key={index}
            >
              <img src={image} onClick={() => onChooseImg(index)} />
            </div>
          );
        })}
      </div>
    </>
  );
};

export default PictureGallery;
