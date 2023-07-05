import { List, Tooltip, Modal, Form, Input, Skeleton } from "antd";
import { EllipsisOutlined } from "@ant-design/icons";
import React, { useRef, useState, useEffect } from "react";
import styles from "./style.module.less";
import { delDraft, fetchDraftDetail, fetchDraftList, renameDraft } from "src/api/draft";
import { secondToTime } from "utils/utils";
import { useDraftData } from "src/hooks/useDraft";
import { useMaterialMapByDraft } from "src/hooks/useMaterialMap";
import InfiniteScroll from "react-infinite-scroll-component";
import { useFetchList } from "src/hooks/useFetchList";
import { EndMessage, Loading } from "src/components/customize";
import PubSub from "pubsub-js";

type TToolTipOpt = {
  videoId: number;
  onDelete?: () => void;
  onRename?: () => void;
};

const ToolTipOpt: React.FC<TToolTipOpt> = ({
  videoId,
  onDelete = () => {},
  onRename = () => {},
}) => {
  const handleRename = (evt: React.SyntheticEvent) => {
    evt.stopPropagation();
    onRename();
  };

  const handleDelete = (evt: React.SyntheticEvent) => {
    evt.stopPropagation();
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

const DraftPane: React.FC = () => {
  const draftItemObj = useRef<Record<string, any>>({});
  const [form] = Form.useForm();
  const [open, setOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [, setDraftData] = useDraftData();
  const [, setMateiralMapDataByDraft] = useMaterialMapByDraft();
  const { rows, total, next, setRows, reload } = useFetchList(fetchDraftList, {
    page: 1,
  });

  useEffect(() => {
    PubSub.subscribe("updateDraftList", () => {
      reload();
    });
    return () => {
      PubSub.unsubscribe("updateDraftList");
    };
  }, [reload]);

  const handleClick = (videoId: number) => {
    fetchDraftDetail(videoId).then(res => {
      setDraftData(res);
      setMateiralMapDataByDraft(res);
    });
  };

  const handleDelete = (index: number) => {
    rows.splice(index, 1);
    setRows([...rows], 1);
  };

  const handleRename = (item: object) => {
    draftItemObj.current = item;
    setOpen(true);
  };

  const handleOk = () => {
    form.validateFields().then(values => {
      setConfirmLoading(true);
      renameDraft(draftItemObj.current.videoId, values.draftName).then(res => {
        if (res) {
          draftItemObj.current.videoName = values.draftName;
        }
        setOpen(false);
        setConfirmLoading(false);
      });
    });
  };

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <div className={styles.draft__pane} id="draftPane">
      <InfiniteScroll
        dataLength={rows.length}
        next={next}
        hasMore={rows.length < total}
        loader={
          total === Infinity ? <Loading /> : <Skeleton avatar active paragraph={{ rows: 2 }} />
        }
        endMessage={<EndMessage len={rows.length} />}
        scrollableTarget="draftPane"
        style={{ overflow: "hidden" }}
      >
        {rows.length ? (
          <>
            <List
              itemLayout="horizontal"
              dataSource={rows}
              rowKey="videoId"
              split={false}
              renderItem={(item, index) => (
                <List.Item
                  className={styles.draft__item}
                  onClick={() => {
                    handleClick(item.videoId);
                  }}
                >
                  <div className={styles.cover}>
                    <img loading="lazy" src={item.videoCover} />
                  </div>
                  <List.Item.Meta
                    title={<span className={styles.item__title}>{item.videoName}</span>}
                    description={
                      <>
                        <p className={styles.item__created}>更新于 {item.updateTimeStr}</p>
                        <p className={styles.item__info}>
                          {item.videoSize}MB | {secondToTime(item.videoDuration / 1000)}
                        </p>
                      </>
                    }
                  />
                  <Tooltip
                    title={
                      <ToolTipOpt
                        videoId={item.videoId}
                        onDelete={() => handleDelete(index)}
                        onRename={() => {
                          handleRename(item);
                        }}
                      />
                    }
                  >
                    <EllipsisOutlined
                      style={{ color: "#FFFFFF", fontSize: "24px", cursor: "pointer" }}
                    />
                  </Tooltip>
                </List.Item>
              )}
            />
            <Modal
              className={styles.rename__modal}
              title="重命名"
              destroyOnClose
              closable={false}
              open={open}
              onOk={handleOk}
              confirmLoading={confirmLoading}
              onCancel={handleCancel}
            >
              <Form
                form={form}
                preserve={false}
                initialValues={{ draftName: draftItemObj.current.videoName }}
                autoComplete="off"
              >
                <Form.Item
                  label="草稿名"
                  name="draftName"
                  rules={[{ required: true, whitespace: true, message: "草稿名不能为空!" }]}
                >
                  <Input placeholder="请输入草稿名" style={{ boxShadow: "none" }} />
                </Form.Item>
              </Form>
            </Modal>
          </>
        ) : null}
      </InfiniteScroll>
    </div>
  );
};

export default DraftPane;
