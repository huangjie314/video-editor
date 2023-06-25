import { List, Button } from "antd";
import { DownloadOutlined, LoadingOutlined } from "@ant-design/icons";
import React from "react";
import styles from "./style.module.less";
import { fetchVideoList } from "src/api/video";
import { useRequest } from "ahooks";
import { secondToTime } from "utils/utils";
import { useVideo } from "src/hooks/useMaterialMap";

const RenderCover: React.FC<{ loading: boolean; src: string }> = props => (
  <>{props.loading ? <img src={props.src} /> : <LoadingOutlined style={{ fontSize: "40px" }} />}</>
);

const WorksPane: React.FC = () => {
  const { data, mutate } = useRequest<Record<string, any>[], number[]>(fetchVideoList, {
    defaultParams: [1],
    pollingInterval: 3000,
    onSuccess(data: any) {
      mutate(data ? data.rows : []);
    },
  });
  const [, setVideo] = useVideo();

  const onVideoItem = (videoUrl: string) => {
    setVideo(videoUrl);
  };

  return (
    <List
      className={styles.works__pane}
      itemLayout="horizontal"
      dataSource={data}
      rowKey="videoId"
      renderItem={item => (
        <List.Item
          className={styles.works__item}
          onClick={() => {
            onVideoItem(item.videoUrl);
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
          <Button
            disabled={!item.videoStatus}
            className={styles.download__btn}
            type="primary"
            shape="round"
            icon={<DownloadOutlined />}
            href={item.videoUrl}
          >
            下载
          </Button>
        </List.Item>
      )}
    />
  );
};
export default WorksPane;
