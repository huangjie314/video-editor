import "./index.less";
import { useEffect, useRef, useState } from "react";
import { Select, Slider } from "antd";
import {
  setSpeed,
  setRate,
  setIsPause,
  // setMaterialMap,
  // setBackgoundMaterial,
  // setFinishedVideoUrl,
  // setDigitalMan,
  // setBackgoundMusic,
  setTotleFrame,
  setCurrentFrame,
  setIsEdit,
} from "src/store/modules/player";
import {
  defaultRateType,
  defaultSpeedType,
  defaultTotalFrame,
  RATETYPE,
  SPEEDTYPE,
} from "src/config/playerInfo";
import { RootState } from "src/store";
import { useAppSelector, useAppDispatch } from "src/hooks/hooks";
import { IRateType, ISpeedType } from "src/types/playerInfo";
import { frameToTime, getAudioDuration, getVideoInfo } from "src/utils/utils";
import {
  EMaterialType,
  IAudio,
  IDigitalMan,
  IDigitalManVoice,
  TMateirals,
} from "src/types/materialType";
import { useEditState } from "src/hooks/useEditState";
import { useDigitalMan } from "src/hooks/useMaterialMap";
import { EDriveMode } from "src/types/enum";

export default function Video() {
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeed = useAppSelector((state: RootState) => state.player.speed);
  const isPause = useAppSelector((state: RootState) => state.player.isPause);
  const currentFrame = useAppSelector((state: RootState) => state.player.currentFrame);
  const totleFrame = useAppSelector((state: RootState) => state.player.totleFrame);
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const finishedVideoUrl = useAppSelector((state: RootState) => state.player.finishedVideoUrl);
  const isEdit = useAppSelector((state: RootState) => state.player.isEdit);

  const dispatch = useAppDispatch();
  const [sliderValue, setSliderValue] = useState<number>(0);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>("00:00:00");
  const [endTimeStr, setEndTimeStr] = useState<string>(frameToTime(totleFrame));
  const currentTimeTemp = useRef(currentFrame);
  const [timer, setTimer] = useState<any>();
  const [disableRateAndSpeed, setdisableRateAndSpeed] = useState<boolean>(false);
  const [, setDm] = useDigitalMan();
  const [editState] = useEditState();
  useEffect(() => {
    console.log("11111:", editState);
  }, [editState]);
  useEffect(() => {
    setEndTimeStr(frameToTime(totleFrame));
    dispatch(setIsPause(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totleFrame]);

  useEffect(() => {
    // 帧换成时间
    setCurrentTimeStr(frameToTime(currentFrame));
    // 帧换成值
    setSliderValue(frameToSliderValue(currentFrame));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFrame]);

  useEffect(() => {
    dispatch(setIsPause(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSpeed]);

  useEffect(() => {
    playAndPause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPause]);

  useEffect(() => {
    const digitalManVoice = materialMap.get(EMaterialType.DIGITALMANVOICE) as IAudio[];
    if (digitalManVoice && digitalManVoice.length > 0) {
      getAudioDuration(digitalManVoice[0].url).then(({ duration }) => {
        const tempFrame = duration * 30;
        dispatch(setCurrentFrame(0));
        dispatch(setTotleFrame(tempFrame));
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialMap]);

  useEffect(() => {
    if (finishedVideoUrl) {
      dispatch(setRate(defaultRateType));
      dispatch(setSpeed(defaultSpeedType));
      setdisableRateAndSpeed(true);
      getVideoInfo(finishedVideoUrl).then(({ duration }) => {
        const tempFrame = Math.floor(duration * 30);
        dispatch(setCurrentFrame(0));
        dispatch(setTotleFrame(tempFrame));
      });
    } else {
      dispatch(setCurrentFrame(0));
      dispatch(setTotleFrame(defaultTotalFrame));
      setdisableRateAndSpeed(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedVideoUrl]);

  const playAndPause = () => {
    if (!isPause && !timer) {
      if (currentTimeTemp.current >= totleFrame || currentFrame >= totleFrame) {
        dispatch(setCurrentFrame(0));
        currentTimeTemp.current = 0;
      } else {
        currentTimeTemp.current = currentFrame;
      }
      const tempTimer = setInterval(() => {
        // 帧数+1
        // TODO: 待优化可以节流
        currentTimeTemp.current += 1 * currentSpeed.value;
        if (currentTimeTemp.current <= totleFrame) {
          dispatch(setCurrentFrame(currentTimeTemp.current));
        } else {
          console.log("currentTimeTemp.current：", currentTimeTemp);
          clearInterval(timer);
          setTimer(null);
          dispatch(setCurrentFrame(totleFrame));
          dispatch(setIsPause(true));
        }
      }, 33.33);
      setTimer(tempTimer);
    } else if (timer) {
      clearInterval(timer);
      setTimer(null);
    }
  };
  const handleRateChange = (rate: number) => {
    const rateType = RATETYPE.find((item: IRateType) => {
      return item.value === rate;
    });
    rateType && dispatch(setRate(rateType));
  };
  const handleSpeedChange = (rate: number) => {
    const speedType = SPEEDTYPE.find((item: ISpeedType) => {
      return item.value === rate;
    });
    speedType && dispatch(setSpeed(speedType));
  };
  const handleSliderChange = (value: number) => {
    // 值换成帧
    const tempFrame = sliderValueToFrame(value);
    currentFrameChange(tempFrame);
  };
  const handlePlayerBegin = () => {
    currentFrameChange(0);
  };
  const handlePlayerPrev = () => {
    currentFrameChange(currentFrame - 30);
  };
  const handlePlayerPlay = () => {
    dispatch(setIsPause(!isPause));
  };
  const handlePlayerNext = () => {
    currentFrameChange(currentFrame + 30);
  };
  const handlePlayerEnd = () => {
    currentFrameChange(totleFrame);
  };
  const currentFrameChange = (tempFrame: number) => {
    currentTimeTemp.current = tempFrame;
    if (tempFrame > totleFrame) {
      tempFrame = totleFrame;
    } else if (tempFrame < 0) {
      tempFrame = 0;
    }
    dispatch(setCurrentFrame(tempFrame));
    dispatch(setIsPause(true));
  };
  const handleTestAddPic = () => {
    // const picH: IBackground = {
    //   type: EMaterialType.PICTURE,
    //   url: "https://zenvideo.gtimg.com/xy/zen_video/bgimg/url/gAob4GJE.png/720p_webp",
    // };
    // const picW: IBackground = {
    //   type: EMaterialType.PICTURE,
    //   url: "https://zenvideo.gtimg.com/xy/zen_video/bgimg/url/U1mtsE2j.jpg/720p_webp",
    // };

    // const bcakground: IBackground = {
    //   type: EMaterialType.PICTURE,
    //   url: "https://zenvideo.gtimg.com/xy/zen_video/bgimg/url/U1mtsE2j.jpg/720p_webp",
    // };
    const digitalMan: IDigitalMan = {
      apparelId: "red_suit", // 服装id red_suit
      colorId: "#c03d35", // 颜色id #c03d35
      // digitalHumanId: string; // 形象人id yidan
      // positionHorizontal?: number; // 形象人水平位置 固定值 -0.25 0 0.25
      // positionVertical?: number; // 形象人垂直位置 固定值 0 0.1 0.2
      postureId: "stand", //  姿态id stand
      id: 10,
      url: "https://pic.to8to.com/tc/digitalhuman/e5246b19c99246e796f4553f4a731a26.jpeg?tamp=168698620",
    };
    // const backgroundMusic: IBackgroundMusic = {
    //   url: 'https://isure6.stream.qqmusic.qq.com/C200002NGrGT19gWtu.m4a?guid=2000000025&vkey=F2DE8326192D744C14EF7A2B5E315C13A9A45B295348EF1F6BBD09C3E02B7FE12AE4358EE968844BD3AE3F36DB6075E47CAB88E41AD3ECD6&uin=0&fromtag=20025',
    // };
    const digitalManVoice: IDigitalManVoice = {
      drivingMode: EDriveMode.AUDIO, // 驱动模式
      drivingInput:
        "https://819bb5abfa632a6e17b1b6d12de52eb6.dlied1.cdntips.net/tvcqqmusicectype.gtimg.cn/music/56417e8b9f83a5d993642a918145ba03/56417e8b9f83a5d993642a918145ba03.m4a?mkey=648a823d3d909b6e&f=8917&sign=q-sign-algorithm%3Dsha1%26q-ak%3DPnRHmOkbUzkfQgOR3YC0ACL4%26q-sign-time%3D1686807738%3B1686822138%26q-key-time%3D1686807738%3B1686822138%26q-header-list%3Dhost%26q-url-param-list%3D%26q-signature%3D8afc8fcbfbec7916d5bf9a69103dd1e9fb50ad8d&cip=61.144.189.155&proto=https",
    };
    // dispatch(setBackgoundMaterial(bcakground));
    // const videoUrl =
    //   "https://outin-ca2aab8bad2511e9b12400163e1c9256.oss-cn-shanghai.aliyuncs.com/customerTrans/7d05b5a381ec6c706e352e241f652337/b7b890f-1878d131ef9-0000-0000-013-7f844.mp4";
    const tempMaterialMap: Map<EMaterialType, TMateirals[]> = new Map(materialMap);
    // tempMaterialMap.set(EMaterialType.DIGITALMAN, [picH]);
    tempMaterialMap.set(EMaterialType.DIGITALMANVOICE, [digitalManVoice]);
    // tempMaterialMap.set(EMaterialType.AUDIO, [backgroundMusic]);

    dispatch(setIsEdit(!isEdit));

    // dispatch(setFinishedVideoUrl(videoUrl));
    // dispatch(setMaterialMap(tempMaterialMap));
    (setDm as (dm: IDigitalMan) => Promise<void>)(digitalMan);
    // setDigitalManPositionInfo(digitalMan, currentRate, (value: IDigitalMan) => {
    //   console.log("value:", value);
    //   dispatch(setDigitalMan(value));
    // });
  };
  const sliderValueToFrame = (value: number) => Math.floor((value / 100) * totleFrame);
  const frameToSliderValue = (value: number) => Math.ceil((value / totleFrame) * 100);

  return (
    <>
      <div className="video-player-controller">
        <div className="video-controller-timer">
          <div className="video-timer-left">{currentTimeStr}</div>
          <div className="video-timer-right">{endTimeStr}</div>
        </div>
        <Slider
          onChange={handleSliderChange}
          defaultValue={0}
          value={sliderValue}
          tooltip={{ open: false }}
        />
        <div className="video-controller-frame">
          <div className="video-controller-rate">
            <Select
              className="video-player-select"
              style={{ width: 80 }}
              value={currentRate.value}
              onChange={handleRateChange}
              options={RATETYPE}
              disabled={disableRateAndSpeed}
            />
            <Select
              className="video-player-select"
              value={currentSpeed.value}
              style={{ width: 80 }}
              onChange={handleSpeedChange}
              options={SPEEDTYPE}
              disabled={disableRateAndSpeed}
            />
          </div>
          <div className="video-controller-center">
            <i className="video-player-begin" onClick={handlePlayerBegin}></i>
            <i className="video-player-prev" onClick={handlePlayerPrev}></i>
            {isPause ? (
              <i className="video-player-play" onClick={handlePlayerPlay}></i>
            ) : (
              <i className="video-player-pause" onClick={handlePlayerPlay}></i>
            )}
            <i className="video-player-next" onClick={handlePlayerNext}></i>
            <i className="video-player-end" onClick={handlePlayerEnd}></i>
          </div>
          <div className="video-controller-end">
            <i className="video-controller-fullscreen" onClick={handleTestAddPic}></i>
          </div>
        </div>
      </div>
    </>
  );
}
