import type React from "react";
import { useState } from "react";
import styles from "./style.module.less";
import { classNames, uuid } from "src/utils/utils";
import { useFetchList } from "src/hooks/useFetchList";
import { fetchCommonMaterialList } from "src/api/material";
import { EContentType } from "src/types/enum";
import { Loading } from "src/components/customize";
import { useWatchDraftData } from "src/hooks/useDraft";
import CMaterialPanel from "../components/c-material-panel";
import { useAddPicture } from "src/hooks/useMaterialMap";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import { EMaterialType } from "src/types/materialType";
import { MAX__STICKER } from "src/config/material";

const StickerPane: React.FC = () => {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const [activeKey, setActiveKey] = useState<number>();
  const addSticker = useAddPicture();

  const { rows, total } = useFetchList(fetchCommonMaterialList, {
    page: 1,
    contentType: EContentType.STICKER,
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
    const size = (materialMap.get(EMaterialType.PICTURE) || []).length;
    if (size < MAX__STICKER) {
      addSticker({
        id: item.id,
        url: item.contentUrl,
        uuid: uuid(10, 16),
      });
    }
  };

  return (
    <div className={styles.sticker__pane}>
      <div className={styles.sticker__list}>
        {total === Infinity ? <Loading /> : null}
        {rows.map(item => (
          <div className={styles.item} key={item.id}>
            <div
              onClick={() => handleChooseItem(item)}
              className={classNames([styles.thumb, activeKey === item.id ? styles.active : null])}
            >
              <img src={item.contentUrl} />
              <div className={styles.icon__add} onClick={() => handleAdd(item)}></div>
            </div>
            <div title={item.contentName} className={styles.name}>
              {item.contentName}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const StickerLib: React.FC = () => (
  <CMaterialPanel
    defaultActiveKey="editpane"
    items={[
      {
        key: "editpane",
        label: `贴纸`,
        children: <StickerPane />,
      },
    ]}
  />
);

export default StickerLib;
