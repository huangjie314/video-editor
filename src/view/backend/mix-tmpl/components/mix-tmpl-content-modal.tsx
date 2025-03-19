import { useMount } from "ahooks";
import { Button, Modal, Table, Form, Col, Row, message } from "antd";

import React, { useRef, useState } from "react";
import { getTaskDetail, submitTemplate } from "../api";
import styles from "../style.module.less";
import { AnyObject } from "antd/es/_util/type";
import type { TableColumnsType } from "antd";
import CVideo from "src/components/c-video";
import TextArea from "antd/es/input/TextArea";
import ClipEditModal from "./clip-edit-modal";

interface ClipsTableProps {
  data: any[];
  onScriptChange: (index: number, newValue: string) => void;
  onEditItem: (index: number) => void;
}

const ClipsTable: React.FC<ClipsTableProps> = props => {
  const columns: TableColumnsType<AnyObject> = [
    {
      title: "视频",
      key: "videoUrl",
      dataIndex: "videoUrl",
      width: 260,
      render: src => {
        return <CVideo src={src} height={200} />;
      },
    },
    {
      title: "脚本",
      key: "detailSubtitle",
      dataIndex: "detailSubtitle",
      render: (value, record, index) => {
        const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
          const newValue = e.target.value;
          props.onScriptChange(index, newValue);
        };

        return <TextArea autoSize={{ minRows: 8, maxRows: 8 }} value={value} onChange={handleChange} />;
      },
    },
    {
      title: "操作",
      key: "action",
      fixed: "right",
      width: 100,
      render: (_, record, index) => (
        <Button type="primary" onClick={() => handleEdit(index)}>
          编辑
        </Button>
      ),
    },
  ];

  const handleEdit = (index: number) => {
    props.onEditItem(index);
  };

  const tableHeight = window.innerHeight - 200;

  return <Table bordered dataSource={props.data} size={"small"} scroll={{ x: "100%", y: tableHeight }} columns={columns} pagination={false} />;
};

const MixTmplContentModal: React.FC<{
  id: number;
  onOk: () => void;
  onCancel: () => void;
}> = props => {
  const [videoUrl, setVideoUrl] = useState("");
  const [gptScriptContent, setGptScriptContent] = useState("");
  const [videoList, setVideoList] = useState<AnyObject[]>([]);
  const [clipEditModalV, setClipEditModalV] = useState(false);

  const editClipInfo = useRef<AnyObject>();

  useMount(async () => {
    const res = await getTaskDetail(props.id);
    if (res.status === 200) {
      const { gptScriptContent, referenceVideoUrl, videoList = [] } = res.result;
      setGptScriptContent(gptScriptContent);
      setVideoUrl(referenceVideoUrl);
      setVideoList(videoList);
    }
  });

  const handleOk = async () => {
    const res = await submitTemplate({ id: props.id, videoList, gptScriptContent });
    if (res.status === 200) {
      message.success("提交成功");
      props.onOk();
      handleCancel();
    } else {
      message.error(res.message);
    }
  };

  const handleCancel = () => {
    props.onCancel();
  };

  const handleScriptChange = (index: number, newValue: string) => {
    setVideoList(prevList => {
      const newList = [...prevList];
      newList[index] = { ...newList[index], detailSubtitle: newValue };
      return newList;
    });
  };

  const handleEditItem = (index: number) => {
    setClipEditModalV(true);
    editClipInfo.current = videoList[index];
  };

  const handleClipEditOk = (info: AnyObject) => {
    if (!editClipInfo.current) return;
    const findItem = videoList.find(item => item.detailId === editClipInfo.current!.detailId);
    if (findItem) {
      Object.assign(findItem, { ...info });
    }
  };

  const handleClipEditCancel = () => {
    setClipEditModalV(false);
  };

  const handleChangeGptScriptContent = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setGptScriptContent(e.target.value);
  };

  return (
    <Modal
      title="编辑模板"
      open={true}
      onOk={handleOk}
      onCancel={handleCancel}
      wrapClassName={styles.fullscreen_modal}
      width="100vw"
      style={{ top: 0, padding: 0, margin: 0, height: "100%", maxWidth: "100%" }}
    >
      <Form labelCol={{ style: { width: "100px" } }}>
        <Row>
          <Col span="6">
            <Form.Item label="参考视频">{videoUrl ? <CVideo src={videoUrl} height={200} /> : null}</Form.Item>
          </Col>
          <Col span="18">
            <Form.Item label="脚本">
              <TextArea autoSize={{ minRows: 9, maxRows: 9 }} value={gptScriptContent} onChange={handleChangeGptScriptContent} />
            </Form.Item>
          </Col>
        </Row>
      </Form>

      {/* 片段table */}
      <ClipsTable data={videoList} onScriptChange={handleScriptChange} onEditItem={handleEditItem} />

      {/* 片段剪辑 */}
      {clipEditModalV ? <ClipEditModal clipInfo={editClipInfo.current!} onOk={handleClipEditOk} onCancel={handleClipEditCancel} /> : null}
    </Modal>
  );
};

export default MixTmplContentModal;
