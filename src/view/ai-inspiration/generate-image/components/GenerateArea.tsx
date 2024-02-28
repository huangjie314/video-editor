import { Flex, Image, Row, Col, message, Progress, Space } from "antd";
import React, { useCallback, useEffect, useState } from "react";
import emptyPng from "src/assets/image/empty.png";
import {
  DownloadOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  SwapOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  DeleteOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import styles from "../style.module.less";
import { download } from "src/utils/fileOp";
import { getFileName } from "src/utils/utils";
import InfiniteScroll from "react-infinite-scroll-component";
import { ITaskResult, deleteImage, fetchList } from "src/api/genImage";
import { useFetchList } from "src/hooks/useFetchList";
import { EndMessage, Loading } from "src/components/customize";
import imageGeneratingPng from "../../assets/image-generating.png";
import PubSub from "pubsub-js";

const GenerateArea: React.FC = () => {
  const [previewUrl, setPreviewUrl] = useState("");

  const { rows, total, loading, next, setRows } = useFetchList(fetchList, { page: 1, size: 100 });

  const [generatingImages, setGeneratingImages] = useState<string[]>([]);

  const [generatingProgress, setGeneratingProgress] = useState(0);

  const handleDownload = (src: string) => {
    download(src, getFileName(src));
  };

  const handleDelete = (id: number) => {
    deleteImage(id).then(res => {
      if (res) {
        const deleteIndex = rows.findIndex(row => row.id === id);
        rows.splice(deleteIndex, 1);
        setRows(rows, 1);
        message.success("删除成功");
      } else {
        message.error("删除失败");
      }
    });
  };

  const handlePreview = (src: string) => {
    setPreviewUrl(src);
  };

  const handleImageGenerate = useCallback(
    (payload: ITaskResult & { stage: "generated" | "generating"; resultImgUrlList: string[] }) => {
      const { resultImgUrlList, progress, stage } = payload;
      if (stage === "generated") {
        setGeneratingImages([]);
        setGeneratingProgress(0);
        setRows(resultImgUrlList.concat(rows), -resultImgUrlList.length);
      } else {
        setGeneratingImages(resultImgUrlList);
        setGeneratingProgress(progress);
      }
    },
    [rows, setRows],
  );

  useEffect(() => {
    PubSub.subscribe("imageGenerate", (_, payload) => {
      handleImageGenerate(payload);
    });
    return () => {
      PubSub.unsubscribe("imageGenerate");
    };
  }, [handleImageGenerate]);

  const imageGeneratingBlock = (index: number, percent: number) => (
    <Col span={6} key={index}>
      <div className={styles.thumb__block} style={{ backgroundColor: "#f6f8ff" }}>
        <div className={styles.generating__block}>
          <img src={imageGeneratingPng} width={40} height={40} />
          <p style={{ marginBottom: "10px" }}>图像生成中...</p>
          <Progress percent={percent} size="small" showInfo={false} trailColor="#ffffff" />
        </div>
      </div>
    </Col>
  );

  return (
    <Flex className="flex-1 bg-white ml-[10px] rounded-xl relative" vertical>
      <div className="font-bold text-[20px] py-[30px] px-[20px]">生成区</div>
      <div className={styles.generate__area} id="imageGenerateArea">
        <InfiniteScroll
          dataLength={rows.length}
          next={next}
          hasMore={rows.length < total}
          loader={loading && <Loading />}
          endMessage={rows.length > 0 ? <EndMessage len={rows.length} /> : null}
          scrollableTarget="imageGenerateArea"
        >
          <div className={styles.thumb__wrapper}>
            <Row gutter={[20, 20]}>
              {generatingImages.map((_, index) => imageGeneratingBlock(index, generatingProgress))}
              {rows.map(item => (
                <Col span={6} key={item.id}>
                  <div className={styles.thumb__block}>
                    <img className={styles.thumb} loading="lazy" src={item.imgUrl} />
                    <div className={styles.mask}>
                      <div className="cursor-pointer absolute bottom-4 right-4">
                        <EyeOutlined
                          className="text-[16px] text-[#ffffff] mr-2"
                          onClick={() => handlePreview(item.imgUrl)}
                        />
                        <DownloadOutlined
                          className="text-[16px] text-[#ffffff] mr-2"
                          onClick={() => handleDownload(item.imgUrl)}
                        />
                        <DeleteOutlined
                          className="text-[16px] text-[#ffffff]"
                          onClick={() => handleDelete(item.id)}
                        />
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </div>
        </InfiniteScroll>
        {rows.length > 0 ? (
          <Image
            style={{ display: "none" }}
            preview={{
              visible: !!previewUrl,
              src: previewUrl,
              onVisibleChange: () => {
                setPreviewUrl("");
              },
              toolbarRender: (
                _,
                {
                  transform: { scale },
                  actions: { onFlipY, onFlipX, onRotateLeft, onRotateRight, onZoomOut, onZoomIn },
                },
              ) => (
                <Space size={12} className={styles.toolbar__wrapper}>
                  <DownloadOutlined onClick={() => handleDownload(previewUrl)} />
                  <SwapOutlined rotate={90} onClick={onFlipY} />
                  <SwapOutlined onClick={onFlipX} />
                  <RotateLeftOutlined onClick={onRotateLeft} />
                  <RotateRightOutlined onClick={onRotateRight} />
                  <ZoomOutOutlined disabled={scale === 1} onClick={onZoomOut} />
                  <ZoomInOutlined disabled={scale === 50} onClick={onZoomIn} />
                </Space>
              ),
            }}
          />
        ) : null}
        {rows.length + generatingImages.length === 0 ? (
          <Flex
            vertical
            align="center"
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            gap={10}
          >
            <img src={emptyPng} width={100} height={100} />
            <div>快去上传你的创意图片</div>
          </Flex>
        ) : null}
      </div>
    </Flex>
  );
};

export default GenerateArea;
