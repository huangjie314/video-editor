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
import VideoList from "./components/video-list";
import { getVideoInfo } from "src/utils/utils";
import { Loading } from "src/components/customize";
import { useWatchDraftData } from "src/hooks/useDraft";

const VideoPane: React.FC = () => {
  const [activeKey, setActiveKey] = useState<number>();
  const { rows, total, setRows, refetch } = useFetchList(fetchUserMaterialList, {
    page: 1,
    size: 66,
    contentType: EContentType.VIDEO,
  });

  useWatchDraftData(newVal => {
    // TODO
    if (newVal && newVal.pictureResourceList) {
      setActiveKey(newVal.pictureResourceList[0].resourceId);
    }
  });

  const reverseRows = useMemo(() => {
    return rows.reduceRight((total: typeof rows, item) => {
      total.push(item);
      return total;
    }, []);
  }, [rows]);

  const handleUploadSuccess = async (result: UploadResponse["result"], rawFile: File) => {
    const tempUrl = URL.createObjectURL(rawFile);
    const videoInfo = await getVideoInfo(tempUrl).catch(() => {});
    URL.revokeObjectURL(tempUrl);
    uploadMaterial({
      contentUrl: result.url,
      contentType: EContentType.VIDEO,
      contentName: rawFile.name,
      contentDuration: videoInfo?.duration,
    }).then(() => {
      refetch();
    });
  };

  const handleDeleteItem = (index: number) => {
    rows.splice(rows.length - 1 - index, 1);
    setRows(rows, 1);
  };

  return (
    <div className={styles.video__pane} id="videoPaneContainer">
      {total === Infinity ? <Loading /> : null}
      <div className={styles.upload__list}>
        <Row gutter={8}>
          <Col className="gutter-row" span={6}>
            <T8tUplod
              className={styles.upload}
              format={["mp4"]}
              accept="video/*"
              onUploadSuccess={handleUploadSuccess}
              bizId={BIZ_ID_TYPE.VIDEO}
            />
          </Col>
          <VideoList
            data={reverseRows}
            canDelete
            onDeleteItem={handleDeleteItem}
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
                contentType={EContentType.VIDEO}
                scrollableTarget="videoPaneContainer"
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
                contentType={EContentType.VIDEO}
                scrollableTarget="videoPaneContainer"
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

export default VideoPane;
