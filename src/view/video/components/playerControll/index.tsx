import "./index.less";
import { useEffect, useRef, useState } from "react";
import { Select, Slider } from "antd";
import { setSpeed, setRate, setIsPause } from "src/store/modules/player";
import { RATETYPE, SPEEDTYPE } from "src/config/playerInfo";
import { RootState } from "src/store";
import { useAppSelector, useAppDispatch } from "src/hooks/hooks";
import { IRateType, ISpeedType } from "src/types/playerInfo";
import { frameToTime, timeActuate, timeToFrame } from "src/utils/utils";

export default function Video() {
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeed = useAppSelector((state: RootState) => state.player.speed);
  const isPause = useAppSelector((state: RootState) => state.player.isPause);
  // const currentFrame = useAppSelector((state: RootState) => state.player.currentFrame)
  // const currentTime = useAppSelector((state: RootState) => state.player.currentTime)
  // const currentTimeStr = useAppSelector((state: RootState) => state.player.currentTimeStr);
  const totleFrame = useAppSelector((state: RootState) => state.player.totleFrame);
  // const endTime = useAppSelector((state: RootState) => state.player.endTime)
  const endTimeStr = useAppSelector((state: RootState) => state.player.endTimeStr);
  const dispatch = useAppDispatch();
  const [sliderValue, setSliderValue] = useState<number>(0);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>("00:00:00");
  const currentTimeStrTemp = useRef(currentTimeStr);
  const [timer, setTimer] = useState<any>();
  useEffect(() => {
    if (!isPause) {
      const timer = setInterval(() => {
        // 帧数+1
        const tempTime = timeActuate(currentTimeStrTemp.current, currentSpeed.value);
        // time 转frame
        const tempFrame = timeToFrame(tempTime);
        // frame 转 sliderValue
        const tempSliderValue = frameToSliderValue(tempFrame);

        if (tempFrame <= totleFrame) {
          setCurrentTimeStr(tempTime);
          currentTimeStrTemp.current = tempTime;
          setSliderValue(tempSliderValue);
        } else {
          currentTimeStrTemp.current = "00:00:00";
          clearInterval(timer);
          dispatch(setIsPause(true));
        }
      }, 33);
      setTimer(timer);
    } else {
      clearInterval(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPause, currentSpeed]);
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
    let tempFrame = sliderValueToFrame(value);
    if (tempFrame > totleFrame) {
      tempFrame = totleFrame;
    } else if (tempFrame < 0) {
      tempFrame = 0;
    }
    // 帧换成时间
    setCurrentTimeStr(frameToTime(tempFrame));
    // 帧换成值
    setSliderValue(value);
    dispatch(setIsPause(true));
  };
  const handlePlayerBegin = () => {
    currentFrameChange(0);
  };
  const handlePlayerPrev = () => {
    const tempFrame = sliderValueToFrame(sliderValue);
    currentFrameChange(tempFrame - 30);
  };
  const handlePlayerPlay = () => {
    dispatch(setIsPause(!isPause));
  };
  const handlePlayerNext = () => {
    const tempFrame = sliderValueToFrame(sliderValue);
    currentFrameChange(tempFrame + 30);
  };
  const handlePlayerEnd = () => {
    currentFrameChange(totleFrame);
  };
  const currentFrameChange = (tempFrame: number) => {
    if (tempFrame > totleFrame) {
      tempFrame = totleFrame;
    } else if (tempFrame < 0) {
      tempFrame = 0;
    }
    // 帧换成时间
    setCurrentTimeStr(frameToTime(tempFrame));
    // 帧换成值
    setSliderValue(frameToSliderValue(tempFrame));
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
              defaultValue={currentRate.value}
              style={{ width: 80 }}
              onChange={handleRateChange}
              options={RATETYPE}
            />
            <Select
              className="video-player-select"
              defaultValue={currentSpeed.value}
              style={{ width: 80 }}
              onChange={handleSpeedChange}
              options={SPEEDTYPE}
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
            <i className="video-controller-fullscreen"></i>
          </div>
        </div>
      </div>
    </>
  );
}
