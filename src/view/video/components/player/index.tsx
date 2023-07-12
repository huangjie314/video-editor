import "./index.less";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import {
  EMaterialType,
  IBackground,
  IBackgroundMusic,
  IDigitalMan,
  IDigitalManVoice,
  IFinishVideo,
  TMaterialInstance,
} from "src/types/materialType";
import { EDriveMode } from "src/types/enum";
import { recoverEditer, setInstanceMap, setSelectInstance } from "src/store/modules/player";
import DigitalMan from "../../mateiral/digitalMan";
import Background from "../../mateiral/background";
import VideoMaterial from "src/view/video/mateiral/video";
import useWatch from "src/hooks/useWatch";
import { Button } from "antd";
import { deepEqual } from "src/utils/utils";

const videoStyle: React.CSSProperties = {
  visibility: "hidden",
  position: "absolute",
  top: "-1000px",
  right: "-1000px",
};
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
  const dispatch = useAppDispatch();

  const [bgAudioUrl, setBgAudioUrl] = useState("");
  const [digitalAudioUrl, setDigitalAudioUrl] = useState("");
  const [bgLoad, setBgLoad] = useState(false);
  const [digitalManLoad, setDigitalManLoad] = useState(false);

  const [bgData, setBgData] = useState<IBackground[]>();
  const [digitalManData, setDigitalManData] = useState<IDigitalMan[]>();
  const [bgMusicData, setBgMusicData] = useState<IBackgroundMusic[]>();
  const [digitalManVoiceData, setDigitalManVoiceData] = useState<IDigitalManVoice[]>();

  const videoRef = useRef() as any;
  const backgroundRef = useRef() as any;
  const digitalManRef = useRef() as any;
  const backgroundAudio = useRef() as any;
  const digitalManAudio = useRef() as any;
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const digitalManInstances = useRef<DigitalMan[]>();
  const bgInstances = useRef<Background[]>();
  const maskInstance = useRef<any>();
  const videoInstance = useRef<VideoMaterial>();
  const currentRateRef = useRef(currentRate);
  const stage: any = new window.createjs.Stage(canvas.current);
  // stage.enableMouseOver();
  const previewContain = useRef(new window.createjs.Container());
  const digitalManContain = useRef(new window.createjs.Container());
  const videoContain = useRef(new window.createjs.Container());
  const trackerContainer = useRef(new window.createjs.Container());

  stage.addChild(previewContain.current);
  stage.addChild(digitalManContain.current);
  stage.addChild(videoContain.current);
  stage.addChild(trackerContainer.current);
  stage.autoClear = false; //可以防止绘制下来的视频闪烁
  window.createjs.Ticker.setFPS(60);
  window.createjs.Ticker.addEventListener("tick", () => {
    stage.update();
  });
  window.createjs.Sound.registerPlugins([window.createjs.HTMLAudioPlugin]);

  useEffect(() => {
    videoRef.current.playbackRate = currentSpeed.value;
  }, [currentSpeed]);

  useEffect(() => {
    videoPlayPause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPause]);

  useEffect(() => {
    if (!previewContain) {
      return;
    }
    if (finishedVideo.url) {
      clearPreviewContainer();
      drawVideo(finishedVideo);
    } else {
      if (videoInstance.current) {
        videoRef.current.src = "";
        clearPreviewContainer();
        resetAllMaterial();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedVideo]);

  useEffect(() => {
    if (materialMap.size === 0 || finishedVideo.url) {
      return;
    }
    previewContain.current.removeChild(maskInstance.current);
    splitMaterialMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialMap]);

  useWatch(
    bgData,
    (newVal, oldVal) => {
      if (
        newVal &&
        oldVal &&
        newVal.length > 0 &&
        oldVal.length > 0 &&
        newVal[0].url === oldVal[0].url
      ) {
        return;
      }
      drawBg();
    },
    { immediate: true },
  );

  useWatch(
    digitalManData,
    (newVal, oldVal) => {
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
    },
    { immediate: true },
  );
  useWatch(
    bgMusicData,
    (newVal, oldVal) => {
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
    },
    { immediate: true },
  );
  useWatch(
    digitalManVoiceData,
    (newVal, oldVal) => {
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
    },
    { immediate: true },
  );

  useWatch(
    currentRate,
    (newVal, oldVal) => {
      if (newVal && oldVal && newVal.value === oldVal.value) {
        return;
      }
      if (finishedVideo.url) {
        return;
      }
      currentRateRef.current = { ...currentRate };
      clearPreviewContainer();
      resetAllMaterial();
    },
    { immediate: true },
  );

  useEffect(() => {
    if (!selectMaterial || selectMaterial.type !== EMaterialType.DIGITALMAN) {
      dispatch(setSelectInstance());
      dispatch(recoverEditer());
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

  const resetAllMaterial = () => {
    if (finishedVideo.url) {
      return;
    }
    addBackgroungdMusicToStage();
    addDigitalManVoiceToStage();
    drawBg();
    drawDigitalMans();
  };

  const splitMaterialMap = () => {
    const bgs = materialMap.get(EMaterialType.BACKGROUND) || [];
    setBgData(bgs);
    const digitalMans = materialMap.get(EMaterialType.DIGITALMAN) || [];
    setDigitalManData(digitalMans);
    const audios = materialMap.get(EMaterialType.BACKGROUNDMUSIC) || [];
    setBgMusicData(audios);
    const voices = materialMap.get(EMaterialType.DIGITALMANVOICE) || [];
    setDigitalManVoiceData(voices);
  };

  const clearPreviewContainer = () => {
    previewContain.current.removeChild(maskInstance.current);
    removeVideo();
    removeBgs();
    removeDigitalMans();
    const square = new window.createjs.Shape();
    square.graphics.beginFill("#000").drawRect(0, 0, currentRate.width, currentRate.height);
    previewContain.current.addChild(square);
    maskInstance.current = square;
  };

  const removeBgs = () => {
    if (!bgInstances || !bgInstances.current) {
      return;
    }
    for (let i = 0; i < bgInstances.current.length; i++) {
      bgInstances.current[i].destroy();
    }
    bgInstances.current = [];
  };

  const drawBg = useCallback(() => {
    removeBgs();
    if (!bgData || bgData.length <= 0) {
      return;
    }
    setBgLoad(false);
    const tempBg = new Background(
      bgData[0],
      dispatch,
      currentRate,
      previewContain.current,
      backgroundRef,
      videoRef,
    );
    tempBg.init().then(() => {
      tempBg.render();
      setBgLoad(true);
    });
    bgInstances.current = [tempBg];
    setInstanceMapData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bgData, currentRate]);

  const removeDigitalMans = () => {
    if (!digitalManInstances || !digitalManInstances.current) {
      return;
    }
    for (let i = 0; i < digitalManInstances.current.length; i++) {
      digitalManInstances.current[i].destroy();
    }
    digitalManInstances.current = [];
  };

  const drawDigitalMans = useCallback(() => {
    removeDigitalMans();
    if (!digitalManData || digitalManData.length <= 0) {
      return;
    }
    setDigitalManLoad(false);
    const tempDigitalMan = new DigitalMan(
      digitalManData[0],
      dispatch,
      currentRate,
      digitalManContain.current,
      trackerContainer.current,
      digitalManRef,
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digitalManData, currentRate, selectMaterial]);

  const setInstanceMapData = () => {
    const tempInstanceMap = new Map<EMaterialType, Array<TMaterialInstance>>();
    digitalManInstances.current &&
      tempInstanceMap.set(EMaterialType.DIGITALMAN, digitalManInstances.current);
    bgInstances.current && tempInstanceMap.set(EMaterialType.BACKGROUND, bgInstances.current);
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
    const video = new VideoMaterial(finishVideo, videoContain.current, videoRef);
    video.init().then(() => {
      video.render();
      setBgLoad(true);
    });
    videoInstance.current = video;
  };

  const addBackgroungdMusicToStage = useCallback(() => {
    if (!bgMusicData || bgMusicData.length <= 0) {
      return;
    }
    setBgAudioUrl(bgMusicData[0].url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bgMusicData]);

  const addDigitalManVoiceToStage = useCallback(() => {
    if (!digitalManVoiceData || digitalManVoiceData.length <= 0) {
      return;
    }
    const { drivingMode, textAudioUrl, drivingInput } = digitalManVoiceData[0];
    const url = drivingMode === EDriveMode.TEXT ? textAudioUrl : drivingInput;
    if (!url) {
      return;
    }
    setDigitalAudioUrl(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digitalManVoiceData]);

  const videoPlayPause = () => {
    if (!isPause) {
      let tempCurrentFrame;
      if (totleFrame <= currentFrame) {
        tempCurrentFrame = 0;
      } else {
        tempCurrentFrame = currentFrame;
      }
      if (videoRef.current.src) {
        videoRef.current.currentTime = tempCurrentFrame / 30;
        videoRef.current.muted = false;
        videoRef.current.play(); // 播放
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
      if (videoRef.current.src) {
        videoRef.current.muted = true;
        videoRef.current.pause();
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
          <Button className="video-player-loading" loading={!bgLoad || !digitalManLoad}></Button>
        )}
      </div>
    </>
  );
}
