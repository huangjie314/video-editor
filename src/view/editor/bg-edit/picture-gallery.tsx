import React from "react";
import styles from "./style.module.less";
import { useState } from "react";
import { classNames } from "utils/utils";
import { EMaterialType, IBackground } from "src/types/materialType";
import { useAppDispatch } from "src/hooks/hooks";
import { setBackgoundMaterial } from "src/store/modules/player";
import { useDraftData } from "src/hooks/useDraft";
import useWatch from "src/hooks/useWatch";

type TPictureGalleryProps = {
  data: Array<any>;
};

const PictureGallery: React.FC<TPictureGalleryProps> = props => {
  const [activeKey, setActiveKey] = useState<number>();
  const dispatch = useAppDispatch();
  const [draftData] = useDraftData();

  useWatch(
    draftData,
    newVal => {
      if (newVal && newVal.pictureResourceList) {
        setActiveKey(draftData.pictureResourceList[0].resourceId);
      }
    },
    { immediate: true },
  );

  const onChooseImg = (image: any) => {
    setActiveKey(image.id);
    const bcakground: IBackground = {
      id: image.id,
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
