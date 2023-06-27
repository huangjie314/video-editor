import React from "react";
import styles from "./style.module.less";
import { useState } from "react";
import { classNames } from "utils/utils";
import { EMaterialType, IBackground } from "src/types/materialType";
import { useDraftData, useWatchDraftData } from "src/hooks/useDraft";
import { useBackground } from "src/hooks/useMaterialMap";
import { Col, Row } from "antd";

type TPictureGalleryProps = {
  data: Array<any>;
};

const PictureGallery: React.FC<TPictureGalleryProps> = props => {
  const [activeKey, setActiveKey] = useState<number>();
  const [draftData] = useDraftData();
  const [, setBackground] = useBackground();

  useWatchDraftData(newVal => {
    if (newVal && newVal.pictureResourceList) {
      setActiveKey(draftData.pictureResourceList[0].resourceId);
    }
  });

  const onChooseImg = (image: any) => {
    setActiveKey(image.id);
    const bcakground: IBackground = {
      id: image.id,
      type: EMaterialType.PICTURE,
      url: image.contentUrl,
    };
    setBackground(bcakground);
  };

  return (
    <>
      <div className={styles.picture__gallery}>
        <Row gutter={8}>
          {props.data.map(image => (
            <Col
              className="gutter-row"
              span={5}
              key={image.id}
              style={{
                maxWidth: "20%",
                flex: "0 0 20%",
              }}
            >
              <div
                className={classNames([
                  styles.thumb,
                  activeKey === image.id ? styles.active : null,
                ])}
              >
                <img src={image.contentUrl} onClick={() => onChooseImg(image)} />
              </div>
            </Col>
          ))}
        </Row>
      </div>
    </>
  );
};

export default PictureGallery;
