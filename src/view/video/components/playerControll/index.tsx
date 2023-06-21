import "./index.less";
import { useEffect, useRef, useState } from "react";
import { Select, Slider } from "antd";
import {
  setSpeed,
  setRate,
  setIsPause,
  setTotleFrame,
  setCurrentFrame,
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
import { frameToTime, getAudioDuration, getVideoInfo, throttle } from "src/utils/utils";
import { EMaterialType, IDigitalManVoice } from "src/types/materialType";
import { EDriveMode } from "src/types/enum";

export default function Video() {
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeed = useAppSelector((state: RootState) => state.player.speed);
  const isPause = useAppSelector((state: RootState) => state.player.isPause);
  const currentFrame = useAppSelector((state: RootState) => state.player.currentFrame);
  const totleFrame = useAppSelector((state: RootState) => state.player.totleFrame);
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const finishedVideoUrl = useAppSelector((state: RootState) => state.player.finishedVideoUrl);

  const dispatch = useAppDispatch();
  const [sliderValue, setSliderValue] = useState<number>(0);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>("00:00:00");
  const [endTimeStr, setEndTimeStr] = useState<string>(frameToTime(totleFrame));
  const currentTimeTemp = useRef(currentFrame);
  const [timer, setTimer] = useState<any>();
  const [disableRateAndSpeed, setdisableRateAndSpeed] = useState<boolean>(false);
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
    console.log("currentFrame change");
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
    const digitalManVoice = materialMap.get(EMaterialType.DIGITALMANVOICE) as IDigitalManVoice[];
    if (digitalManVoice && digitalManVoice.length > 0) {
      const { drivingMode, textAudioUrl, drivingInput } = digitalManVoice[0];
      const url = drivingMode === EDriveMode.TEXT ? textAudioUrl : drivingInput;
      if (!url) {
        return;
      }
      getAudioDuration(url).then(({ duration }) => {
        const tempFrame = duration * 30;
        dispatch(setCurrentFrame(0));
        dispatch(setTotleFrame(tempFrame));
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialMap]);

  useEffect(() => {
    if (finishedVideoUrl) {
      console.log("finishedVideoUrl change");
      dispatch(setRate(defaultRateType));
      dispatch(setSpeed(defaultSpeedType));
      setdisableRateAndSpeed(true);
      getVideoInfo(finishedVideoUrl).then(({ duration }) => {
        console.log("loadVideo");
        const tempFrame = Math.floor(duration * 30);
        dispatch(setCurrentFrame(0));
        currentTimeTemp.current = 0;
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
        // currentTimeTemp.current = currentFrame;
        dispatch(setCurrentFrame(currentTimeTemp.current));
      }
      const checkFrame = throttle(
        () => {
          console.log("throttle checkFrame");
          if (currentTimeTemp.current <= totleFrame) {
            dispatch(setCurrentFrame(currentTimeTemp.current));
          } else {
            console.log("currentTimeTemp.current：", currentTimeTemp);
            clearInterval(timer);
            setTimer(null);
            dispatch(setCurrentFrame(totleFrame));
            dispatch(setIsPause(true));
          }
        },
        100,
        true,
      );
      const tempTimer = setInterval(() => {
        // 帧数+1
        currentTimeTemp.current += 1 * currentSpeed.value;
        checkFrame();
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
    const tempFrame = sliderValueToFrame(value);
    currentFrameChange(tempFrame);
  };
  const handlePlayerBegin = () => {
    currentFrameChange(0);
  };
  const handlePlayerPrev = () => {
    currentFrameChange(currentTimeTemp.current - 30);
  };
  const handlePlayerPlay = () => {
    dispatch(setIsPause(!isPause));
  };
  const handlePlayerNext = () => {
    currentFrameChange(currentTimeTemp.current + 30);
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
            {/* <i className="video-controller-fullscreen" onClick={handleTestAddPic}></i> */}
          </div>
        </div>
      </div>
    </>
  );
}
