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

export enum EDirection {
  TOPIN,
  BOTTOMIN,
  LEFTIN,
  RIGHTIN,
  TOPOUT,
  BOTTOMOUT,
  LEFTOUT,
  RIGHTOUT,
}

export enum ECanvasOffesetDirection {
  x,
  y,
}

export enum ETrackDirection {
  CENTER = "center",
  TOPLEFT = "top left",
  TOPRIGHT = "top right",
  BOTTOMLEFT = "bottom left",
  BOTTOMRIGHT = "bottom right",
}

export interface ITrackerInstance {
  topLeft: any;
  topRight: any;
  center: any;
  bottomLeft: any;
  bottomRight: any;
  frame: any;
}
