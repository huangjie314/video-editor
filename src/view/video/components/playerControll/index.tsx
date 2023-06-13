import "./index.less";
import { useState } from "react";
import { Select, Slider } from "antd";
import { setSpeed, setRate, setIsPause } from "src/store/modules/player";
import { RATETYPE, SPEEDTYPE } from "src/config/playerInfo";
import { RootState } from "src/store";
import { useAppSelector, useAppDispatch } from "src/hooks/hooks";
import { IRateType, ISpeedType } from "src/types/playerInfo";

export default function Video() {
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeed = useAppSelector((state: RootState) => state.player.speed);
  const isPause = useAppSelector((state: RootState) => state.player.isPause);
  // const currentTime = useAppSelector((state: RootState) => state.player.currentTime)
  const currentTimeStr = useAppSelector((state: RootState) => state.player.currentTimeStr);
  // const totleFrame = useAppSelector((state: RootState) => state.player.totleFrame)
  // const endTime = useAppSelector((state: RootState) => state.player.endTime)
  const endTimeStr = useAppSelector((state: RootState) => state.player.endTimeStr);
  const dispatch = useAppDispatch();
  const [frameCount, setFrameCount] = useState<number>(0);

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
  let timer: any;
  const handleIsPauseChange = () => {
    // 开启定时器 1s对应30帧，1帧的时长为1 / 30

    timer = setInterval(() => {
      if (isPause) {
        clearInterval(timer);
      }
      const tempFrameCount = frameCount + 1;
      setFrameCount(tempFrameCount);
    }, 33.33);
    dispatch(setIsPause(!isPause));
  };

  return (
    <>
      <div className="video-player-controller">
        <div className="video-controller-timer">
          <div className="video-timer-left">{currentTimeStr}</div>
          <div className="video-timer-right">{endTimeStr}</div>
        </div>
        {/* <Slider defaultValue={30} tooltip={{ open: false }} /> */}
        <Slider defaultValue={0} />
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
            <i className="video-player-begin"></i>
            <i className="video-player-prev"></i>
            {isPause ? (
              <i
                className="video-player-play"
                onClick={() => {
                  handleIsPauseChange();
                }}
              ></i>
            ) : (
              <i
                className="video-player-pause"
                onClick={() => {
                  handleIsPauseChange();
                }}
              ></i>
            )}
            <i className="video-player-next"></i>
            <i className="video-player-end"></i>
          </div>
          <div className="video-controller-end">
            <i className="video-controller-fullscreen"></i>
          </div>
        </div>
      </div>
    </>
  );
}
