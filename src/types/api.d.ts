import type { EDriveMode, EContentType, EPicRule } from "./enum";

export interface IPageParams {
  page: number;
  size?: number;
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
  type: "BACKGROUND" | "LOGO";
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
  positionHorizontal: -0.25 | 0 | 0.25;
  positionVertical: 0 | 0.1 | 0.2;
  postureId: string;
  zoom: 1 | 0.8 | 0.6;
}

export type TSaveDraftParams = {
  drivingInput: string;
  drivingMode: EDriveMode;
  enableSubtitle: boolean;
  pictureResourceList: Array<TPicResource>;
  speechSynthesisParam: TSpeechSynthesisParams;
  videoCover: string;
  videoName: string;
  videoSynthesisParam: IVideoSynthesisParams;
};

export type TUploadMaterialParams = {
  contentType: EContentType;
  contentUrl: string;
  pictureRule?: EPicRule;
};

export type TFetchMaterialParams = {
  contentType: EContentType;
  pictureRule?: EPicRule;
} & IPageParams;

export type ISynthesis = TSaveDraftParams;
