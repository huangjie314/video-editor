import "./index.less";
import React, { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import {
  EMaterialType,
  IBackground,
  // IBackgroundMusic,
  IText,
  IPicture,
  IDigitalMan,
  // IDigitalManVoice,
  IFinishVideo,
  TMaterialInstance,
} from "src/types/materialType";
import { EDriveMode } from "src/types/enum";
import { recoverEditer, setInstanceMap, setSelectInstance } from "src/store/modules/player";
import DigitalMan from "src/view/video/mateiral/digitalMan";
import Background from "src/view/video/mateiral/background";
import VideoMaterial from "src/view/video/mateiral/video";
import TextMaterial from "src/view/video/mateiral/text";
import Picture from "src/view/video/mateiral/picture";
import useWatch from "src/hooks/useWatch";
import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import { deepEqual } from "src/utils/utils";
import AnimationManager from "../../animation/animationManage";
import { useHotkeys } from "react-hotkeys-hook";
import PubSub from "pubsub-js";
import { FONTEFFECT_EDIT, STICKER_EDIT } from "src/view/editor/siderbar/config";
import { useMount } from "ahooks";
import { requestFontPackage } from "utils/loadFont";

const videoStyle: React.CSSProperties = {
  visibility: "hidden",
  position: "absolute",
  top: "-1000px",
  right: "-1000px",
};

let stage: any = null;

const STAGE_FILL_COLOR = "#000000";

const stageBgShape = new createjs.Shape(new createjs.Graphics().beginFill(STAGE_FILL_COLOR));
stageBgShape.name = "stageBgShape";

createjs.Ticker.timingMode = createjs.Ticker.RAF;
createjs.Ticker.framerate = 60;

// 给container命名，便于debugger
function createContainer(name?: string) {
  const container = new createjs.Container();
  if (name) {
    container.name = name;
    container.type = name;
  }
  return container;
}

const isSameVariable = (var1: any, var2: any, prop = "id") => {
  if (var1 instanceof Object && var2 instanceof Object) {
    return var1 === var2 || var1[prop] === var2[prop];
  }
  return var1 === var2;
};

type TMaterialMap = Map<EMaterialType, Record<string, any>[]>;

export default function Player() {
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeed = useAppSelector((state: RootState) => state.player.speed);
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const finishedVideo = useAppSelector((state: RootState) => state.player.finishedVideo);
  const isPause = useAppSelector((state: RootState) => state.player.isPause);
  const currentFrame = useAppSelector((state: RootState) => state.player.currentFrame);
  const totleFrame = useAppSelector((state: RootState) => state.player.totleFrame);
  const selectMaterial = useAppSelector((state: RootState) => state.player.selectMaterial);
  const selectInstance = useAppSelector((state: RootState) => state.player.selectInstance);
  const instanceMap = useAppSelector((state: RootState) => state.player.instanceMap);
  const draftInfo = useAppSelector((state: RootState) => state.player.draftInfo);
  const templateInfo = useAppSelector((state: RootState) => state.player.templateInfo);
  const dispatch = useAppDispatch();

  const [bgAudioUrl, setBgAudioUrl] = useState("");
  const [digitalAudioUrl, setDigitalAudioUrl] = useState("");
  const [bgLoad, setBgLoad] = useState(true);
  const [digitalManLoad, setDigitalManLoad] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const backgroundAudio = useRef<HTMLAudioElement>(null);
  const digitalManAudio = useRef<HTMLAudioElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const digitalManInstances = useRef<DigitalMan[]>();
  const textInstances = useRef<TextMaterial[]>([]);
  const pictureInstances = useRef<Picture[]>();
  const bgInstances = useRef<Background[]>();
  const videoInstance = useRef<VideoMaterial>();
  const previewContain = useRef(createContainer("bgContainer"));
  const digitalManContain = useRef(createContainer("digitalmanContainer"));
  const textContain = useRef(createContainer("widgetContainer"));
  const videoContain = useRef(createContainer("videoContainer"));
  const trackerContainer = useRef(createContainer("trackerContainer"));

  // 记录当前stage的状态，用于区分是否处于清空操作
  const stageState = useRef<"clear" | "default">("default");

  useMount(() => {
    stage = new createjs.Stage(canvas.current);
    stage.addChild(previewContain.current);
    stage.addChild(digitalManContain.current);
    stage.addChild(textContain.current);
    stage.addChild(videoContain.current);
    stage.addChild(trackerContainer.current);
    stage.autoClear = false; //可以防止绘制下来的视频闪烁
    stage.enableMouseOver(10);
    stage.addEventListener("click", () => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      window.focus();
    });
    createjs.Ticker.addEventListener("tick", stage);
    createjs.Sound.registerPlugins([createjs.HTMLAudioPlugin]);
    // 用于调试
    window.stage = stage;
    requestFontPackage();
  });

  useEffect(() => {
    // 绘制stage背景色
    stageBgShape.graphics.rect(0, 0, currentRate.width, currentRate.height);
    stage.addChildAt(stageBgShape, 0);
  }, [currentRate.width, currentRate.height]);

  const animationManager = AnimationManager.getInstance();

  useHotkeys("delete", () => deleteInstance());

  useEffect(() => {
    if (!selectMaterial || selectMaterial.type !== EMaterialType.DIGITALMAN) {
      dispatch(setSelectInstance());
      dispatch(recoverEditer());
    }
  }, [selectMaterial, dispatch]);

  useWatch(selectInstance, (newVal, oldVal) => {
    if (newVal && newVal.value === oldVal?.value) {
      return;
    }
    if (oldVal?.value) {
      oldVal.value.hideTrack();
      PubSub.publish("hidePropertyPanel");
    }
    const value = newVal?.value;
    if (value?.getIsControl()) {
      value.renderTrack();
      if (value instanceof TextMaterial) {
        PubSub.publish("showPropertyPanel", {
          key: FONTEFFECT_EDIT,
        });
      } else if (value instanceof Picture) {
        PubSub.publish("showPropertyPanel", {
          key: STICKER_EDIT,
        });
      } else {
        PubSub.publish("hidePropertyPanel");
      }
      return;
    }
  });

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = currentSpeed.value;
    }
  }, [currentSpeed]);

  const handleVideoPlayOrPause = (isPause: boolean) => {
    if (!isPause) {
      let tempCurrentFrame;
      if (totleFrame <= currentFrame) {
        tempCurrentFrame = 0;
      } else {
        tempCurrentFrame = currentFrame;
      }
      if (videoRef.current?.src) {
        videoRef.current.currentTime = tempCurrentFrame / 30;
        videoRef.current.muted = false;
        videoRef.current.play(); // 播放
      } else {
        if (bgAudioUrl) {
          backgroundAudio.current!.playbackRate = currentSpeed.value;
          backgroundAudio.current!.play();
        }
        if (digitalAudioUrl) {
          digitalManAudio.current!.playbackRate = currentSpeed.value;
          digitalManAudio.current!.play();
        }
      }
    } else {
      if (videoRef.current?.src) {
        videoRef.current.muted = true;
        videoRef.current.pause();
      } else {
        backgroundAudio.current?.pause();
        digitalManAudio.current?.pause();
      }
    }
  };

  useWatch(isPause, newVal => {
    console.log("触发暂停播放");
    handleVideoPlayOrPause(newVal);
    animationManager.playAndPause(newVal);
    if (!newVal) {
      animationManager.removeAllAnimation();
      instanceMap && animationManager.initAnimationList(instanceMap);
    }
  });

  useEffect(() => {
    animationManager.update(currentFrame);
  }, [currentFrame, animationManager]);

  useWatch(finishedVideo.url, (newVal, oldVal) => {
    console.log("播放完整视频", newVal, oldVal);
    if (oldVal && !newVal) {
      // 表示从作品播放后，再点了素材, 需要清空画布重新绘制
      clearStage();
      renderDisplayObjects();
    }
    if (newVal) {
      clearStage();
      drawVideo(finishedVideo);
    }
  });

  useEffect(() => {
    // 清空操作
    console.log("清空画布操作");
    stageState.current = "clear";
    clearStage();
    renderDisplayObjects();
    // 草稿info 模板info
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftInfo, templateInfo]);

  useWatch(currentRate, () => {
    console.log("分辨率触发清空画布操作");
    if (finishedVideo.url) {
      return;
    }
    stageState.current = "clear";
    clearStage();
    renderDisplayObjects();
  });

  /**
   * 监听materialMap, 对比前后两份快照数据
   * 暂时这样处理, 增量渲染displayObject流程存在优化点
   */
  useWatch(materialMap, (newVal, oldVal) => {
    console.log("增量操作, 监听materialMap, 对比前后两份数据", stageState.current);

    if (stageState.current === "clear") {
      // 如果stage已经是清空的状态，跳过这里
      stageState.current = "default";
      return;
    }

    handleDigitalMan(newVal, oldVal);
    handleDigitalManVoice(newVal, oldVal);
    handleBgMusic(newVal, oldVal);
    handleBg(newVal, oldVal);
    handleFontEffect(newVal, oldVal);
    handleSticker(newVal, oldVal);
  });

  const handleBg = (newMap: TMaterialMap, oldMap: TMaterialMap) => {
    const newVal = newMap.get(EMaterialType.BACKGROUND);
    const oldVal = oldMap.get(EMaterialType.BACKGROUND);
    if (newVal && oldVal && newVal[0].id === oldVal[0].id) {
      // 如果前后两次背景id一样，不需要再次draw
      return;
    }
    drawBg();
  };

  const handleFontEffect = (newMap: TMaterialMap, oldMap: TMaterialMap) => {
    const newVal = newMap.get(EMaterialType.TEXT);
    const oldVal = oldMap.get(EMaterialType.TEXT);
    let textList: any[] = [];
    if (newVal) {
      textList = newVal.filter(item => {
        return (oldVal || []).findIndex(oldItem => isSameVariable(item, oldItem, "uuid")) === -1;
      });
    }
    drawTexts(textList);
  };

  const handleSticker = (newMap: TMaterialMap, oldMap: TMaterialMap) => {
    const newVal = newMap.get(EMaterialType.PICTURE);
    const oldVal = oldMap.get(EMaterialType.PICTURE);
    let picList: any[] = [];
    if (newVal) {
      picList = newVal.filter(item => {
        return (oldVal || []).findIndex(oldItem => isSameVariable(item, oldItem, "uuid")) === -1;
      });
    }
    drawPictures(picList);
  };

  const handleDigitalMan = (newMap: TMaterialMap, oldMap: TMaterialMap) => {
    const newVal = newMap.get(EMaterialType.DIGITALMAN);
    const oldVal = oldMap.get(EMaterialType.DIGITALMAN);
    if (
      newVal &&
      oldVal &&
      newVal.length > 0 &&
      oldVal.length > 0 &&
      deepEqual(newVal[0], oldVal[0])
    ) {
      return;
    }
    drawDigitalMans();
  };

  const handleBgMusic = (newMap: TMaterialMap, oldMap: TMaterialMap) => {
    const newVal = newMap.get(EMaterialType.BACKGROUNDMUSIC);
    const oldVal = oldMap.get(EMaterialType.BACKGROUNDMUSIC);
    if (
      newVal &&
      oldVal &&
      newVal.length > 0 &&
      oldVal.length > 0 &&
      newVal[0].url === oldVal[0].url
    ) {
      return;
    }
    addBackgroungdMusicToStage();
  };

  const handleDigitalManVoice = (newMap: TMaterialMap, oldMap: TMaterialMap) => {
    const newVal = newMap.get(EMaterialType.DIGITALMANVOICE);
    const oldVal = oldMap.get(EMaterialType.DIGITALMANVOICE);
    if (
      newVal &&
      oldVal &&
      newVal.length > 0 &&
      oldVal.length > 0 &&
      newVal[0].textAudioUrl === oldVal[0].textAudioUrl &&
      newVal[0].drivingInput === oldVal[0].drivingInput
    ) {
      return;
    }
    addDigitalManVoiceToStage();
  };

  const deleteInstance = () => {
    console.log("删除操作");
    const { type, value } = selectInstance || {};
    if (type !== EMaterialType.PICTURE && type !== EMaterialType.TEXT) {
      return;
    }
    value?.destroy();
    if (type === EMaterialType.PICTURE && pictureInstances.current) {
      const picInstanceTemp = [...pictureInstances.current];
      const index = picInstanceTemp?.findIndex(item => item.uuid === value?.uuid);
      if (index === -1) {
        return;
      }
      picInstanceTemp.splice(index, 1);
      pictureInstances.current = [...picInstanceTemp];
    } else if (type === EMaterialType.TEXT && textInstances.current) {
      const textInstanceTemp = [...textInstances.current];
      const index = textInstanceTemp.findIndex(item => item.uuid === value?.uuid);
      if (index === -1) {
        return;
      }
      textInstanceTemp.splice(index, 1);
      textInstances.current = [...textInstanceTemp];
    }
    setInstanceMapData();
    dispatch(setSelectInstance());
  };

  const clearStage = () => {
    stageState.current = "clear";
    // 清掉数字人
    removeDigitalMans();
    // 清掉贴纸
    removeStickers();
    // 清掉花字
    removeFontEffects();
    // 清掉背景图
    removeBgs();
    // 清掉视频
    videoInstance.current?.destroy();
    videoInstance.current = undefined;
  };

  const renderDisplayObjects = () => {
    const bgs: IBackground[] = materialMap.get(EMaterialType.BACKGROUND) || [];
    const digitalMans: IDigitalMan[] = materialMap.get(EMaterialType.DIGITALMAN) || [];
    const texts: IText[] = materialMap.get(EMaterialType.TEXT) || [];
    const pictures: IPicture[] = materialMap.get(EMaterialType.PICTURE) || [];
    // @背景图
    bgInstances.current = bgs.map(item => {
      setBgLoad(false);
      const tempBg = new Background(item, dispatch, currentRate, previewContain.current, videoRef);
      tempBg.init().then(() => {
        tempBg.render();
        setBgLoad(true);
      });
      return tempBg;
    });
    // @数字人
    digitalManInstances.current = digitalMans.map(item => {
      setDigitalManLoad(false);
      const tempDigitalMan = new DigitalMan(
        item,
        dispatch,
        currentRate,
        digitalManContain.current,
        digitalManContain.current,
        stage,
      );
      tempDigitalMan.init().then(() => {
        tempDigitalMan.render();
        setDigitalManLoad(true);
      });
      return tempDigitalMan;
    });
    // @花字
    textInstances.current = texts.map(item => {
      const textMaterial = new TextMaterial(
        item,
        dispatch,
        currentRate,
        textContain.current,
        textContain.current,
        stage,
      );
      textMaterial.init();
      textMaterial.render();
      return textMaterial;
    });
    // @贴纸
    pictureInstances.current = pictures.map(item => {
      const pictureMaterial = new Picture(
        item,
        dispatch,
        currentRate,
        textContain.current,
        textContain.current,
        stage,
      );
      pictureMaterial.init().then(() => {
        pictureMaterial.render();
      });
      return pictureMaterial;
    });
    // @配乐
    addBackgroungdMusicToStage();
    // @视频
    addDigitalManVoiceToStage();
    setInstanceMapData();
  };

  const removeBgs = () => {
    bgInstances.current?.forEach(item => {
      item.destroy();
    });
    bgInstances.current = [];
  };

  const removeDigitalMans = () => {
    digitalManInstances.current?.forEach(item => {
      item.destroy();
    });
    digitalManInstances.current = [];
  };

  const removeFontEffects = () => {
    textInstances.current?.forEach(item => {
      item.destroy();
    });
    textInstances.current = [];
  };

  const removeStickers = () => {
    pictureInstances.current?.forEach(item => {
      item.destroy();
    });
    pictureInstances.current = [];
  };

  const drawTexts = (textList?: IText[]) => {
    if (!textList || textList.length <= 0) {
      return;
    }
    textList.forEach(item => {
      const textMaterial = new TextMaterial(
        item,
        dispatch,
        currentRate,
        textContain.current,
        textContain.current,
        stage,
      );
      if (!textInstances.current) {
        textInstances.current = [textMaterial];
      } else {
        textInstances.current = [...textInstances.current, textMaterial];
      }
      if (
        selectMaterial?.type === EMaterialType.TEXT &&
        (selectMaterial?.value as IText).uuid === item.uuid
      ) {
        dispatch(
          setSelectInstance({
            type: EMaterialType.TEXT,
            value: textMaterial,
          }),
        );
      }
      textMaterial.init();
      textMaterial.render();
    });
    setInstanceMapData();
  };

  const drawPictures = (pictures?: IPicture[]) => {
    if (!pictures || pictures.length <= 0) {
      return;
    }
    pictures.forEach(item => {
      const pictureMaterial = new Picture(
        item,
        dispatch,
        currentRate,
        textContain.current,
        textContain.current,
        stage,
      );
      if (!pictureInstances.current) {
        pictureInstances.current = [pictureMaterial];
      } else {
        pictureInstances.current = [...pictureInstances.current, pictureMaterial];
      }
      pictureMaterial.init().then(() => {
        pictureMaterial.render();
        if (
          selectMaterial?.type === EMaterialType.PICTURE &&
          (selectMaterial?.value as IPicture).uuid === item.uuid
        ) {
          dispatch(
            setSelectInstance({
              type: EMaterialType.PICTURE,
              value: pictureMaterial,
            }),
          );
        }
      });
    });
    setInstanceMapData();
  };

  const drawBg = () => {
    removeBgs();
    const bgData = materialMap.get(EMaterialType.BACKGROUND) || [];
    if (bgData.length === 0) {
      return;
    }
    setBgLoad(false);
    const tempBg = new Background(
      bgData[0],
      dispatch,
      currentRate,
      previewContain.current,
      videoRef,
    );
    tempBg.init().then(() => {
      tempBg.render();
      setBgLoad(true);
    });
    bgInstances.current = [tempBg];
    setInstanceMapData();
  };

  const drawDigitalMans = () => {
    removeDigitalMans();
    const digitalManData = materialMap.get(EMaterialType.DIGITALMAN) || [];
    if (digitalManData.length === 0) {
      return;
    }
    setDigitalManLoad(false);
    const tempDigitalMan = new DigitalMan(
      digitalManData[0],
      dispatch,
      currentRate,
      digitalManContain.current,
      digitalManContain.current,
      stage,
    );
    tempDigitalMan.init().then(() => {
      tempDigitalMan.render();
      setDigitalManLoad(true);
      if (selectMaterial?.type === EMaterialType.DIGITALMAN) {
        dispatch(
          setSelectInstance({
            type: EMaterialType.DIGITALMAN,
            value: tempDigitalMan,
          }),
        );
      }
    });
    digitalManInstances.current = [tempDigitalMan];
    setInstanceMapData();
  };

  const setInstanceMapData = () => {
    const tempInstanceMap = new Map<EMaterialType, Array<TMaterialInstance>>();
    digitalManInstances.current &&
      tempInstanceMap.set(EMaterialType.DIGITALMAN, digitalManInstances.current);
    bgInstances.current && tempInstanceMap.set(EMaterialType.BACKGROUND, bgInstances.current);
    pictureInstances.current &&
      tempInstanceMap.set(EMaterialType.PICTURE, pictureInstances.current);
    textInstances.current && tempInstanceMap.set(EMaterialType.TEXT, textInstances.current);
    dispatch(setInstanceMap(tempInstanceMap));
  };

  const removeVideo = () => {
    if (videoInstance.current) {
      videoInstance.current.destroy();
      videoInstance.current = undefined;
    }
  };

  const drawVideo = (finishVideo: IFinishVideo) => {
    removeVideo();
    setBgLoad(false);
    const video = new VideoMaterial(finishVideo, videoContain.current, videoRef.current!);
    video.init().then(() => {
      video.render();
      setBgLoad(true);
    });
    videoInstance.current = video;
  };

  const addBackgroungdMusicToStage = () => {
    const bgMusicData = materialMap.get(EMaterialType.BACKGROUNDMUSIC) || [];
    if (bgMusicData.length === 0) {
      return;
    }
    setBgAudioUrl(bgMusicData[0].url);
  };

  const addDigitalManVoiceToStage = () => {
    const digitalManVoiceData = materialMap.get(EMaterialType.DIGITALMANVOICE) || [];
    if (digitalManVoiceData.length === 0) {
      return;
    }
    const { drivingMode, textAudioUrl, drivingInput } = digitalManVoiceData[0];
    const url = drivingMode === EDriveMode.TEXT ? textAudioUrl : drivingInput;
    if (!url) {
      return;
    }
    setDigitalAudioUrl(url);
  };

  return (
    <>
      <div className="video-player-frame">
        <audio src={bgAudioUrl} style={videoStyle} ref={backgroundAudio}></audio>
        <audio src={digitalAudioUrl} style={videoStyle} ref={digitalManAudio}></audio>
        <video
          style={videoStyle}
          width="250"
          ref={videoRef}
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
        {(!bgLoad || !digitalManLoad) && (
          <Spin indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} />
        )}
      </div>
    </>
  );
}
