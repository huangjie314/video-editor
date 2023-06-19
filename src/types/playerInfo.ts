export interface IRateType {
  value: number;
  label: string;
  width: number;
  height: number;
}

export interface ISpeedType {
  value: number;
  label: string;
}

export enum ECanvasOffesetDirection {
  x,
  y,
}

export enum ETrackDirection {
  TOPLEFT,
  TOPRIGHT,
  BOTTOMLEFT,
  BOTTOMRIGHT,
}
