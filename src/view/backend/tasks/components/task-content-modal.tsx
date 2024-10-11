import { useMount } from "ahooks";
import { Button, Image, Modal, Table } from "antd";
import React, { useState } from "react";
import { fetchMoreMaterial, getTaskDetail, postLabels } from "../api";
import styles from "../style.module.less";
import { classNames } from "src/utils/utils";
import { AnyObject } from "antd/es/_util/type";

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
  keyFrameId: number;
  userLabelMaterialList: number[];
  onOk: (keyFrameId: number, materialIdList: number[]) => void;
  onCancel: () => void;
}> = props => {
  const [smallRedBookMaterialList, setSmallRedBookMaterialList] = useState<AnyObject[]>([]);
  const [baiDuMaterialList, setBaiDuMaterialList] = useState<AnyObject[]>([]);
  const [customUploadMaterialList, setCustomUploadMaterialList] = useState<AnyObject[]>([]);
  const [fileUrl, setFileUrl] = useState("");
  const [materialFileDescription, setMaterialFileDescription] = useState("");

  const applyRecord = (list: AnyObject[]) => {
    if (props.userLabelMaterialList.length === 0) return list;
    return list.map(item => {
      item.choiceStatus = props.userLabelMaterialList.includes(item.aiMaterialId);
      return item;
    });
  };

  useMount(() => {
    fetchMoreMaterial(props.keyFrameId).then(res => {
      if (res.status === 200) {
        const { smallRedBookMaterialList = [], baiDuMaterialList = [], customUploadMaterialList = [], fileUrl, materialFileDescription } = res.result;
        setSmallRedBookMaterialList(applyRecord(smallRedBookMaterialList));
        setBaiDuMaterialList(applyRecord(baiDuMaterialList));
        setCustomUploadMaterialList(applyRecord(customUploadMaterialList));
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
    props.onOk(props.keyFrameId, materialIdList);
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
const KeyFrameTable: React.FC<{ data: any[]; onCheckMore: (keyFrameId: number) => void }> = props => {
  const columns = [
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
      minWidth: 260,
    },
    {
      title: "标签",
      key: "tagName",
      dataIndex: "tagName",
      width: 200,
      slot: "tagName",
    },
    {
      title: "tagId",
      key: "tagId",
      dataIndex: "tagId",
      width: 150,
    },
    {
      title: "素材",
      key: "materials",
      dataIndex: "materials",
      width: 320,
      render: (_: any, row: AnyObject) => {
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
    props.onCheckMore(item.id);
  };

  return <Table bordered dataSource={props.data} size={"small"} columns={columns} pagination={false} />;
};

const TaskContentModal: React.FC<{
  id: number;
  onOk: () => void;
  onCancel: () => void;
}> = props => {
  const [keyFrameList, setKeyFrameList] = useState<AnyObject[]>([]);
  const [keyFrameId, setKeyFrameId] = useState(0);
  const [aiMaterialModalV, setAiMaterialModalV] = useState(false);

  useMount(() => {
    getTaskDetail(props.id).then(res => {
      if (res.status === 200) {
        const { keyFrameList = [] } = res.result;
        setKeyFrameList(keyFrameList);
      }
    });
  });

  const handleOk = () => {
    props.onOk();
    postLabels({
      id: props.id,
      keyFrameList: keyFrameList.map(item => ({
        id: item.id,
        tagId: item.tagId,
        userLabelMaterialList: item.userLabelMaterialList,
      })),
    });
  };

  const handleCancel = () => {
    props.onCancel();
  };

  const handleCheckMore = (keyFrameId: number) => {
    setAiMaterialModalV(true);
    setKeyFrameId(keyFrameId);
  };

  const handleAiMaterialModalOk = (keyFrameId: number, materialIdList: number[]) => {
    const keyFrameObj = keyFrameList.find(item => item.id === keyFrameId);
    if (keyFrameObj) {
      keyFrameObj.userLabelMaterialList = materialIdList;
    }
    setAiMaterialModalV(false);
  };

  const userLabelMaterialList = keyFrameList.find(item => item.id === keyFrameId)?.userLabelMaterialList || [];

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
      <KeyFrameTable data={keyFrameList} onCheckMore={handleCheckMore} />
      {aiMaterialModalV ? (
        <AiMaterialModal
          keyFrameId={keyFrameId}
          userLabelMaterialList={userLabelMaterialList}
          onOk={handleAiMaterialModalOk}
          onCancel={() => setAiMaterialModalV(false)}
        />
      ) : null}
    </Modal>
  );
};

export default TaskContentModal;
