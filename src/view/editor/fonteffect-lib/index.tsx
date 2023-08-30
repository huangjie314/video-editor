import type React from "react";
import { useState } from "react";
import styles from "./style.module.less";
import { Loading } from "src/components/customize";
import { useWatchDraftData } from "src/hooks/useDraft";
import { useFetchList } from "src/hooks/useFetchList";
import { fetchCommonMaterialList } from "src/api/material";
import { classNames, uuid } from "src/utils/utils";
import { EContentType } from "src/types/enum";
import CMaterialPanel from "../components/c-material-panel";
import { useAddText } from "src/hooks/useMaterialMap";
import { RootState } from "src/store";
import { useAppSelector } from "src/hooks/hooks";
import { EMaterialType } from "src/types/materialType";
import { MAX__FONTEFFECT } from "src/config/material";

const FonteffectList: React.FC = () => {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const [activeKey, setActiveKey] = useState<number>();
  const addText = useAddText();
  const { rows, total } = useFetchList(fetchCommonMaterialList, {
    page: 1,
    contentType: EContentType.FONTEFFECT,
  });

  useWatchDraftData(newVal => {
    // TODO
    if (newVal && newVal.pictureResourceList) {
      // setActiveKey(newVal.pictureResourceList[0].resourceId);
    }
  });

  const handleChooseItem = (item: Record<string, any>) => {
    setActiveKey(item.id);
  };

  const handleAdd = (item: Record<string, any>) => {
    // TODO
    const size = (materialMap.get(EMaterialType.TEXT) || []).length;
    if (size < MAX__FONTEFFECT) {
      addText({
        id: item.id,
        uuid: uuid(10, 16),
      });
    }
  };

  return (
    <>
      <div className={styles.fonteffect__list}>
        {total === Infinity ? <Loading /> : null}
        {rows.map(item => (
          <div className={styles.item} key={item.id}>
            <div
              className={classNames(styles.thumb, { [styles.active]: activeKey === item.id })}
              onClick={() => handleChooseItem(item)}
            >
              <img loading="lazy" src={item.contentUrl} />
              <div className={styles.icon__add} onClick={() => handleAdd(item)}></div>
            </div>
            <div title={item.contentName} className={styles.name}>
              {item.contentName}
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

const FonteffectLib: React.FC = () => (
  <CMaterialPanel
    defaultActiveKey="editpane"
    items={[
      {
        key: "editpane",
        label: `花字`,
        children: <FonteffectList />,
      },
    ]}
  />
);

export default FonteffectLib;
