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
