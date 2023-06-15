import "./index.less";
import React, { useEffect, useRef, useState } from "react";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import { EMaterialType, IAudio, IDigitalMan, IText } from "src/types/materialType";
import { getImageSize, getVideoWidth } from "src/utils/utils";
import { EOffesetDirection } from "src/types/playerInfo";

const videoStyle: React.CSSProperties = {
  visibility: "hidden",
  position: "absolute",
  left: "-1000",
  right: "-1000",
  zIndex: "100",
};

export default function Player() {
  const videodiv = useRef() as any;
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeed = useAppSelector((state: RootState) => state.player.speed);
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const backgoundMaterial = useAppSelector((state: RootState) => state.player.backgoundMaterial);
  const previewVideo = useAppSelector((state: RootState) => state.player.previewVideo);
  const isPause = useAppSelector((state: RootState) => state.player.isPause);
  const [bgWidth, setBgWidth] = useState<number>(0);
  const [bgHeight, setBgHeight] = useState<number>(0);
  const [canvasOffsetLeft, setCanvasOffsetLeft] = useState<number>();
  const [canvasOffsetTop, setCanvasOffsetTop] = useState<number>();
  const [offsetDirection, setOffsetDirection] = useState<EOffesetDirection>();
  const [videoUrl, setVideoUrl] = useState(
    "https://outin-ca2aab8bad2511e9b12400163e1c9256.oss-cn-shanghai.aliyuncs.com/customerTrans/7d05b5a381ec6c706e352e241f652337/b7b890f-1878d131ef9-0000-0000-013-7f844.mp4",
  );
  // const audioUrl = new URL("src/assets/audio.mp3", import.meta.url).href;
  const stage: any = new window.createjs.Stage(canvas.current);
  const previewContain = new window.createjs.Container();
  stage.addChild(previewContain);
  stage.autoClear = false; //可以防止绘制下来的视频闪烁
  window.createjs.Ticker.setFPS(60);
  window.createjs.Ticker.addEventListener("tick", () => {
    stage.update();
  });

  useEffect(() => {
    videodiv.current.playbackRate = currentSpeed.value;
  }, [currentSpeed]);

  useEffect(() => {
    console.log("backgoundMaterial");
    initDrawerByBg();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backgoundMaterial]);

  useEffect(() => {
    if (!bgHeight || !bgWidth) {
      return;
    }
    if (currentRate.width / currentRate.height < bgWidth / bgHeight) {
      setOffsetDirection(EOffesetDirection.x);
      const scale = currentRate.height / bgHeight;
      const tempCanvasOffsetLeft = (currentRate.width - bgWidth * scale) / 2;
      setCanvasOffsetLeft(tempCanvasOffsetLeft);
    } else {
      setOffsetDirection(EOffesetDirection.y);
      const scale = currentRate.width / bgWidth;
      const tempCanvasOffsetTop = (currentRate.height - bgHeight * scale) / 2;
      setCanvasOffsetTop(tempCanvasOffsetTop);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bgHeight, bgWidth, currentRate]);

  useEffect(() => {
    if (!previewContain || !previewVideo) {
      return;
    }
    clearPreviewContainer(previewContain);
    drawPreviewBg(previewContain);
    drawPreviewDigitalMan(previewContain);
    drawPreviewText(previewContain);
    addAudioToStage();
    addDigitalManVoiceToStage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasOffsetLeft, canvasOffsetTop, materialMap, previewVideo]);

  useEffect(() => {
    if (!previewContain || !previewVideo) {
      return;
    }
    console.log("11111");
    clearPreviewContainer(previewContain);
    setVideoUrl(previewVideo);
    getVideoWidth(previewVideo).then(({ height, width }) => {
      const videoBitMap = new window.createjs.Bitmap(videodiv.current);
      const scale = currentRate.height / height;
      const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
      videoBitMap.x = tempCanvasOffsetLeft;
      videoBitMap.scale = scale;
      previewContain.addChild(videoBitMap);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewVideo]);

  useEffect(() => {
    videoPlayPause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPause]);

  const clearPreviewContainer = (container: any) => {
    if (!container) {
      return;
    }
    container.removeAllChildren();
    const square = new window.createjs.Shape();
    square.graphics.beginFill("#000").drawRect(0, 0, currentRate.width, currentRate.height);
    container.addChild(square);
  };

  const initDrawerByBg = async () => {
    // 背景只会有一个
    if (!backgoundMaterial) {
      return;
    }
    if (backgoundMaterial.value.type === EMaterialType.PICTURE) {
      const { width, height } = await getImageSize(backgoundMaterial.value.url);
      if (width && height) {
        setBgWidth(() => width);
        setBgHeight(() => height);
      }
    }
  };

  const drawPreviewBg = (container: any) => {
    // 一期只用绘制图片、后期会有视频、颜色、无
    // 背景只会有一个
    if (!backgoundMaterial) {
      return;
    }
    if (backgoundMaterial.value.type === EMaterialType.PICTURE) {
      const bgBitMap = new window.createjs.Bitmap(backgoundMaterial.value.url);
      let scale;
      if (offsetDirection === EOffesetDirection.x) {
        scale = currentRate.height / bgHeight;
        bgBitMap.x = canvasOffsetLeft;
      } else {
        scale = currentRate.width / bgWidth;
        bgBitMap.y = canvasOffsetTop;
      }
      bgBitMap.scale = scale;
      container.addChild(bgBitMap);
    } else if (backgoundMaterial.value.type === EMaterialType.VIDEO) {
      const videoBitMap = new window.createjs.Bitmap(videodiv.current);
      const scale = currentRate.height / bgHeight;
      videoBitMap.x = canvasOffsetLeft;
      videoBitMap.scale = scale;
      previewContain.addChild(videoBitMap);
    }
  };

  const drawPreviewDigitalMan = async (container: any) => {
    // 目前只有一个数字人
    const digitalManMaterial = materialMap.get(EMaterialType.DIGITALMAN) as IDigitalMan[];
    if (!digitalManMaterial || digitalManMaterial.length <= 0) {
      return;
    }
    const { width, height } = await getImageSize(digitalManMaterial[0].url);
    const bgBitMap = new window.createjs.Bitmap(digitalManMaterial[0].url);
    const scale = currentRate.height / height;
    bgBitMap.scale = scale;
    const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
    bgBitMap.x = tempCanvasOffsetLeft;
    container.addChild(bgBitMap);
  };

  const addAudioToStage = () => {
    // 目前只添加一段音频
    const audioMaterial = materialMap.get(EMaterialType.AUDIO) as IAudio[];
    if (!audioMaterial || audioMaterial.length <= 0) {
      return;
    }
    window.createjs.Sound.registerSound(audioMaterial[0].url, EMaterialType.AUDIO.toString());
  };

  const addDigitalManVoiceToStage = () => {
    // 目前只添加一段音频
    const audioMaterial = materialMap.get(EMaterialType.DIGITALMANVOICE) as IAudio[];
    if (!audioMaterial || audioMaterial.length <= 0) {
      return;
    }
    window.createjs.Sound.registerSound(
      audioMaterial[0].url,
      EMaterialType.DIGITALMANVOICE.toString(),
    );
  };

  const drawPreviewText = (container: any) => {
    const textMaterial = materialMap.get(EMaterialType.TEXT) as IText[];
    if (!textMaterial || textMaterial.length <= 0) {
      return;
    }
    textMaterial.forEach(item => {
      // 文字绘制
      const text = new window.createjs.Text(item.content, "20px Arial", item.color);
      // bounds = text1.getBounds();
      text.x = canvasOffsetLeft;
      container.addChild(text);
    });
  };

  const videoPlayPause = () => {
    if (!isPause) {
      videodiv.current.play(); // 播放
      window.createjs.Sound.play(EMaterialType.DIGITALMANVOICE.toString()); //声音播放
      window.createjs.Sound.play(EMaterialType.AUDIO.toString()); //声音播放
    } else {
      videodiv.current.pause(); // 暂停
      window.createjs.Sound.stop(EMaterialType.DIGITALMANVOICE.toString()); //暂停
      window.createjs.Sound.stop(EMaterialType.AUDIO.toString()); //暂停
    }
  };

  return (
    <>
      <div className="video-player-frame">
        <video
          style={videoStyle}
          width="250"
          ref={videodiv}
          src={videoUrl}
          autoPlay={false}
          muted
        ></video>
        <canvas
          className="video-player-canvas"
          ref={canvas}
          width={currentRate.width}
          height={currentRate.height}
        ></canvas>
      </div>
    </>
  );
}
