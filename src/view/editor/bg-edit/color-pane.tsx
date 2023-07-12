import React, { useState } from "react";
import styles from "./style.module.less";
import { useFetchList } from "src/hooks/useFetchList";
import { fetchCommonMaterialList } from "src/api/material";
import { EContentType } from "src/types/enum";
import { classNames } from "src/utils/utils";
import { Loading } from "src/components/customize";
import { EMaterialType, IBackground } from "src/types/materialType";
import { useBackground } from "src/hooks/useMaterialMap";
import { useWatchDraftData } from "src/hooks/useDraft";

const ColorPane: React.FC = () => {
  const [activeKey, setActiveKey] = useState<number>();
  const [, setBackground] = useBackground();
  const { rows, total } = useFetchList(fetchCommonMaterialList, {
    page: 1,
    size: 1000,
    contentType: EContentType.COLOR,
  });

  useWatchDraftData(newVal => {
    // TODO
    if (newVal && newVal.pictureResourceList) {
      setActiveKey(newVal.pictureResourceList[0].resourceId);
    }
  });

  const handleChooseColor = (color?: Record<string, any>) => {
    const background: IBackground = {
      id: color?.id,
      type: EMaterialType.COLOR,
      url: color?.contentUrl,
      color: color?.colorValue,
    };
    setBackground(background);
    setActiveKey(color?.id);
  };

  return (
    <div className={styles.color__pane}>
      <div
        className={classNames([styles.color__block, styles.none])}
        key="none"
        onClick={handleChooseColor}
      ></div>
      {total === Infinity ? <Loading /> : null}
      {rows.map(item => (
        <div
          onClick={() => handleChooseColor(item)}
          className={classNames([
            styles.color__block,
            activeKey === item.id ? styles.active : null,
          ])}
          key={item.id}
          style={{ backgroundColor: item.colorValue }}
        ></div>
      ))}
    </div>
  );
};

export default ColorPane;
