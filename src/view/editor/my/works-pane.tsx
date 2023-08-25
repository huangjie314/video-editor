import { List, Button } from "antd";
import { DownloadOutlined, ReloadOutlined, Loading3QuartersOutlined } from "@ant-design/icons";
import React, { useState, memo } from "react";
import styles from "./style.module.less";
import { fetchVideoList, doRetry } from "src/api/video";
import { useRequest } from "ahooks";
import { secondToTime } from "utils/utils";
import { useVideo } from "src/hooks/useMaterialMap";
import { Loading, NoData } from "src/components/customize";
import { download } from "src/utils/fileOp";
import { EVideoStatus } from "src/types/enum";
import { useCallback } from "react";
import type { IPageParams } from "src/types/api";

const RenderCover: React.FC<{ loading: boolean; src: string }> = ({ src, loading }) => (
  <>
    {loading ? (
      src ? (
        <img loading="lazy" src={src} />
      ) : (
        <div className={styles.img__error}></div>
      )
    ) : (
      <Loading3QuartersOutlined style={{ fontSize: 30 }} spin />
    )}
  </>
);

const WorksButton: React.FC<{
  onDownload: (p: Record<string, any>) => void;
  status: EVideoStatus;
  videoId: number;
  videoUrl: string;
  videoName: string;
}> = ({ onDownload, status, videoId, videoUrl, videoName }) => {
  const [retryLoading, setRetryLoading] = useState(false);

  const handleClickBtn = () => {
    if (status === EVideoStatus.FAILURE) {
      // retry
      setRetryLoading(true);
      doRetry(videoId).then(() => {
        retryLoading && setRetryLoading(false);
      });
      setTimeout(() => {
        setRetryLoading(false);
      }, 2000);
    } else if (status === EVideoStatus.SUCCESS) {
      // download
      onDownload({
        videoName,
        videoUrl,
        videoId,
      });
    }
  };

  return (
    <Button
      className={styles.download__btn}
      disabled={status === EVideoStatus.PENDING}
      type="primary"
      shape="round"
      danger={status === EVideoStatus.FAILURE}
      icon={
        status === EVideoStatus.FAILURE ? (
          <ReloadOutlined spin={retryLoading} />
        ) : (
          <DownloadOutlined />
        )
      }
      onClick={handleClickBtn}
    >
      {status === EVideoStatus.FAILURE ? "重试" : "下载"}
    </Button>
  );
};

const MemoizedWorksButton = memo(WorksButton);

const WorksPane: React.FC = () => {
  const [params, setParams] = useState<IPageParams>({ page: 1, size: 20 });
  const { data } = useRequest(() => fetchVideoList(params), {
    refreshDeps: [params.page],
    pollingInterval: 5000,
  });
  const [, setVideo] = useVideo();

  const handleClickItem = (video: Record<string, any>) => {
    setVideo({
      url: video.videoUrl,
      rate: video.videoSpecification,
      speed: video.speed,
    });
  };

  const handleDownload = useCallback(({ videoName, videoUrl, videoId }: Record<string, any>) => {
    download(videoUrl, `${videoName}@${videoId}`);
  }, []);

  const handleChangePage = (page: number) => {
    setParams(prev => ({ ...prev, page }));
  };

  return data ? (
    data.rows.length ? (
      <List
        className={styles.works__pane}
        itemLayout="horizontal"
        dataSource={data.rows}
        rowKey="videoId"
        split={false}
        pagination={{
          onChange: handleChangePage,
          pageSize: params.size,
          total: data.total,
        }}
        renderItem={item => (
          <List.Item className={styles.works__item}>
            <div
              onClick={() => {
                handleClickItem(item);
              }}
            >
              <div className={styles.cover}>
                <RenderCover loading={!!item.videoStatus} src={item.videoCover} />
              </div>
              <List.Item.Meta
                title={<span className={styles.item__title}>{item.videoName}</span>}
                description={
                  <>
                    <p className={styles.item__created}>创建于 {item.createTimeStr}</p>
                    <p className={styles.item__info}>
                      {item.videoSize}MB | {secondToTime(item.videoDuration / 1000)}
                    </p>
                  </>
                }
              />
            </div>
            <MemoizedWorksButton
              onDownload={handleDownload}
              status={item.videoStatus}
              videoId={item.videoId}
              videoUrl={item.videoUrl}
              videoName={item.videoName}
            />
          </List.Item>
        )}
      />
    ) : (
      <NoData />
    )
  ) : (
    <Loading />
  );
};
export default WorksPane;
