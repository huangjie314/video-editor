import React, { useState } from "react";
import { Tabs } from "antd";
import T8tUplod from "src/components/t8t-upload";
import PictureGallery from "./picture-gallery";
import styles from "./style.module.less";
import { uploadMaterial, fetchMaterialList } from "src/api/material";
import type { UploadResponse } from "src/components/t8t-upload/api";
import { EPicRule } from "src/types/enum";
import { useMount } from "ahooks";

const onChange = (key: string) => {
  console.log(key);
};

const EidtPane: React.FC = () => {
  const [rows, setRows] = useState<Array<{ id: number; contentUrl: string }>>([]);

  const fetchList = async (page = 1) => {
    const res = await fetchMaterialList({
      contentType: 0,
      pictureRule: 0,
      page,
      size: 50,
    });
    if (res) {
      const { rows } = res;
      setRows(rows);
    }
  };

  useMount(() => {
    fetchList();
  });

  const onUploadSuccess = (result: UploadResponse["result"]) => {
    uploadMaterial({
      contentType: 0,
      contentUrl: result.url,
      pictureRule: 0,
    }).then(res => {
      res && fetchList();
    });
  };

  return (
    <>
      <div className={styles.upload__section}>
        <T8tUplod
          className={styles.upload}
          format={["jpeg", "jpg", "png"]}
          onUploadSuccess={onUploadSuccess}
        />
      </div>
      <Tabs
        className={styles.gallery__tabs}
        tabBarGutter={12}
        defaultActiveKey={EPicRule.Horizontal.toString()}
        items={[
          {
            key: EPicRule.Horizontal.toString(),
            label: `横屏`,
            children: <PictureGallery data={rows} />,
          },
          {
            key: EPicRule.Vertical.toString(),
            label: `竖屏`,
            children: <PictureGallery data={rows} />,
          },
        ]}
      />
    </>
  );
};

const BgEdit: React.FC = () => (
  <Tabs
    defaultActiveKey="editpane"
    tabBarGutter={0}
    className={styles.bg__edit__tabs}
    onChange={onChange}
    items={[
      {
        key: "editpane",
        label: `编辑`,
        children: <EidtPane />,
      },
    ]}
  />
);

export default BgEdit;
