import type { EDriveMode, EContentType, EPicRule, ESubtitlesMode } from "./enum";
import { EMaterialType } from "./materialType";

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
}

export interface IBackgroundMusicParam {
  resourceId: number;
  resourceUrl: string;
}

export type TSaveDraftParams = {
  audioDuration?: number;
  draftId?: number;
  drivingInput: string;
  textAudioUrl?: string;
  videoSpecification?: number;
  speed: number;
  drivingMode: EDriveMode;
  enableSubtitle: ESubtitlesMode;
  pictureResourceList: Array<TPicResource>;
  speechSynthesisParam: TSpeechSynthesisParams;
  videoCover: string;
  videoName: string;
  videoSynthesisParam: IVideoSynthesisParams;
  backgroundMusicParam: IBackgroundMusicParam;
};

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
