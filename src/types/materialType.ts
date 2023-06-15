export enum EMaterialType {
  BACKGROUND, // 背景可能为图片、视频、颜色、无
  VIDEO,
  DIGITALMAN, // 数字人
  DIGITALMANVOICE, // 数字人声音
  AUDIO, // 音乐
  PICTURE,
  TEXT,
  // PREVIEWVIDEO, // 预览视频
}

interface IControlBase {
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  isControl?: boolean;
}
export interface IDigitalMan {
  url: string;
  contrast?: number; // 对比度
  luminance?: number; // 亮度
}
export interface IVideo extends IControlBase {
  url: string;
  volume?: number; // 音量
}
export interface IAudio extends IControlBase {
  url: string;
  volume?: number;
}
export interface IPicture extends IControlBase {
  url: string;
  contrast?: number; // 对比度
  luminance?: number; // 亮度
}
export interface IText extends IControlBase {
  content: string;
  color: string;
}
export interface IBackground {
  type: EMaterialType;
  url: string;
  color?: string;
}

export type TMateirals = IDigitalMan | IVideo | IAudio | IPicture | IText;

export interface IMaterialKeyValue {
  type: EMaterialType;
  value: TMateirals & IBackground;
}
