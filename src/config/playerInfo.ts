import { IRateType, ISpeedType } from "src/types/playerInfo";
export const RATETYPE: Array<IRateType> = [
  {
    value: 1,
    label: "21:9",
    width: 1680,
    height: 720,
  },
  {
    value: 2,
    label: "16:9",
    width: 1280,
    height: 720,
  },
  {
    label: "4:3",
    value: 3,
    width: 960,
    height: 720,
  },
  {
    value: 4,
    label: "1:1",
    width: 720,
    height: 720,
  },
  {
    value: 5,
    label: "3:4",
    width: 720,
    height: 960,
  },
  {
    value: 6,
    label: "9:16",
    width: 720,
    height: 1280,
  },
];

export const SPEEDTYPE: Array<ISpeedType> = [
  { value: 0.7, label: "0.7" },
  { value: 0.8, label: "0.8" },
  { value: 0.9, label: "0.9" },
  { value: 1.0, label: "1.0" },
  { value: 1.1, label: "1.1" },
  { value: 1.2, label: "1.2" },
  { value: 1.3, label: "1.3" },
];

export const getRateInfoByEmun = (value: number) => {
  return RATETYPE.find(item => item.value === value);
};

export const getSpeedInfoByValue = (value: number) => {
  return SPEEDTYPE.find(item => item.value === value);
};

export const framerate = 30; // 30FPS
export const interval = 1000 / framerate;
export const defaultTotalFrame = 90;
export const defaultRateType = RATETYPE[5];
export const defaultSpeedType = SPEEDTYPE[3];
export const defaultColor = "#000";
