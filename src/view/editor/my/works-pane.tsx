import { List, Button, message } from "antd";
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
import type { IPageParams } from "src/types/api";
import Clipboard from "react-clipboard.js";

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
  status: EVideoStatus;
  videoId: number;
  videoUrl: string;
  videoName: string;
}> = ({ status, videoId, videoUrl, videoName }) => {
  const [retryLoading, setRetryLoading] = useState(false);
  const [downloading, setDownLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const handleClickBtn = (event: React.SyntheticEvent) => {
    event.stopPropagation();
    if (retryLoading || downloading) {
      return;
    }
    if (status === EVideoStatus.FAILURE) {
      // retry
      setRetryLoading(true);
      Promise.all([
        doRetry(videoId),
        new Promise(resolve => {
          setTimeout(resolve, 3000);
        }),
      ]).then(() => {
        setRetryLoading(false);
      });
    } else if (status === EVideoStatus.SUCCESS) {
      // download
      setDownLoading(true);
      download(videoUrl, `${videoName}@${videoId}`).then(() => {
        setDownLoading(false);
      });
    }
  };

  const handleCopySuccess = () => {
    messageApi.open({
      type: "success",
      content: "复制成功!",
    });
  };

  const btnText = status === EVideoStatus.FAILURE ? "重试" : downloading ? "下载中" : "下载";

  return (
    <div style={{ width: "100px", display: "flex", flexDirection: "column" }}>
      <Button
        className={styles.download__btn}
        type="primary"
        shape="round"
        loading={downloading}
        disabled={status === EVideoStatus.PENDING}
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
        {btnText}
      </Button>
      {status === EVideoStatus.SUCCESS ? (
        <>
          {contextHolder}
          <Button
            className="mt-10"
            style={{ backgroundColor: "#ffffff" }}
            shape="round"
            type="link"
            onClick={event => event.stopPropagation()}
          >
            <Clipboard
              component="span"
              data-clipboard-text={videoUrl}
              onSuccess={handleCopySuccess}
            >
              复制链接
            </Clipboard>
          </Button>
        </>
      ) : null}
    </div>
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
          <List.Item
            className={styles.works__item}
            onClick={() => {
              handleClickItem(item);
            }}
          >
            <div className={styles.cover}>
              <RenderCover loading={!!item.videoStatus} src={item.videoCover} />
            </div>
            <List.Item.Meta
              title={
                <p className={styles.item__title} title={item.videoName}>
                  【{item.videoId}】{item.videoName}
                </p>
              }
              description={
                <>
                  <p className={styles.item__created}>创建于 {item.createTimeStr}</p>
                  <p className={styles.item__info}>
                    {item.videoSize}MB | {secondToTime(item.videoDuration / 1000)}
                  </p>
                </>
              }
            />
            <MemoizedWorksButton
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
