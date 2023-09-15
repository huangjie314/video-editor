import type React from "react";
import { useState } from "react";
import styles from "./style.module.less";
import { classNames, uuid } from "src/utils/utils";
import { useFetchList } from "src/hooks/useFetchList";
import { deleteMaterial, fetchCommonMaterialList, uploadMaterial } from "src/api/material";
import { EContentType } from "src/types/enum";
import { Loading } from "src/components/customize";
import CMaterialPanel from "../components/c-material-panel";
import { useAddPicture } from "src/hooks/useMaterialMap";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import { EMaterialType } from "src/types/materialType";
import { MAX__STICKER } from "src/config/material";
import { DeleteFilled } from "@ant-design/icons";
import { fetchUserMaterialList } from "src/api/material";
import T8tUplod from "src/components/t8t-upload";
import { BIZ_ID_TYPE } from "@to8to/oss-uploader";
import type { UploadResponse } from "src/components/t8t-upload/api";
import type { TFetchMaterialParams } from "src/types/api";

const StickerPane: React.FC<{
  type: "system" | "custom";
}> = ({ type }) => {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const [activeKey, setActiveKey] = useState<number>();
  const addSticker = useAddPicture();

  let apiFunName = fetchCommonMaterialList;
  let params: TFetchMaterialParams = {
    page: 1,
    contentType: EContentType.STICKER,
  };

  if (type === "custom") {
    apiFunName = fetchUserMaterialList;
    params = {
      ...params,
      commonFlag: false,
      sortStr: "createTime_desc",
    };
  }

  const { rows, total, setRows, refetch } = useFetchList(apiFunName, params);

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
        degree: 0,
      });
    }
  };

  const handleDelete = (id: number, index: number) => {
    deleteMaterial(id).then(res => {
      if (res) {
        rows.splice(index, 1);
        setRows(rows, 1);
      }
    });
  };

  const handleUploadSuccess = (result: UploadResponse["result"]) => {
    uploadMaterial({
      contentUrl: result.url,
      contentType: EContentType.STICKER,
    }).then(() => {
      refetch();
    });
  };

  return (
    <div className={styles.sticker__pane}>
      <div className={styles.sticker__list}>
        {total === Infinity ? <Loading /> : null}
        {type === "custom" ? (
          <div className={styles.upload__list}>
            <T8tUplod
              className={styles.upload}
              format={["jpeg", "jpg", "png", "gif"]}
              accept="image/*"
              onUploadSuccess={handleUploadSuccess}
              bizId={BIZ_ID_TYPE.VIDEO}
            />
          </div>
        ) : null}
        {rows.map((item, index) => (
          <div className={styles.item} key={item.id}>
            <div
              className={classNames(styles.thumb, {
                [styles.active]: activeKey === item.id,
              })}
            >
              <img loading="lazy" src={item.contentUrl} onClick={() => handleChooseItem(item)} />
              <div className={styles.icon__add} onClick={() => handleAdd(item)}></div>
              {type === "custom" && (
                <div
                  className={styles.icon__delete}
                  onClick={() => {
                    handleDelete(item.id, index);
                  }}
                >
                  <DeleteFilled />
                </div>
              )}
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
        key: "systemSticker",
        label: `系统贴纸`,
        children: <StickerPane type={"system"} />,
      },
      {
        key: "customSticker",
        label: `自定义贴纸`,
        children: <StickerPane type={"custom"} />,
      },
    ]}
  />
);

export default StickerLib;
