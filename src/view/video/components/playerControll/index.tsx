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
import { defaultTotalFrame, RATETYPE, SPEEDTYPE } from "src/config/playerInfo";
import { RootState } from "src/store";
import { useAppSelector, useAppDispatch } from "src/hooks/hooks";
import { IRateType, ISpeedType } from "src/types/playerInfo";
import { frameToTime, getAudioDuration, getVideoInfo } from "src/utils/utils";
import { EMaterialType, IDigitalManVoice } from "src/types/materialType";
import { EDriveMode, EEditState } from "src/types/enum";
import { useEditState } from "src/hooks/useEditState";

let myReqID: number;
const framerate = 30; // 30FPS
const interval = 1000 / 30;

const sliderValueToFrame = (value: number, totleFrame: number) =>
  Math.floor((value / 100) * totleFrame);

const frameToSliderValue = (value: number, totleFrame: number) =>
  Math.ceil((value / totleFrame) * 100);

export default function Video() {
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeed = useAppSelector((state: RootState) => state.player.speed);
  const isPause = useAppSelector((state: RootState) => state.player.isPause);
  const currentFrame = useAppSelector((state: RootState) => state.player.currentFrame);
  const totleFrame = useAppSelector((state: RootState) => state.player.totleFrame);
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const finishedVideo = useAppSelector((state: RootState) => state.player.finishedVideo);
  const [editState] = useEditState();

  const dispatch = useAppDispatch();
  const [sliderValue, setSliderValue] = useState<number>(0);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>("00:00:00");
  const [endTimeStr, setEndTimeStr] = useState<string>(frameToTime(totleFrame));
  const currentTimeTemp = useRef(currentFrame);
  const [disableRateAndSpeed, setdisableRateAndSpeed] = useState<boolean>(false);
  const voiceUrl = useRef("");

  useEffect(() => {
    setEndTimeStr(frameToTime(totleFrame));
    dispatch(setIsPause(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totleFrame]);

  useEffect(() => {
    if (finishedVideo.url || editState === EEditState.TEMPLATE) {
      setdisableRateAndSpeed(true);
    } else {
      setdisableRateAndSpeed(false);
    }
  }, [editState, finishedVideo]);

  useEffect(() => {
    // 帧换成时间
    setCurrentTimeStr(frameToTime(currentFrame));
    // 帧换成值
    setSliderValue(frameToSliderValue(currentFrame, totleFrame));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFrame]);

  useEffect(() => {
    dispatch(setIsPause(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSpeed]);

  useEffect(() => {
    const digitalManVoice = materialMap.get(EMaterialType.DIGITALMANVOICE) as IDigitalManVoice[];
    if (digitalManVoice && digitalManVoice.length > 0) {
      const { drivingMode, textAudioUrl, drivingInput } = digitalManVoice[0];
      const url = drivingMode === EDriveMode.TEXT ? textAudioUrl : drivingInput;
      if (!url) {
        return;
      }
      if (voiceUrl.current === url) {
        return;
      }
      voiceUrl.current = url;
      getAudioDuration(url)
        .then(({ duration }) => {
          const tempFrame = duration * 30;
          dispatch(setCurrentFrame(0));
          dispatch(setTotleFrame(tempFrame));
        })
        .catch(err => console.error(err));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialMap]);

  useEffect(() => {
    if (finishedVideo.url) {
      getVideoInfo(finishedVideo.url).then(({ duration }) => {
        const tempFrame = Math.floor(duration * 30);
        dispatch(setCurrentFrame(0));
        currentTimeTemp.current = 0;
        dispatch(setTotleFrame(tempFrame));
      });
    } else {
      dispatch(setCurrentFrame(0));
      dispatch(setTotleFrame(defaultTotalFrame));
    }

    return () => {
      window.cancelAnimationFrame(myReqID);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedVideo]);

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

  const handlePlayerPlay = () => {
    if (isPause) {
      if (currentTimeTemp.current >= totleFrame) {
        // 进度条已播放完的状态
        currentTimeTemp.current = 0;
      }

      let lastTimestamp = 0;
      let done = false;
      const timeFrame = (timestamp: number) => {
        const _interval = timestamp - lastTimestamp;
        if (_interval >= interval) {
          currentTimeTemp.current += 1 * currentSpeed.value;

          if (currentTimeTemp.current >= totleFrame) {
            // 进度条播放完了
            dispatch(setCurrentFrame(totleFrame));
            dispatch(setIsPause(true));
            done = true;
          } else {
            dispatch(setCurrentFrame(currentTimeTemp.current));
          }
          lastTimestamp = timestamp;
        }
        if (!done) {
          myReqID = window.requestAnimationFrame(timeFrame);
        }
      };

      myReqID = window.requestAnimationFrame(timeFrame);
    } else {
      window.cancelAnimationFrame(myReqID);
    }

    dispatch(setIsPause(!isPause));
  };

  // 跳帧操作
  const handleVideoSeek = (frame: number) => {
    if (frame > totleFrame) {
      frame = totleFrame;
    } else if (frame < 0) {
      frame = 0;
    }
    currentTimeTemp.current = frame;
    dispatch(setCurrentFrame(frame));
    dispatch(setIsPause(true));
  };

  const handleSliderChange = (value: number) => {
    const tempFrame = sliderValueToFrame(value, totleFrame);
    handleVideoSeek(tempFrame);
  };

  const handleOperate = (op: string) => {
    switch (op) {
      case "reset":
        handleVideoSeek(0);
        break;
      case "end":
        handleVideoSeek(totleFrame);
        break;
      case "prev":
        handleVideoSeek(currentTimeTemp.current - framerate);
        break;
      case "next":
        handleVideoSeek(currentTimeTemp.current + framerate);
        break;
      default:
        break;
    }
  };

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
              className="video-player-select select-rate"
              style={{ width: 80 }}
              value={currentRate.value}
              onChange={handleRateChange}
              options={RATETYPE}
              disabled={disableRateAndSpeed}
            />
            <Select
              className="video-player-select select-speed"
              value={currentSpeed.value}
              style={{ width: 80 }}
              onChange={handleSpeedChange}
              options={SPEEDTYPE}
              disabled={disableRateAndSpeed}
            />
          </div>
          <div className="video-controller-center">
            <i className="video-player-begin" onClick={() => handleOperate("reset")}></i>
            <i className="video-player-prev" onClick={() => handleOperate("prev")}></i>
            {isPause ? (
              <i className="video-player-play" onClick={handlePlayerPlay}></i>
            ) : (
              <i className="video-player-pause" onClick={handlePlayerPlay}></i>
            )}
            <i className="video-player-next" onClick={() => handleOperate("next")}></i>
            <i className="video-player-end" onClick={() => handleOperate("end")}></i>
          </div>
          <div className="video-controller-end">
            {/* <i className="video-controller-fullscreen" onClick={handleTestAddPic}></i> */}
          </div>
        </div>
      </div>
    </>
  );
}
