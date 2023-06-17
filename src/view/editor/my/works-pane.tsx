import { Avatar, List, Button } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import React from "react";
import styles from "./style.module.less";
import { fetchVideoList } from "src/api/video";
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



const WorksPane: React.FC = () => {
  useMount(() => {
    fetchVideoList(1).then(res => {
      console.log('1111', res);
    })
  })

  return <>
    <List
      className={styles.works__pane}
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
          <Button type="primary" shape="round" icon={<DownloadOutlined />}>
            下载
          </Button>
        </List.Item>
      )}
    />
  </>
};
export default WorksPane;
