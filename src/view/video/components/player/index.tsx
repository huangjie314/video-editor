import "./index.less";
import React, { useEffect, useRef, useState } from "react";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import {
  EMaterialType,
  IBackground,
  IBackgroundMusic,
  IDigitalMan,
  IDigitalManVoice,
  IText,
} from "src/types/materialType";
import { dataURLtoFile, getImageSize, getVideoInfo } from "src/utils/utils";
import { ECanvasOffesetDirection, ETrackDirection } from "src/types/playerInfo";
import { useHotkeys } from "react-hotkeys-hook";
import { postObject } from "src/components/t8t-upload/api";
import { ACCESS_TYPE, BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { setDigitalManPositionInfo, synthesisData } from "src/view/video/playerDataUtil";
import { saveDraft } from "src/api/draft";
import { EDriveMode } from "src/types/enum";

const videoStyle: React.CSSProperties = {
  visibility: "hidden",
  position: "absolute",
  top: "-1000px",
  right: "-1000px",
};
export default function Player() {
  const videodiv = useRef() as any;
  const backgroundRef = useRef() as any;
  const digitalManRef = useRef() as any;
  const backgroundAudio = useRef() as any;
  const digitalManAudio = useRef() as any;
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeed = useAppSelector((state: RootState) => state.player.speed);
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const finishedVideoUrl = useAppSelector((state: RootState) => state.player.finishedVideoUrl);
  const isPause = useAppSelector((state: RootState) => state.player.isPause);
  const currentFrame = useAppSelector((state: RootState) => state.player.currentFrame);
  const totleFrame = useAppSelector((state: RootState) => state.player.totleFrame);
  const selectMaterial = useAppSelector((state: RootState) => state.player.selectMaterial);
  const [videoUrl, setVideoUrl] = useState("");
  const draftId = useAppSelector((state: RootState) => state.player.draftId);

  useHotkeys("ctrl+s", e => cutImageByCanvas(e));
  const cutImageByCanvas = async (event: Event) => {
    event.stopPropagation();
    event.preventDefault();
    const imgBase64 = canvas?.current?.toDataURL("image/jpg", 1);
    const uploadRes = await postObject({
      file: dataURLtoFile(imgBase64, "nihao.jpg"),
      accessType: ACCESS_TYPE.PUBLIC,
      customPath: "draft",
      bizId: BIZ_ID_TYPE.TC,
    });
    if (uploadRes && uploadRes.status === 200) {
      const url = uploadRes.result.url;
      console.log("URL：", url);
      // 保存草稿
      const sendData = synthesisData(materialMap);
      saveDraft({ ...sendData, videoCover: url, draftId });
    }
  };

  // const audioUrl = new URL("src/assets/audio.mp3", import.meta.url).href;
  const stage: any = new window.createjs.Stage(canvas.current);
  // stage.enableMouseOver();
  const previewContain = new window.createjs.Container();
  const digitalManContain = new window.createjs.Container();
  const trackContain = new window.createjs.Container();
  stage.addChild(previewContain);
  stage.addChild(digitalManContain);
  stage.addChild(trackContain);

  stage.autoClear = false; //可以防止绘制下来的视频闪烁
  window.createjs.Ticker.setFPS(60);
  window.createjs.Ticker.addEventListener("tick", () => {
    stage.update();
  });

  window.createjs.Sound.registerPlugins([window.createjs.HTMLAudioPlugin]);

  useEffect(() => {
    videodiv.current.playbackRate = currentSpeed.value;
  }, [currentSpeed]);

  useEffect(() => {
    videoPlayPause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPause]);

  useEffect(() => {
    if (!previewContain) {
      return;
    }
    if (finishedVideoUrl) {
      clearPreviewContainer(previewContain);
      setVideoUrl(finishedVideoUrl);
      getVideoInfo(finishedVideoUrl).then(({ height, width }) => {
        const videoBitMap = new window.createjs.Bitmap(videodiv.current);
        const scale = currentRate.height / height;
        const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
        videoBitMap.x = tempCanvasOffsetLeft;
        videoBitMap.scale = scale;
        previewContain.addChild(videoBitMap);
      });
      return;
    }
    addBackgroungdMusicToStage();
    addDigitalManVoiceToStage();
    console.log("selectMaterial:", selectMaterial);
    if (!checkReDraw(selectMaterial?.type)) {
      return;
    }
    clearPreviewContainer(previewContain);
    drawPreviewBg(previewContain);
    drawPreviewDigitalMan(digitalManContain);
    drawPreviewText(previewContain);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRate, materialMap, finishedVideoUrl]);

  useEffect(() => {
    drawSelectTrack();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectMaterial]);

  const clearPreviewContainer = (container: any) => {
    if (!container) {
      return;
    }
    container.removeAllChildren();
    const square = new window.createjs.Shape();
    square.graphics.beginFill("#000").drawRect(0, 0, currentRate.width, currentRate.height);
    container.addChild(square);
  };

  const checkReDraw = (type: EMaterialType | undefined) => {
    if (type === EMaterialType.BACKGROUNDMUSIC || type === EMaterialType.DIGITALMANVOICE) {
      return false;
    }
    return true;
  };

  const drawPreviewBg = async (container: any) => {
    const backgroundMaterial = materialMap.get(EMaterialType.BACKGROUND) as IBackground[];
    if (!backgroundMaterial || backgroundMaterial.length <= 0) {
      return {};
    }
    // 一期只用绘制图片、后期会有视频、颜色、无
    // 背景只会有一个
    const { width = 0, height = 0 } = await getImageSize(backgroundMaterial[0].url);
    let offsetDir: ECanvasOffesetDirection = ECanvasOffesetDirection.x;
    let canvasOffset = 0;
    if (currentRate.width / currentRate.height < width / height) {
      const scale = currentRate.height / height;
      const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
      canvasOffset = tempCanvasOffsetLeft;
    } else {
      offsetDir = ECanvasOffesetDirection.y;
      const scale = currentRate.width / width;
      const tempCanvasOffsetTop = (currentRate.height - height * scale) / 2;
      canvasOffset = tempCanvasOffsetTop;
    }

    if (backgroundMaterial[0].type === EMaterialType.PICTURE) {
      backgroundRef.current.src = backgroundMaterial[0].url + "?tamp=" + new Date().valueOf();
      const bgBitMap = new window.createjs.Bitmap(backgroundRef.current);
      let scale;
      if (offsetDir === ECanvasOffesetDirection.x) {
        scale = currentRate.height / height;
        bgBitMap.x = canvasOffset;
      } else {
        scale = currentRate.width / width;
        bgBitMap.y = canvasOffset;
      }
      bgBitMap.scale = scale;
      container.addChild(bgBitMap);
      // container.addChildAt(bgBitMap, 0);
    } else if (backgroundMaterial[0].type === EMaterialType.VIDEO) {
      const videoBitMap = new window.createjs.Bitmap(videodiv.current);
      const scale = currentRate.height / height;
      videoBitMap.x = canvasOffset;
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

    // const { width, height } = await getImageSize(digitalManMaterial[0].url);
    const digitalMan = digitalManMaterial[0];
    const tempDigitalMan = await setDigitalManPositionInfo(digitalMan, currentRate);
    const { x, scale, url } = tempDigitalMan;
    digitalManRef.current.src = url + "?tamp=" + new Date().valueOf();
    const bgBitMap = new window.createjs.Bitmap(digitalManRef.current);
    bgBitMap.scale = scale;
    bgBitMap.x = x;
    container.addChildAt(bgBitMap);
  };

  const drawSelectTrack = () => {
    const digitalManMaterials = materialMap.get(EMaterialType.DIGITALMAN) as IDigitalMan[];
    if (!digitalManMaterials || digitalManMaterials.length <= 0) {
      return;
    }
    const digitalManMaterial = digitalManMaterials[0];
    const tempDigitalMan = selectMaterial?.value as IDigitalMan;
    if (tempDigitalMan.id !== digitalManMaterial.id || !tempDigitalMan?.isControl) {
      return;
    }
    drawTrackFrame(digitalManMaterial);
    drawTrackTopLeft(digitalManMaterial);
    drawTrackTopRight(digitalManMaterial);
    drawTrackBottomRight(digitalManMaterial);
    drawTrackBottomLeft(digitalManMaterial);
  };

  const drawTrackFrame = (digitalManMaterial: IDigitalMan) => {
    const { x = 0, y = 0, height = 100, width = 100, scale = 1 } = digitalManMaterial;
    const shape = new window.createjs.Shape();
    const graphics = shape.graphics;
    graphics.beginStroke("#838788");
    graphics.setStrokeStyle(2);
    graphics.moveTo(x, y);
    graphics.lineTo(x + width * scale, y);
    graphics.lineTo(x + width * scale, height * scale);
    graphics.lineTo(x, height * scale);
    graphics.lineTo(x, y);
    trackContain.addChild(shape);
  };

  const drawTrackTopLeft = (digitalManMaterial: IDigitalMan) => {
    const { x = 0, y = 0 } = digitalManMaterial;
    const shapeTopLeft = new window.createjs.Shape();
    const graphicsTopLeft = shapeTopLeft.graphics;
    graphicsTopLeft.beginFill("#ffffff").rect(x - 5, y - 5, 10, 10);
    trackEvent(digitalManMaterial, shapeTopLeft, ETrackDirection.TOPLEFT);
    trackContain.addChild(shapeTopLeft);
  };

  const drawTrackTopRight = (digitalManMaterial: IDigitalMan) => {
    const { x = 0, y = 0, width = 100, scale = 1 } = digitalManMaterial;
    const shapeTopRight = new window.createjs.Shape();
    const graphicsTopRight = shapeTopRight.graphics;
    graphicsTopRight.beginFill("#ffffff").rect(x + width * scale - 5, y - 5, 10, 10);
    trackEvent(digitalManMaterial, shapeTopRight, ETrackDirection.TOPRIGHT);
    trackContain.addChild(shapeTopRight);
  };

  const drawTrackBottomRight = (digitalManMaterial: IDigitalMan) => {
    const { x = 0, height = 100, width = 100, scale = 1 } = digitalManMaterial;
    const shapeBottomRight = new window.createjs.Shape();
    const graphicsBottomRight = shapeBottomRight.graphics;
    graphicsBottomRight
      .beginFill("#ffffff")
      .rect(x + width * scale - 5, height * scale - 5, 10, 10);
    trackEvent(digitalManMaterial, shapeBottomRight, ETrackDirection.BOTTOMRIGHT);
    trackContain.addChild(shapeBottomRight);
  };

  const drawTrackBottomLeft = (digitalManMaterial: IDigitalMan) => {
    const { x = 0, height = 100, scale = 1 } = digitalManMaterial;
    const shapeBottomLeft = new window.createjs.Shape();
    const graphicsBottomLeft = shapeBottomLeft.graphics;
    graphicsBottomLeft.beginFill("#ffffff").rect(x - 5, height * scale - 5, 10, 10);
    trackEvent(digitalManMaterial, shapeBottomLeft, ETrackDirection.BOTTOMLEFT);
    trackContain.addChild(shapeBottomLeft);
  };

  const trackEvent = (digitalManMaterial: IDigitalMan, shape: any, direction: ETrackDirection) => {
    shape.addEventListener("mouseover", function (e: any) {
      console.log("1111进入", e);
    });
    shape.addEventListener("mouseout", function (e: any) {
      console.log("1111出去", e);
    });
    shape.addEventListener("mousedown", () => {
      const offsetX = shape.graphics.command.x;
      const offsetY = shape.graphics.command.y;
      const { width, height, scale } = digitalManMaterial;
      console.log("width:", width);
      console.log("height:", height);
      console.log("scale:", scale);
      stage.addEventListener("stagemousemove", () => {
        if (direction === ETrackDirection.TOPLEFT) {
          // 重绘当前stage， 发消息给其他图层
          const tempDigitalManMaterial = {
            ...digitalManMaterial,
            x: stage.mouseX - offsetX,
            y: stage.mouseY - offsetY,
          };
          console.log("tempDigitalManMaterial:", tempDigitalManMaterial);
        }

        shape.x = stage.mouseX - offsetX;
        shape.y = stage.mouseY - offsetY;
      });
      stage.addEventListener("stagemouseup", (e: any) => {
        e.target.removeAllEventListeners();
      });
    });
  };

  const addBackgroungdMusicToStage = () => {
    // 目前只添加一段音频
    const audioMaterial = materialMap.get(EMaterialType.BACKGROUNDMUSIC) as IBackgroundMusic[];
    if (!audioMaterial || audioMaterial.length <= 0) {
      return;
    }

    backgroundAudio.current.src = audioMaterial[0].url;

    // if(!backgroundMusicInstance.current){
    //   window.createjs.Sound.registerSound(
    //     audioMaterial[0].url,
    //     EMaterialType.BACKGROUNDMUSIC.toString(),
    //   );
    //   backgroundMusicInstance.current = window.createjs.Sound.createInstance(EMaterialType.BACKGROUNDMUSIC.toString())
    //   backgroundMusicInstance.current.setPlaybackResource(backgroundAudio.current)
    // }else{
    //   const resource = backgroundMusicInstance.current.getPlaybackResource();
    //   if (!resource) {
    //     return;
    //   }
    //   resource.src = audioMaterial[0].url
    // }
  };

  const addDigitalManVoiceToStage = () => {
    // 目前只添加一段音频
    const audioMaterial = materialMap.get(EMaterialType.DIGITALMANVOICE) as IDigitalManVoice[];
    if (!audioMaterial || audioMaterial.length <= 0) {
      return;
    }
    const { drivingMode, textAudioUrl, drivingInput } = audioMaterial[0];
    const url = drivingMode === EDriveMode.TEXT ? textAudioUrl : drivingInput;
    if (!url) {
      return;
    }
    digitalManAudio.current.src = url;
    // window.createjs.Sound.registerSound(url, EMaterialType.DIGITALMANVOICE.toString());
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
      // text.x = canvasOffset;
      container.addChild(text);
    });
  };

  const videoPlayPause = () => {
    if (!isPause) {
      let tempCurrentFrame;
      if (totleFrame <= currentFrame) {
        tempCurrentFrame = 0;
      } else {
        tempCurrentFrame = currentFrame;
      }
      if (videoUrl) {
        videodiv.current.currentTime = tempCurrentFrame / 30;
        videodiv.current.play(); // 播放
      }

      backgroundAudio.current.playbackRate = currentSpeed.value;
      backgroundAudio.current.play();
      digitalManAudio.current.playbackRate = currentSpeed.value;
      digitalManAudio.current.play();

      // if (backgroundMusic) {
      //   if (backgroundMusicInstance.current) {
      //     const resource = backgroundMusicInstance.current.getPlaybackResource();
      //     if (!resource) {
      //       return;
      //     }
      //     resource.play();
      //     resource.playbackRate = currentSpeed.value;
      //   } else {
      //     backgroundMusicInstance.current = window.createjs.Sound.play(
      //       EMaterialType.BACKGROUNDMUSIC.toString(),
      //     );
      //     const resource = backgroundMusicInstance.current.getPlaybackResource();
      //     resource && (resource.playbackRate = currentSpeed.value);
      //   }
      // }

      // if (digitalManVoice) {
      //   if (digitalVoiceInstance.current) {
      //     const resource = digitalVoiceInstance.current.getPlaybackResource();
      //     if (!resource) {
      //       return;
      //     }
      //     resource.play();
      //     resource.playbackRate = currentSpeed.value;
      //   } else {
      //     digitalVoiceInstance.current = window.createjs.Sound.play(
      //       EMaterialType.DIGITALMANVOICE.toString(),
      //     );
      //     const resource = digitalVoiceInstance.current.getPlaybackResource();
      //     resource && (resource.playbackRate = currentSpeed.value);
      //   }
      // }
    } else {
      videoUrl && videodiv.current.pause(); // 视频暂停

      backgroundAudio.current.pause();
      digitalManAudio.current.pause();
      // 音频暂停
      // if (backgroundMusicInstance.current) {
      //   const resource = backgroundMusicInstance.current.getPlaybackResource();
      //   resource && resource.pause();
      // }
      // if (digitalVoiceInstance.current) {
      //   const resource = digitalVoiceInstance.current.getPlaybackResource();
      //   resource && resource.pause();
      // }
    }
  };

  return (
    <>
      <div className="video-player-frame">
        <img style={videoStyle} ref={backgroundRef} crossOrigin="anonymous" />
        <img style={videoStyle} ref={digitalManRef} crossOrigin="anonymous" />
        <audio style={videoStyle} ref={backgroundAudio}></audio>
        <audio style={videoStyle} ref={digitalManAudio}></audio>
        <video
          style={videoStyle}
          width="250"
          ref={videodiv}
          src={videoUrl}
          autoPlay={true}
          crossOrigin="anonymous"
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
