import { useMount } from "ahooks";
import { Button, Image, Modal, Table, Form, Input, Col, Row, Select, message } from "antd";

import React, { useRef, useState } from "react";
import { fetchMoreMaterial, getTaskDetail, postLabels, submitTemplate } from "../api";
import styles from "../style.module.less";
import { classNames } from "src/utils/utils";
import { AnyObject } from "antd/es/_util/type";
import type { TableColumnsType } from "antd";
import CVideo from "src/components/c-video";

const ImageOrVideo: React.FC<{ src: string }> = ({ src = "" }) => {
  const isVideo = src.endsWith(".mp4");

  if (!isVideo) {
    src += "?x-oss-process=image/auto-orient,1/resize,m_lfit,w_500/quality,Q_90/sharpen,50/format,webp";
  }

  return (
    <div className={styles.image_or_video}>
      {isVideo ? (
        <video controls preload="metadata">
          <source src={src} type="video/mp4" />
        </video>
      ) : (
        <Image src={src} />
      )}
    </div>
  );
};

// ai素材弹窗
const AiMaterialModal: React.FC<{
  templateId: number;
  keyFrameId: number;
  tagId: number;
  onCancel: () => void;
}> = props => {
  const [smallRedBookMaterialList, setSmallRedBookMaterialList] = useState<AnyObject[]>([]);
  const [baiDuMaterialList, setBaiDuMaterialList] = useState<AnyObject[]>([]);
  const [customUploadMaterialList, setCustomUploadMaterialList] = useState<AnyObject[]>([]);
  const [fileUrl, setFileUrl] = useState("");
  const [materialFileDescription, setMaterialFileDescription] = useState("");

  useMount(() => {
    fetchMoreMaterial(props.keyFrameId).then(res => {
      if (res.status === 200) {
        const { smallRedBookMaterialList = [], baiDuMaterialList = [], customUploadMaterialList = [], fileUrl, materialFileDescription } = res.result;
        setSmallRedBookMaterialList(smallRedBookMaterialList);
        setBaiDuMaterialList(baiDuMaterialList);
        setCustomUploadMaterialList(customUploadMaterialList);
        setFileUrl(fileUrl);
        setMaterialFileDescription(materialFileDescription);
      }
    });
  });

  const handleOk = () => {
    const materialIdList: number[] = [];
    smallRedBookMaterialList.concat(baiDuMaterialList, customUploadMaterialList).forEach(item => {
      if (item.choiceStatus) {
        materialIdList.push(item.aiMaterialId);
      }
    });

    postLabels({
      id: props.templateId,
      keyFrameList: {
        id: props.keyFrameId,
        tagId: props.tagId,
        userLabelMaterialList: materialIdList,
      },
    });

    props.onCancel();
  };

  const handleCancel = () => {
    props.onCancel();
  };

  const handleClick = (item: AnyObject) => {
    item.choiceStatus = !item.choiceStatus;
    setSmallRedBookMaterialList(smallRedBookMaterialList.concat());
  };

  const customTitle = (
    <div className={styles.custom_title}>
      <div className={styles.thumb}>
        <ImageOrVideo src={fileUrl} />
      </div>
      <strong>图中可能是 {materialFileDescription}</strong>
    </div>
  );

  return (
    <Modal
      title={customTitle}
      open={true}
      onOk={handleOk}
      onCancel={handleCancel}
      wrapClassName={styles.fullscreen_modal}
      width="100vw"
      style={{ top: 0, padding: 0, margin: 0, height: "100%", maxWidth: "100%" }}
    >
      {[
        { title: "小红书", data: smallRedBookMaterialList },
        { title: "百度", data: baiDuMaterialList },
        { title: "自定义", data: customUploadMaterialList },
      ].map(({ title, data }) => {
        return (
          <div className={styles.ai_material_image_list} key={title}>
            <div className={styles.header}>
              <div className={styles.thumb_title}>{title}</div>
            </div>
            {data.length > 0 ? (
              data.map(item => {
                return (
                  <div key={item.aiMaterialId} className={styles.thumb}>
                    <ImageOrVideo src={item.fileUrl} />
                    <div
                      className={classNames(styles.circle, {
                        [styles.selected]: !!item.choiceStatus,
                      })}
                      onClick={() => handleClick(item)}
                    ></div>
                  </div>
                );
              })
            ) : (
              <div style={{ marginTop: "20px", textAlign: "center" }}>暂无{title}搜索结果</div>
            )}
          </div>
        );
      })}
    </Modal>
  );
};

// 关键帧table
const KeyFrameTable: React.FC<{ data: any[]; onCheckMore: (keyFrameId: number, tagId: number) => void }> = props => {
  const columns: TableColumnsType<AnyObject> = [
    {
      title: "ID",
      key: "id",
      dataIndex: "id",
      width: 100,
    },
    {
      title: "关键词/关键句",
      key: "keySentence",
      dataIndex: "keySentence",
      width: 400,
    },
    {
      title: "标签",
      key: "tagName",
      dataIndex: "tagName",
      width: 300,
    },
    {
      title: "tagId",
      key: "tagId",
      dataIndex: "tagId",
      width: 300,
    },
    {
      title: "素材",
      key: "materials",
      dataIndex: "materials",
      width: 320,
      render: (_, row) => {
        const { aiMaterialList = [] } = row;
        return (
          <>
            <div className={styles.thumb_box}>
              {aiMaterialList.map((item: AnyObject) => {
                return (
                  <>
                    <div className={styles.thumb} key={item.aiMaterialId} style={{ width: "80px", height: "80px" }}>
                      <ImageOrVideo src={item.fileUrl} />
                    </div>
                  </>
                );
              })}
              <Button className={styles.more_btn} onClick={() => handleCheckMore(row)}>
                查<br />看<br />更<br />多
              </Button>
            </div>
          </>
        );
      },
    },
  ];

  const handleCheckMore = (item: AnyObject) => {
    props.onCheckMore(item.id, item.tagId);
  };

  return <Table bordered dataSource={props.data} size={"small"} scroll={{ x: "100%" }} columns={columns} pagination={false} />;
};

const TaskContentModal: React.FC<{
  id: number;
  videoTopicList: AnyObject[];
  anchorList: AnyObject[];
  onOk: () => void;
  onCancel: () => void;
}> = props => {
  const [keyFrameList, setKeyFrameList] = useState<AnyObject[]>([]);
  const [keyFrameId, setKeyFrameId] = useState(0);
  const [tagId, setTagId] = useState(0);
  const [aiMaterialModalV, setAiMaterialModalV] = useState(false);

  const detailInfo = useRef<AnyObject>({});

  useMount(() => {
    getTaskDetail(props.id).then(res => {
      if (res.status === 200) {
        const { keyFrameList = [] } = res.result;
        setKeyFrameList(keyFrameList);
        detailInfo.current = res.result;
      }
    });
  });

  const handleOk = () => {
    // 提交模板
    submitTemplate(props.id).then(res => {
      console.log(res);
      if (res.status === 200) {
        message.success("提交成功");
        props.onOk();
      } else {
        message.error(res.message);
      }
    });
  };

  const handleCancel = () => {
    props.onCancel();
  };

  const handleCheckMore = (keyFrameId: number, tagId: number) => {
    setAiMaterialModalV(true);
    setKeyFrameId(keyFrameId);
    setTagId(tagId);
  };

  const handleAiMaterialModalCancel = () => {
    setAiMaterialModalV(false);
  };

  const scriptContent = detailInfo.current?.gptScriptContent || detailInfo.current?.scriptContent;
  const { referenceVideoUrl, previewVideoUrl, templateExt, humanUserId, templateName, themeName } = detailInfo.current;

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
            <Form.Item label="参考视频">{referenceVideoUrl ? <CVideo src={referenceVideoUrl}></CVideo> : null}</Form.Item>
          </Col>
          <Col span="6">
            <Form.Item label="系统视频">{previewVideoUrl ? <CVideo src={previewVideoUrl}></CVideo> : null}</Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span="6">
            <Form.Item label="选题类型">
              <Select value={templateExt?.videoTopicType} options={props.videoTopicList} disabled></Select>
            </Form.Item>
          </Col>
          <Col span="6">
            <Form.Item label="数字人">
              <Select value={humanUserId} options={props.anchorList} disabled></Select>
            </Form.Item>
          </Col>
          <Col span="6">
            <Form.Item label="模板名称">
              <Input value={templateName} placeholder="请输入模板名称" readOnly />
            </Form.Item>
          </Col>
          <Col span="6">
            <Form.Item label="主题">
              <Input value={themeName} placeholder="请输入主题" readOnly />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="脚本">
          <Input.TextArea rows={6} value={scriptContent} readOnly />
        </Form.Item>
        <Form.Item label="关键帧">
          <KeyFrameTable data={keyFrameList} onCheckMore={handleCheckMore} />
        </Form.Item>
      </Form>

      {aiMaterialModalV ? (
        <AiMaterialModal templateId={props.id} keyFrameId={keyFrameId} tagId={tagId} onCancel={handleAiMaterialModalCancel} />
      ) : null}
    </Modal>
  );
};

export default TaskContentModal;
