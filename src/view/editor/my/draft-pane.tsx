import { Avatar, List, Tooltip } from "antd";
import { EllipsisOutlined } from "@ant-design/icons";
import React from "react";
import styles from "./style.module.less";
import { fetchDraftList } from "src/api/draft";
import { useMount } from 'ahooks';

const data = [
  {
    title: "Ant Design Title 1",
  },
  {
    title: "Ant Design Title 2",
  },
  {
    title: "Ant Design Title 3",
  },
  {
    title: "Ant Design Title 4",
  },
];

const onRename = () => {
  console.log("onRename");
};
const onDelete = () => {
  console.log("onDelte");
};

const ToolTipTitle = (
  <ul className={styles.tooltip__title}>
    <li onClick={onRename}>重命名</li>
    <li onClick={onDelete}>删除</li>
  </ul>
);

const WorksPane: React.FC = () => {
  useMount(() => {
    fetchDraftList().then(res => {
      console.log(res);
    })
  })

  return <>
    <List
      className={styles.draft__pane}
      itemLayout="horizontal"
      dataSource={data}
      renderItem={(item, index) => (
        <List.Item className={styles.works__item}>
          <List.Item.Meta
            avatar={
              <Avatar src={`https://xsgames.co/randomusers/avatar.php?g=pixel&key=${index}`} />
            }
            title={<span className={styles.works__title}>{item.title}</span>}
            description={
              <>
                <p className={styles.works__created}>创建于 2023-06-10 12:20:25</p>
                <p className={styles.works__info}>2.4MB | 00:25</p>
              </>
            }
          />
          <Tooltip title={ToolTipTitle}>
            <EllipsisOutlined style={{ color: "#FFFFFF", fontSize: "24px", cursor: "pointer" }} />
          </Tooltip>
        </List.Item>
      )}
    />
  </>
};
export default WorksPane;
