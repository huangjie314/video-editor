import type {
  EDriveMode,
  EContentType,
  EPicRule,
  ESubtitlesMode,
  ERequestNeedMaterialType,
  ETextAlign,
} from "./enum";
import { EMaterialType } from "./materialType";
import type { IRateType } from "./playerInfo";

export interface IPageParams {
  page: number;
  size?: number;
}

export interface IListResult<T> {
  rows: T[];
  total: number;
}

export type TLoginParams = {
  phone: string;
  code: string;
};

export type TVerifyCodeParams = {
  phone?: string;
  phoneId?: string;
  imgUuid?: string;
  imgCode?: string;
};

type TPicResource = {
  resourceId: number;
  resourceMetadata: { positionX: string; positionY: string; scaling: string };
  resourceUrl: string;
  colorValue: string;
  type: EMaterialType;
};

interface TSpeechSynthesisParams {
  styleId: string;
  styleType: string;
  timbreId: number;
  toneId: string;
}

export interface IVideoSynthesisParams {
  anchorId: number;
  apparelId: string;
  colorId: string;
  digitalHumanId: string;
  positionHorizontal: number;
  positionVertical: number;
  postureId: string;
  previewUrl?: string; // 预览图
  leftMargin: number;
  topMargin: number;
  zoom: number;
  width?: number;
  height?: number;
}

export interface IBackgroundMusicParam {
  resourceId: number;
  resourceUrl: string;
}

// 数字人遮罩
export interface IAnchorMask {
  maskBackgroundId: number; // 背景id
  maskBackgroundUrl: string; // url
  maskType?: string; // 遮罩类型 round-圆形 square-正方形
}

export interface ITextTween {
  duration: number; //持续时间	2023-07-27 14:17:58
  effect: string;
  nodeType: number; //节点类型 0-入场 1-出场	2023-07-27 14:17:58
  timePoint: number; //时间点
}

export interface IFontEffect {
  color: string; //字体颜色
  fontEffectStyleList: ITextTween[]; //花字特效列表
  customFontId: number;
  fontName: string;
  fontSize: number;
  fontStyleId: number; //花字id
  fontStyleList?: string[]; //字体风格
  letterSpacing: number; //字距
  lineHeight: number; // 行高
  lineSpacing: number; // 行距
  bold: boolean;
  italics: boolean;
  opacity: number;
  scale: number;
  textAlign: ETextAlign; //文本对齐方式
  textContent: string;
  x: number;
  y: number;
  leftMargin: number;
  topMargin: number;
  materialType: ERequestNeedMaterialType;
  degree: number;
  textContentWidth: number;
  textContentHeight: number;
}

export interface IStickerList {
  opacity: number;
  scale: number;
  stickerId: number;
  stickerUrl: string;
  x: number;
  y: number;
  leftMargin: number;
  topMargin: number;
  materialType: ERequestNeedMaterialType;
  degree: number;
}

export interface ITemplateMaterial {
  anchorMask: IAnchorMask | null;
  materialList: Array<IFontEffect | IStickerList>;
  // fontEffectList: IFontEffect[];
  // stickerList: IStickerList[];
}

export interface ICoreParams {
  backgroundMusicParam: IBackgroundMusicParam | null;
  material: ITemplateMaterial;
  pictureResourceList: TPicResource[];
  speechSynthesisParam: TSpeechSynthesisParams | null;
  videoSynthesisParam: IVideoSynthesisParams | null;
}

export type TSaveDraftParams = {
  audioDuration?: number;
  draftId?: number | null;
  drivingInput: string;
  textAudioUrl?: string;
  videoSpecification?: number;
  speed: number;
  drivingMode: EDriveMode;
  enableSubtitle: ESubtitlesMode;
  videoCover: string;
  videoName: string;
} & ICoreParams;

export interface ITemplateInfo {
  coverUrl: string;
  templateId?: number | null;
  templateName: string;
  templateType: number;
}

export type TTemplateParams = ITemplateInfo & ICoreParams;

export type TUploadMaterialParams = {
  contentDuration?: number;
  contentName?: string;
  contentType: EContentType;
  contentUrl: string;
  pictureRule?: EPicRule;
};

export type TFetchMaterialParams = {
  contentType: EContentType;
  pictureRule?: EPicRule;
  commonFlag?: boolean;
  sortStr?: string;
} & IPageParams;

export type TFetchTemplateParams = {
  templateName?: string;
  templateType: IRateType["value"];
} & IPageParams;

export type ISynthesis = TSaveDraftParams;

export type TToneItem = {
  timbreId: number;
  toneId: string;
  timbreLogoImg: string;
  timbreName: string;
  timbreUrl: string;
  timbreDesc: string;
};

export type TMyInfoDetail = {
  userInformation: {
    accountId: number;
    headImgUrl: string;
    phone: string;
  };
  equityInformation: {
    durationTotalResidualNumStr: string;
    timesTotalResidualNumStr: string;
    userEquityList: Record<string, any>[];
  };
};
