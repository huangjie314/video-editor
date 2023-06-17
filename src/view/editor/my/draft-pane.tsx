import { Avatar, List, Tooltip } from "antd";
import { EllipsisOutlined } from "@ant-design/icons";
import React, { useState } from "react";
import styles from "./style.module.less";
import { delDraft, fetchDraftList } from "src/api/draft";
import { useMount } from "ahooks";

type TToolTipOpt = {
  videoId: number;
  onDelete?: () => void;
  onRename?: () => void;
};

const TToolTipOpt: React.FC<TToolTipOpt> = ({
  videoId,
  onDelete = () => {},
  onRename = () => {},
}) => {
  const handleRename = () => {
    console.log("onRename");
    onRename();
  };

  const handleDelete = () => {
    delDraft(videoId).then(res => {
      res && onDelete();
    });
  };

  return (
    <ul className={styles.tooltip__title}>
      <li onClick={handleRename}>重命名</li>
      <li onClick={handleDelete}>删除</li>
    </ul>
  );
};

const WorksPane: React.FC = () => {
  const [rows, setRows] = useState<Array<Record<string, any>>>([]);

  const fetchList = () => {
    fetchDraftList(1).then(res => {
      setRows(res ? res.rows : []);
    });
  };

  useMount(() => {
    fetchList();
  });

  return (
    <>
      <List
        className={styles.draft__pane}
        itemLayout="horizontal"
        dataSource={rows}
        rowKey="videoId"
        renderItem={item => (
          <List.Item className={styles.draft__item}>
            <List.Item.Meta
              avatar={<Avatar src={item.videoCover} />}
              title={<span className={styles.item__title}>{item.videoName}</span>}
              description={
                <>
                  <p className={styles.item__created}>创建于 {item.updateTimeStr}</p>
                  <p className={styles.item__info}>2.4MB | {item.videoDuration}</p>
                </>
              }
            />
            <Tooltip
              title={
                <TToolTipOpt videoId={item.videoId} onDelete={fetchList} onRename={fetchList} />
              }
            >
              <EllipsisOutlined style={{ color: "#FFFFFF", fontSize: "24px", cursor: "pointer" }} />
            </Tooltip>
          </List.Item>
        )}
      />
    </>
  );
};
export default WorksPane;
