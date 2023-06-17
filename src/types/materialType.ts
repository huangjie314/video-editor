export enum EMaterialType {
  BACKGROUND, // 背景类型
  BACKGROUNDMUSIC, // 背景声音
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
  width?: number;
  height?: number;
  scale?: number;
  rotate?: number;
  isControl?: boolean; // 是否允许拖拽
  id?: number;
  // 时间轴
}
export interface IDigitalMan extends IControlBase {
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
  id: number;
  type: EMaterialType;
  url: string;
  color?: string;
}
// 数字人声音
export interface IDigitalManVoice {
  url: string;
  volume?: number; // 音量
}
// 背景音乐
export interface IBackgroundMusic {
  url: string;
  volume?: number; // 音量
}
export type TMateirals =
  | IBackground
  | IDigitalMan
  | IDigitalManVoice
  | IBackgroundMusic
  | IVideo
  | IAudio
  | IPicture
  | IText;

export interface IMaterialKeyValue {
  type: EMaterialType;
  value: TMateirals;
}
