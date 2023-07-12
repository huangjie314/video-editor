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
    height: 1280,
  },
  {
    value: 6,
    label: "9:16",
    width: 480,
    height: 853,
  },
];

export const SPEEDTYPE: Array<ISpeedType> = [
  { value: 0.5, label: "0.5" },
  { value: 0.75, label: "0.75" },
  { value: 1.0, label: "1.0" },
  { value: 1.25, label: "1.25" },
  { value: 1.5, label: "1.5" },
  { value: 1.75, label: "1.75" },
  { value: 2.0, label: "2.0" },
  { value: 3.0, label: "3.0" },
];

export const getRateInfoByEmun = (value: number) => {
  return RATETYPE.find(item => item.value === value);
};

export const frameCount = 30;
export const defaultTotalFrame = 90;
export const defaultRateType = RATETYPE[5];
export const defaultSpeedType = SPEEDTYPE[2];
export const defaultColor = "#000";
