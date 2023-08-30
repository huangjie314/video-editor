import React, { useMemo, useState } from "react";
import styles from "./style.module.less";
import T8tUplod from "src/components/t8t-upload";
import ListWrapper from "./components/list-wrapper";
import type { UploadResponse } from "src/components/t8t-upload/api";
import { BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { EContentType, EPicRule } from "src/types/enum";
import { Tabs, Col, Row } from "antd";
import { useFetchList } from "src/hooks/useFetchList";
import { fetchUserMaterialList, uploadMaterial } from "src/api/material";
import ImageList from "./components/image-list";
import { Loading } from "src/components/customize";
import { useWatchDraftData } from "src/hooks/useDraft";

const ImagePane: React.FC = () => {
  const [activeKey, setActiveKey] = useState<number>();
  const { rows, total, setRows, refetch } = useFetchList(fetchUserMaterialList, {
    page: 1,
    size: 66,
    contentType: EContentType.IMAGE,
  });

  useWatchDraftData(newVal => {
    if (newVal && newVal.pictureResourceList) {
      setActiveKey(newVal.pictureResourceList[0].resourceId);
    }
  });

  const reverseRows = useMemo(() => {
    return rows.reduceRight((buffer: typeof rows, item) => {
      buffer.push(item);
      return buffer;
    }, []);
  }, [rows]);

  const handleUploadSuccess = (result: UploadResponse["result"]) => {
    uploadMaterial({
      contentUrl: result.url,
      contentType: EContentType.IMAGE,
    }).then(() => {
      refetch();
    });
  };

  const handleDeleteImage = (index: number) => {
    rows.splice(rows.length - 1 - index, 1);
    setRows(rows, 1);
  };

  return (
    <div className={styles.image__pane} id="imagePaneContainer">
      {total === Infinity ? <Loading /> : null}
      <div className={styles.upload__list}>
        <Row gutter={8}>
          <Col
            className="gutter-row"
            span={5}
            style={{
              maxWidth: "20%",
              flex: "0 0 20%",
            }}
          >
            <T8tUplod
              className={styles.upload}
              format={["jpeg", "jpg", "png", "gif"]}
              accept="image/*"
              onUploadSuccess={handleUploadSuccess}
              bizId={BIZ_ID_TYPE.VIDEO}
            />
          </Col>
          <ImageList
            data={reverseRows}
            canDelete
            onDeleteItem={handleDeleteImage}
            activeKey={activeKey}
            setActiveKey={setActiveKey}
          />
        </Row>
      </div>
      <Tabs
        className={styles.gallery__tabs}
        tabBarGutter={12}
        defaultActiveKey={EPicRule.Horizontal}
        items={[
          {
            key: EPicRule.Horizontal,
            label: `横屏`,
            children: (
              <ListWrapper
                picRule={EPicRule.Horizontal}
                contentType={EContentType.IMAGE}
                scrollableTarget="imagePaneContainer"
                activeKey={activeKey}
                setActiveKey={setActiveKey}
              />
            ),
          },
          {
            key: EPicRule.Vertical,
            label: `竖屏`,
            children: (
              <ListWrapper
                picRule={EPicRule.Vertical}
                contentType={EContentType.IMAGE}
                scrollableTarget="imagePaneContainer"
                activeKey={activeKey}
                setActiveKey={setActiveKey}
              />
            ),
          },
        ]}
      />
    </div>
  );
};

export default ImagePane;
