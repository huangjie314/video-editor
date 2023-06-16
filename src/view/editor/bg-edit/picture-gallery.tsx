import React from "react";
import styles from "./style.module.less";
import { useState } from "react";
import { classNames } from "utils/utils";
import { EMaterialType, IBackground } from "src/types/materialType";
import { useAppDispatch } from "src/hooks/hooks";
import { setBackgoundMaterial } from "src/store/modules/player";

type TPictureGalleryProps = {
  data: Array<any>;
};

const PictureGallery: React.FC<TPictureGalleryProps> = props => {
  console.log("PictureGallery render");
  const [activeKey, setActiveKey] = useState<number>();
  const dispatch = useAppDispatch();

  const onChooseImg = (image: any) => {
    setActiveKey(image.id);
    const bcakground: IBackground = {
      type: EMaterialType.PICTURE,
      url: image.contentUrl,
    };
    dispatch(setBackgoundMaterial(bcakground));
  };

  return (
    <>
      <div className={styles.picture__gallery}>
        {props.data.map(image => (
          <div
            className={classNames([styles.thumb, activeKey === image.id ? styles.active : null])}
            key={image.id}
          >
            <img src={image.contentUrl} onClick={() => onChooseImg(image)} />
          </div>
        ))}
      </div>
    </>
  );
};

export default PictureGallery;
