import React from "react";
import { Col } from "antd";
import { classNames } from "src/utils/utils";
import styles from "../style.module.less";
import { DeleteFilled } from "@ant-design/icons";
import { useBackground } from "src/hooks/useMaterialMap";
import type { IBackground } from "src/types/materialType";
import { EMaterialType } from "src/types/materialType";
import { deleteMaterial } from "src/api/material";

const ImageList: React.FC<{
  activeKey?: number;
  setActiveKey?: (key: number) => void;
  data: Record<string, any>[];
  canDelete?: boolean;
  onDeleteItem?: (index: number) => void;
}> = ({ data, canDelete, onDeleteItem, activeKey, setActiveKey = () => {} }) => {
  const [, setBackground] = useBackground();

  const handleChooseImg = (image: Record<string, any>) => {
    setActiveKey(image.id);
    const bcakground: IBackground = {
      id: image.id,
      type: EMaterialType.PICTURE,
      url: image.contentUrl,
    };
    setBackground(bcakground);
  };

  const handleDelete = (e: React.SyntheticEvent, id: number, index: number) => {
    e.stopPropagation();
    deleteMaterial(id).then(res => {
      if (res) {
        onDeleteItem && onDeleteItem(index);
      }
    });
  };

  return (
    <>
      {data.map((image, index) => (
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
            className={classNames([styles.thumb, activeKey === image.id ? styles.active : null])}
          >
            <img loading="lazy" src={image.contentUrl} onClick={() => handleChooseImg(image)} />
            {canDelete && (
              <div
                className={styles.icon__delete}
                onClick={evt => {
                  handleDelete(evt, image.id, index);
                }}
              >
                <DeleteFilled />
              </div>
            )}
          </div>
        </Col>
      ))}
    </>
  );
};

export default ImageList;
