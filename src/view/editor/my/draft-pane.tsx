import { List, Tooltip } from "antd";
import { EllipsisOutlined } from "@ant-design/icons";
import React, { useRef, useState } from "react";
import styles from "./style.module.less";
import { delDraft, fetchDraftDetail, fetchDraftList, renameDraft } from "src/api/draft";
import { useMount } from "ahooks";
import { Modal } from "antd";
import { Form, Input } from "antd";
import { secondToTime } from "utils/utils";
import { useDraftData } from "src/hooks/useDraft";
import { useMaterialMapByDraft } from "src/hooks/useMaterialMap";
import { NoData } from "src/components/customize";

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
  const handleRename = () => {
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

const DraftPane: React.FC = () => {
  const [rows, setRows] = useState<Array<Record<string, any>>>([]);
  const draftItemObj = useRef<Record<string, any>>({});
  const [form] = Form.useForm();
  const [open, setOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [, setDraftData] = useDraftData();
  const [, setMateiralMapDataByDraft] = useMaterialMapByDraft();

  useMount(() => {
    fetchList();
  });

  const fetchList = () => {
    fetchDraftList(1).then(res => {
      setRows(res ? res.rows : []);
    });
  };

  const handleClick = (videoId: number) => {
    fetchDraftDetail(videoId).then(res => {
      setDraftData(res);
      (setMateiralMapDataByDraft as (draft: any) => Promise<void>)(res);
    });
  };

  const handleRename = (item: object) => {
    draftItemObj.current = item;
    setOpen(true);
  };

  const handleOk = () => {
    form.validateFields().then(values => {
      setConfirmLoading(true);
      renameDraft(draftItemObj.current.videoId, values.draftName).then(res => {
        res && fetchList();
        setOpen(false);
        setConfirmLoading(false);
      });
    });
  };

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <>
      {rows.length ? (
        <>
          <List
            className={styles.draft__pane}
            itemLayout="horizontal"
            dataSource={rows}
            rowKey="videoId"
            renderItem={item => (
              <List.Item
                className={styles.draft__item}
                onClick={() => {
                  handleClick(item.videoId);
                }}
              >
                <div className={styles.cover}>
                  <img src={item.videoCover} />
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
                      onDelete={fetchList}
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
      ) : (
        <NoData />
      )}
    </>
  );
};

export default DraftPane;
