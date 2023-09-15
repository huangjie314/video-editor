import Background from "src/view/video/mateiral/background";
import DigitalMan from "src/view/video/mateiral/digitalMan";
import Text from "src/view/video/mateiral/text";
import Mask from "src/view/video/mateiral/mask";
import Picture from "src/view/video/mateiral/picture";
import {
  EDriveMode,
  ESubtitlesMode,
  ETextAlign,
  ETextEnterAnimationType,
  ETextOutAnimationType,
} from "./enum";
import { IRateType, ISpeedType } from "./playerInfo";
import { ITextTween } from "./api";

export enum EMaterialType {
  BACKGROUNDMUSIC = "BACKGROUNDMUSIC", // 背景声音
  DIGITALMAN = "DIGITALMAN", // 数字人
  DIGITALMANVOICE = "DIGITALMANVOICE", // 数字人声音 数字人音色
  AUDIO = "AUDIO", // 音乐
  TEXT = "TEXT", // 文字暂无
  BACKGROUND = "BACKGROUND", // 背景类型
  PICTURE = "PICTURE", // 图片(背景、装饰)
  VIDEO = "VIDEO", // 视频
  COLOR = "COLOR", // 颜色
  // PREVIEWVIDEO, // 预览视频，已单独放置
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
  offsetX?: number;
  offsetY?: number;
  originScale?: number;
  uuid?: string;
  alpha?: number;
  // 时间轴
}
// 数字人形象图片
export interface IDigitalMan extends IControlBase {
  container?: any;
  trackerContainer?: any;
  instance?: any;
  url: string;
  anchorId?: number; // 主播表id
  apparelId: string; // 服装id red_suit
  colorId: string; // 颜色id #c03d35
  digitalHumanId: string; // 形象人id yidan
  // positionHorizontal?: number; // 形象人水平位置 固定值 -0.25 0 0.25
  // positionVertical?: number; // 形象人垂直位置 固定值 0 0.1 0.2
  postureId: string; //  姿态id stand
  // zoom?: number; // 形象人缩放大小 固定值 1 0.8 0.6
  background?: IBackground;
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
  id: number;
  url: string;
  contrast?: number; // 对比度
  luminance?: number; // 亮度
  uuid: string;
  degree: number;
}
export interface IText extends IControlBase {
  id: number;
  textContent?: string;
  color?: string;
  customFontId?: number;
  fontName?: string;
  lineSpacing: number;
  fontSize: number;
  textAlign?: ETextAlign;
  uuid: string;
  bold?: boolean;
  italics?: boolean;
  letterSpacing?: number;
  lineHeight?: number;
  alpha?: number;
  fontEffectStyleList?: ITextTween[];
  degree: number;
}
export type IMask = IControlBase;
export interface IBackground extends IControlBase {
  id: number;
  type: EMaterialType;
  url?: string; // resourceUrl
  color?: string;
}
// 数字人声音和音色
export interface IDigitalManVoice {
  drivingMode: EDriveMode; // 驱动模式
  drivingInput: string; // 文本驱动的文本、音频驱动的音频链接都放在drivingInput字段
  textAudioUrl?: string; // 文本驱动生成的音频链接单独放在textAudioUrl字段
  enableSubtitle?: ESubtitlesMode; // 字幕是否开启
  styleId?: string; // 风格id
  styleType?: string; // styleType
  timbreId?: number; // 音色表id
  toneId?: string; // 音色id yaxin-female
}
// 背景音乐
export interface IBackgroundMusic {
  url: string;
  id: number;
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

export type TViewMaterial = IBackground | IDigitalMan | IPicture | IText | IMask;
export type TMaterialInstance = DigitalMan | Background | Picture | Text | Mask;
export interface IMaterialKeyValue {
  type: EMaterialType;
  value: TMateirals;
}

export interface IMaterialInstance {
  type: EMaterialType;
  value: TMaterialInstance; // 后面追加 背景、装饰
}

export interface IFinishVideo {
  url: string;
  rate: number;
  speed: number;
}

export interface IDraftInfo {
  draftId: number;
  draftName: string;
  draftCover: string;
  materialMap: any;
  rate: IRateType;
  speed: ISpeedType;
}

export interface IEnterAnimationInfo {
  type: ETextEnterAnimationType | null;
  beginTime: number;
  duration: number;
  isPlayed?: boolean;
  cb?: () => void;
}

export interface IOutAnimationInfo {
  type: ETextOutAnimationType | null;
  beginTime: number;
  duration: number;
  isPlayed?: boolean;
  cb?: () => void;
}
