import "./index.less";
import React, { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import {
  EMaterialType,
  IBackground,
  IBackgroundMusic,
  IDigitalMan,
  IDigitalManVoice,
  IText,
  TMaterialInstance,
} from "src/types/materialType";
import { dataURLtoFile, getImageSize, getVideoInfo } from "src/utils/utils";
import { ECanvasOffesetDirection } from "src/types/playerInfo";
import { useHotkeys } from "react-hotkeys-hook";
import { postObject } from "src/components/t8t-upload/api";
import { ACCESS_TYPE, BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { synthesisData } from "src/view/video/playerDataUtil";
import { saveDraft } from "src/api/draft";
import { EDriveMode } from "src/types/enum";
import { playFinishedVideo, setInstanceMap, setSelectInstance } from "src/store/modules/player";
import DigitalMan from "../../mateiral/digitalMan";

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
  const instanceMap = useAppSelector((state: RootState) => state.player.instanceMap);
  const finishedVideoUrl = useAppSelector((state: RootState) => state.player.finishedVideoUrl);
  const isPause = useAppSelector((state: RootState) => state.player.isPause);
  const currentFrame = useAppSelector((state: RootState) => state.player.currentFrame);
  const totleFrame = useAppSelector((state: RootState) => state.player.totleFrame);
  const selectMaterial = useAppSelector((state: RootState) => state.player.selectMaterial);
  const selectInstance = useAppSelector((state: RootState) => state.player.selectInstance);
  const [videoUrl, setVideoUrl] = useState("");
  const [bgAudioUrl, setBgAudioUrl] = useState("");
  const [digitalAudioUrl, setDigitalAudioUrl] = useState("");
  const digitalMans = useRef<DigitalMan[]>();
  const videoInstance = useRef();
  const draftId = useAppSelector((state: RootState) => state.player.draftId);
  const dispatch = useAppDispatch();
  const currentRateRef = useRef(currentRate);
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
      const sendData = synthesisData(materialMap, instanceMap);
      saveDraft({ ...sendData, videoCover: url, draftId });
    }
  };

  const stage: any = new window.createjs.Stage(canvas.current);
  // stage.enableMouseOver();
  const previewContain = new window.createjs.Container();
  const digitalManContain = useRef(new window.createjs.Container());
  const trackerContainer = useRef(new window.createjs.Container());
  stage.addChild(previewContain);
  stage.addChild(digitalManContain.current);
  stage.addChild(trackerContainer.current);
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
      clearPreviewContainer(previewContain, trackerContainer.current);
      dispatch(setSelectInstance());
      setVideoUrl(finishedVideoUrl);
      getVideoInfo(finishedVideoUrl).then(({ height, width }) => {
        const videoBitMap = new window.createjs.Bitmap(videodiv.current);
        const scale = currentRate.height / height;
        const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
        videoBitMap.x = tempCanvasOffsetLeft;
        videoBitMap.scale = scale;
        digitalManContain.current.addChild(videoBitMap);
        videoInstance.current = videoBitMap;
      });
    } else {
      if (videoInstance.current) {
        setVideoUrl("");
        digitalManContain.current.removeChild(videoInstance.current);
        clearPreviewContainer(previewContain, trackerContainer.current);
        addVoice();
        addPic();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedVideoUrl]);

  // TODO:这里设计还有点问题，只需要在初始化的时候遍历map，生成一个实例的map，后面添加素材创建实例追加进去就好了
  // 删除也只需要删除画布上的实例
  useEffect(() => {
    if (materialMap.size === 0 || finishedVideoUrl) {
      return;
    }
    console.log("materialMap renderMaterials:", materialMap);
    renderMaterials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialMap]);

  useEffect(() => {
    if (currentRateRef.current.value === currentRate.value) {
      return;
    }
    currentRateRef.current = { ...currentRate };
    clearPreviewContainer(previewContain, trackerContainer.current);
    renderMaterials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRate]);
  useEffect(() => {
    if (!selectMaterial || selectMaterial.type !== EMaterialType.DIGITALMAN) {
      dispatch(setSelectInstance());
      dispatch(playFinishedVideo(""));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectMaterial]);

  useEffect(() => {
    if (selectInstance?.type === EMaterialType.DIGITALMAN) {
      trackerContainer.current.visible = true;
      selectInstance.value.renderTrack();
      return;
    }
    trackerContainer.current.visible = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectInstance]);

  const clearPreviewContainer = (container: any, trackerContainer: any) => {
    container.removeAllChildren();
    trackerContainer.removeAllChildren();
    const square = new window.createjs.Shape();
    square.graphics.beginFill("#000").drawRect(0, 0, currentRate.width, currentRate.height);
    container.addChild(square);
  };
  const addVoice = () => {
    addBackgroungdMusicToStage();
    addDigitalManVoiceToStage();
  };
  const addPic = async () => {
    await drawPreviewBg(previewContain);
    await drawDigitalMans();
    drawPreviewText(previewContain);
  };
  const renderMaterials = async () => {
    if (!previewContain) {
      return;
    }
    addVoice();
    if (!checkReDraw(selectMaterial?.type)) {
      return;
    }
    addPic();
  };
  const checkReDraw = (type: EMaterialType | undefined) => {
    if (!type) {
      return true;
    }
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
      return Promise.resolve();
      // bgBitMap.addEventListener('click', ()=>{
      //   dispatch(setSelectInstance())
      // });
      // container.addChildAt(bgBitMap, 0);
    } else if (backgroundMaterial[0].type === EMaterialType.VIDEO) {
      const videoBitMap = new window.createjs.Bitmap(videodiv.current);
      const scale = currentRate.height / height;
      videoBitMap.x = canvasOffset;
      videoBitMap.scale = scale;
      previewContain.addChild(videoBitMap);
    }
  };

  const removeDigitalMans = () => {
    if (!digitalMans || !digitalMans.current) {
      return;
    }
    for (let i = 0; i < digitalMans.current.length; i++) {
      digitalMans.current[i].destroy();
    }
    digitalMans.current = [];
  };

  const drawDigitalMans = async () => {
    removeDigitalMans();
    const digitalManMaterial = materialMap.get(EMaterialType.DIGITALMAN) as IDigitalMan[];
    if (!digitalManMaterial || digitalManMaterial.length <= 0) {
      return;
    }
    const tempDigitalMan = new DigitalMan(
      digitalManMaterial[0],
      dispatch,
      currentRate,
      previewContain,
      trackerContainer.current,
      digitalManRef,
      stage,
    );
    tempDigitalMan.init().then(() => {
      tempDigitalMan.render();
      if (selectMaterial?.type === EMaterialType.DIGITALMAN) {
        dispatch(
          setSelectInstance({
            type: EMaterialType.DIGITALMAN,
            value: tempDigitalMan,
          }),
        );
      }
    });
    digitalMans.current = [tempDigitalMan];
    const tempInstanceMap = new Map<EMaterialType, Array<TMaterialInstance>>(instanceMap);
    tempInstanceMap.set(EMaterialType.DIGITALMAN, digitalMans.current);
    dispatch(setInstanceMap(tempInstanceMap));
    // console.log('222222222tempDigitalMan:', tempDigitalMan)
    // // if (selectMaterial?.type === EMaterialType.DIGITALMAN) {
    // //   dispatch(setSelectInstance({ type: EMaterialType.DIGITALMAN, value: tempDigitalMan }))
    // // }
    // if (digitalMans.current?.length) {
    //   const tempInstanceMap = new Map<EMaterialType, Array<TMaterialInstance>>(instanceMap)
    //   tempInstanceMap.set(EMaterialType.DIGITALMAN, digitalMans.current)
    //   dispatch(setInstanceMap(tempInstanceMap))
    // }
  };

  const addBackgroungdMusicToStage = () => {
    // 目前只添加一段音频
    const audioMaterial = materialMap.get(EMaterialType.BACKGROUNDMUSIC) as IBackgroundMusic[];
    if (!audioMaterial || audioMaterial.length <= 0) {
      return;
    }
    setBgAudioUrl(audioMaterial[0].url);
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
    setDigitalAudioUrl(url);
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
      } else {
        if (bgAudioUrl) {
          backgroundAudio.current.playbackRate = currentSpeed.value;
          backgroundAudio.current.play();
        }
        if (digitalAudioUrl) {
          digitalManAudio.current.playbackRate = currentSpeed.value;
          digitalManAudio.current.play();
        }
      }
    } else {
      if (videoUrl) {
        videodiv.current.pause();
      } else {
        bgAudioUrl && backgroundAudio.current.pause();
        digitalAudioUrl && digitalManAudio.current.pause();
      }
    }
  };

  return (
    <>
      <div className="video-player-frame">
        <img style={videoStyle} ref={backgroundRef} crossOrigin="anonymous" />
        <img style={videoStyle} ref={digitalManRef} crossOrigin="anonymous" />
        <audio src={bgAudioUrl} style={videoStyle} ref={backgroundAudio}></audio>
        <audio src={digitalAudioUrl} style={videoStyle} ref={digitalManAudio}></audio>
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
