import React, { useRef, useState } from "react";
import { Col, Modal, Row, Button, Form, InputNumber, message, Spin } from "antd";
import CVideo from "src/components/c-video";
import Attachment from "./attachment";
import { AnyObject } from "antd/es/_util/type";
import styles from "../style.module.less";
import { EAliTaskType } from "../../types/enum";
import { executeMaterialTask } from "../../utils/api-request";
import { v4 as uuid } from "uuid";
import { useMount, useUnmount } from "ahooks";

const withStopPropagation = (handler: (...args: any[]) => void) => {
  return (e: React.MouseEvent) => {
    e.stopPropagation(); // 阻止事件冒泡
    handler();
  };
};

interface ClipEditModalProps {
  clipInfo: AnyObject;
  onOk: (payload: AnyObject) => void;
  onCancel: () => void;
}

const ClipEditModal: React.FC<ClipEditModalProps> = ({ clipInfo, onOk, onCancel }) => {
  const [polygon, setPolygon] = useState<any[]>([]);
  const [clickedMarkBoxRect, setClickedMarkBoxRect] = useState<any | null>(null);
  const [videoWidth, setVideoWidth] = useState<number>(0);
  const [videoHeight, setVideoHeight] = useState<number>(0);
  const [videoUrl, setVideoUrl] = useState<string>(clipInfo.videoUrl);
  const [croping, setCroping] = useState(false);

  const renderAreaRef = useRef<HTMLDivElement>(null);
  const loopTask = useRef<any>(null);

  useMount(() => {
    document.addEventListener("click", handleClickDocument);
  });

  useUnmount(() => {
    document.removeEventListener("click", handleClickDocument);
  });

  const handleVideoLoaded = () => {
    const videoEle = document.querySelector("video") as HTMLVideoElement;
    if (!videoWidth && videoEle) {
      setVideoWidth(videoEle.videoWidth);
      setVideoHeight(videoEle.videoHeight);
    }
  };

  const handleClickDocument = () => {
    setClickedMarkBoxRect(null);
  };

  const handleCreateSelection = (type: "crop") => {
    if (!renderAreaRef.current) return;

    const width = renderAreaRef.current.clientWidth;
    const height = renderAreaRef.current.clientHeight;

    const rect = {
      x: 0,
      y: 0,
      width,
      height: Math.min(width, height),
      uuid: uuid(),
      type,
    };

    setPolygon(prevPolygon => [...prevPolygon, rect]);
    handleClickMarkBox(rect);
  };

  const handleDelElement = (index: number) => {
    setPolygon(prevPolygon => prevPolygon.filter((_, i) => i !== index));
    setClickedMarkBoxRect(null);
  };

  const handleClickMarkBox = (rect: any) => {
    setClickedMarkBoxRect(rect);
  };

  const handleUpdateRect = ({ width, height, x, y }: any) => {
    if (clickedMarkBoxRect) {
      const updatedRect = { ...clickedMarkBoxRect, width, height, x, y };
      setClickedMarkBoxRect(updatedRect);
      setPolygon(prevPolygon => prevPolygon.map(rect => (rect.uuid === clickedMarkBoxRect.uuid ? updatedRect : rect)));
    }
  };

  const calcArea = (rect: any) => {
    if (!renderAreaRef.current) return;

    const renderWidth = renderAreaRef.current.clientWidth;
    const renderHeight = renderAreaRef.current.clientHeight;
    const videoEle = document.querySelector("video") as HTMLVideoElement;

    const { x, y, width, height } = rect;

    const position = {
      x: parseFloat(((x / renderWidth) * 100).toFixed(2)) / 100,
      y: parseFloat(((y / renderHeight) * 100).toFixed(2)) / 100,
      width: parseFloat(((width / renderWidth) * 100).toFixed(2)) / 100,
      height: parseFloat(((height / renderHeight) * 100).toFixed(2)) / 100,
      videoOriginWidth: videoEle.videoWidth,
      videoOriginHeight: videoEle.videoHeight,
    };

    return position;
  };

  const handleEraseOrCrop = async (type: "erase" | "crop") => {
    const rect = polygon.find(rect => rect.type === type);
    if (!rect) return;

    const position = calcArea(rect);
    if (!position || position.x < 0 || position.y < 0 || position.width > 1 || position.height > 1) {
      message.info("擦除区域不能超出视频范围");
      return;
    }

    setCroping(true);

    loopTask.current = executeMaterialTask({
      data: {
        videoUrl: videoUrl,
        jobType: EAliTaskType.CROP,
        cropPosition: position,
      },
      success: (res: any) => {
        setVideoUrl(res.originVideoCropUrl);
        setPolygon([]);
        setClickedMarkBoxRect(null);
        updateVideoSize(position);
      },
      complete: () => {
        setCroping(false);
      },
    });
  };

  const updateVideoSize = ({ width, height }: any) => {
    setVideoWidth(clipInfo.videoWidth * width);
    setVideoHeight(clipInfo.videoHeight * height);
  };

  const handleOk = () => {
    onOk({
      videoUrl: videoUrl,
      videoWidth: videoWidth,
      videoHeight: videoHeight,
    });
    handleCancel();
  };

  const handleCancel = () => {
    onCancel();
  };

  const computedStyle = (rect: any) => {
    return { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.width}px`, height: `${rect.height}px` };
  };

  const cropBtnDisabled = polygon.find(rect => rect.type === "crop") === undefined;

  const footer = (
    <>
      <Button onClick={handleCancel}>取消</Button>
      <Button disabled={cropBtnDisabled} loading={croping} onClick={() => handleEraseOrCrop("crop")}>
        抠图预览
      </Button>
      <Button type="primary" onClick={handleOk}>
        应用
      </Button>
    </>
  );

  const resizeBox = ["ne-resize", "se-resize", "sw-resize", "nw-resize"];

  return (
    <Modal open={true} onOk={handleOk} onCancel={handleCancel} title="片段编辑" width="850px" footer={footer} centered>
      <Row>
        <Col span="12">
          <div className={styles.preview_viewport}>
            <div className={styles.render_area} ref={renderAreaRef}>
              <CVideo src={videoUrl} onLoadedData={handleVideoLoaded} />
              {polygon.map((rect: any, index: number) => (
                <div
                  key={index}
                  className={styles.mark_box}
                  style={computedStyle(rect)}
                  onClick={withStopPropagation(() => handleClickMarkBox(rect))}
                ></div>
              ))}
              {clickedMarkBoxRect ? (
                <div className={styles.handle_box} style={computedStyle(clickedMarkBoxRect)}>
                  <Attachment rect={clickedMarkBoxRect} resizeBox={resizeBox} onUpdateRect={handleUpdateRect} />
                </div>
              ) : null}
            </div>

            {croping ? (
              <Spin
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "rgba(255, 255, 255, 0.8)",
                }}
              />
            ) : null}
          </div>
        </Col>
        <Col span="12" style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ marginBottom: "10px" }}>
            <Button type="primary" disabled={!cropBtnDisabled} onClick={() => handleCreateSelection("crop")}>
              创建抠图选区
            </Button>
          </div>
          <Form className={styles.attrs_panel} labelCol={{ span: 9 }} onClick={withStopPropagation(() => {})}>
            {polygon.map((rect: any, index: number) => (
              <div key={index}>
                <Row style={{ marginBottom: "10px" }}>
                  <span style={{ margin: "0 8px" }}>{`${rect.type === "erase" ? "擦除选区" : "抠图选区"}`}</span>
                  <Button size="small" type="primary" danger onClick={() => handleDelElement(index)}>
                    删除
                  </Button>
                </Row>
                <Row>
                  <Col span="12">
                    <Form.Item label="x">
                      <InputNumber min={0} value={rect.x} onChange={value => handleUpdateRect({ ...rect, x: value })} />
                    </Form.Item>
                  </Col>
                  <Col span="12">
                    <Form.Item label="y">
                      <InputNumber min={0} value={rect.y} onChange={value => handleUpdateRect({ ...rect, y: value })} />
                    </Form.Item>
                  </Col>
                  <Col span="12">
                    <Form.Item label="宽">
                      <InputNumber min={0} value={rect.width} onChange={value => handleUpdateRect({ ...rect, width: value })} />
                    </Form.Item>
                  </Col>
                  <Col span="12">
                    <Form.Item label="高">
                      <InputNumber min={0} value={rect.height} onChange={value => handleUpdateRect({ ...rect, height: value })} />
                    </Form.Item>
                  </Col>
                </Row>
              </div>
            ))}
          </Form>
        </Col>
      </Row>
    </Modal>
  );
};

export default ClipEditModal;
