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
  CENTER,
  TOPLEFT,
  TOPRIGHT,
  BOTTOMLEFT,
  BOTTOMRIGHT,
}

export interface ITrackerInstance {
  topLeft: any;
  topRight: any;
  center: any;
  bottomLeft: any;
  bottomRight: any;
  frame: any;
}
