import { Avatar, List, Button } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import React, { useState } from "react";
import styles from "./style.module.less";
import { fetchVideoList } from "src/api/video";
import { useMount } from "ahooks";

const WorksPane: React.FC = () => {
  const [rows, setRows] = useState<Array<Record<string, any>>>([]);

  useMount(() => {
    fetchVideoList(1).then(res => {
      setRows(res ? res.rows : []);
    });
  });

  return (
    <List
      className={styles.works__pane}
      itemLayout="horizontal"
      dataSource={rows}
      rowKey="videoId"
      renderItem={item => (
        <List.Item className={styles.works__item}>
          <List.Item.Meta
            avatar={<Avatar src={item.videoCover} />}
            title={<span className={styles.item__title}>{item.videoName}</span>}
            description={
              <>
                <p className={styles.item__created}>创建于 {item.createTimeStr}</p>
                <p className={styles.item__info}>2.4MB | {item.videoDuration}</p>
              </>
            }
          />
          <Button type="primary" shape="round" icon={<DownloadOutlined />} href={item.videoUrl}>
            下载
          </Button>
        </List.Item>
      )}
    />
  );
};
export default WorksPane;
