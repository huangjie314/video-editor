import { defaultRateType } from "src/config/playerInfo";
import {
  IAnchorMask,
  IBackgroundMusicParam,
  ICoreParams,
  IFontEffect,
  IStickerList,
  ISynthesis,
  IVideoSynthesisParams,
  TPicResource,
  TSpeechSynthesisParams,
  TTemplateParams,
} from "src/types/api";
import { EDriveMode, ERequestNeedMaterialType, ESubtitlesMode } from "src/types/enum";
import {
  EMaterialType,
  IBackground,
  IBackgroundMusic,
  IDigitalMan,
  IDigitalManVoice,
  IPicture,
  IText,
  TMateirals,
  TMaterialInstance,
} from "src/types/materialType";
import { IRateType } from "src/types/playerInfo";
import { getImageSize, uuid } from "src/utils/utils";
import Background from "./mateiral/background";
import DigitalMan from "./mateiral/digitalMan";
import { ISpeedType } from "src/types/playerInfo";
import Picture from "./mateiral/picture";
import Text from "./mateiral/text";

// 视频合成和模板保存
export const synthesisData = (
  materialMap: Map<EMaterialType, TMateirals[]>,
  instanceMap: Map<EMaterialType, TMaterialInstance[]>,
  rate: IRateType = defaultRateType,
  speed: ISpeedType["value"],
  { videoName = "" }: any = {},
  audioDuration = 0,
): ISynthesis => {
  // 数字人声音音色
  let drivingInput = "";
  let drivingMode = EDriveMode.TEXT;
  let enableSubtitle = 1;
  let textAudioUrl = "";
  const digitalManVoiceMaterial = materialMap.get(
    EMaterialType.DIGITALMANVOICE,
  ) as IDigitalManVoice[];
  if (digitalManVoiceMaterial && digitalManVoiceMaterial.length > 0) {
    const {
      drivingInput: drivingInputTemp = "",
      drivingMode: drivingModeTemp = EDriveMode.TEXT,
      enableSubtitle: enableSubtitleTemp = ESubtitlesMode.NOTOPENTEXT,
      textAudioUrl: textAudioUrlTemp = "",
    } = digitalManVoiceMaterial[0];
    drivingInput = drivingInputTemp;
    drivingMode = drivingModeTemp;
    enableSubtitle = enableSubtitleTemp;
    textAudioUrl = textAudioUrlTemp;
  }
  return {
    audioDuration,
    drivingInput,
    drivingMode,
    enableSubtitle,
    videoSpecification: rate.value,
    speed: speed,
    textAudioUrl,
    videoCover: "",
    videoName,
    ...coreData(materialMap, instanceMap),
  };
};

// 保存模板
export const templateData = (
  materialMap: Map<EMaterialType, TMateirals[]>,
  instanceMap: Map<EMaterialType, TMaterialInstance[]>,
): ICoreParams => {
  return {
    // coverUrl: string;
    // templateId?: number;
    // templateName: string;
    // templateType: number;
    ...coreData(materialMap, instanceMap),
  };
};

// 素材核心数据
export const coreData = (
  materialMap: Map<EMaterialType, TMateirals[]>,
  instanceMap: Map<EMaterialType, TMaterialInstance[]>,
): ICoreParams => {
  // 背景图片
  let pictureResourceList: Array<TPicResource> = [];
  const backgroundMaterial = instanceMap.get(EMaterialType.BACKGROUND) as Background[];
  if (backgroundMaterial && backgroundMaterial.length > 0) {
    pictureResourceList = [backgroundMaterial[0].sendData() as TPicResource];
  }
  // 背景音乐
  let backgroundMusicParam = {} as IBackgroundMusicParam;
  const backgroundMusicMaterial = materialMap.get(
    EMaterialType.BACKGROUNDMUSIC,
  ) as IBackgroundMusic[];
  if (backgroundMusicMaterial && backgroundMusicMaterial.length > 0) {
    const { id, url: resourceUrl } = backgroundMusicMaterial[0];
    backgroundMusicParam = {
      resourceId: id,
      resourceUrl,
    };
  }
  // 数字人数据
  let videoSynthesisParam = {} as IVideoSynthesisParams;
  const digitalManMaterial = instanceMap.get(EMaterialType.DIGITALMAN) as DigitalMan[];
  let anchorMask: IAnchorMask | null = null;
  if (digitalManMaterial && digitalManMaterial.length > 0) {
    videoSynthesisParam = digitalManMaterial[0].sendData() as IVideoSynthesisParams;
    anchorMask = digitalManMaterial[0].sendDataForMask();
  }
  // 数字人声音音色
  let speechSynthesisParam = {} as TSpeechSynthesisParams;
  const digitalManVoiceMaterial = materialMap.get(
    EMaterialType.DIGITALMANVOICE,
  ) as IDigitalManVoice[];
  if (digitalManVoiceMaterial && digitalManVoiceMaterial.length > 0) {
    const {
      styleId = "1",
      styleType = "1",
      timbreId = 1,
      toneId = "yaxin-female",
    } = digitalManVoiceMaterial[0];
    speechSynthesisParam = {
      styleId,
      styleType,
      timbreId,
      toneId,
    };
  }
  // 贴图
  const pictures: IStickerList[] = [];
  const pictureMaterial = instanceMap.get(EMaterialType.PICTURE) as Picture[];
  if (pictureMaterial && pictureMaterial.length > 0) {
    pictureMaterial.forEach(item => {
      pictures.push(item.sendData());
    });
  }
  // 文字
  const texts: IFontEffect[] = [];
  const textMaterial = instanceMap.get(EMaterialType.TEXT) as Text[];
  if (textMaterial && textMaterial.length > 0) {
    textMaterial.forEach(item => {
      texts.push(item.sendData());
    });
  }
  const material = {
    anchorMask,
    // TODO 暂时粗暴处理贴纸与花字的层级关系
    materialList: [...pictures, ...texts],
  };
  return {
    pictureResourceList,
    speechSynthesisParam,
    material,
    videoSynthesisParam,
    backgroundMusicParam,
  };
};

// 解析数据
export const analyzeData = (
  draft: ISynthesis | TTemplateParams,
  rateInfo: IRateType = defaultRateType,
): Map<EMaterialType, TMateirals[]> => {
  const materialMap = new Map<EMaterialType, TMateirals[]>();
  const {
    // drivingInput = "你好我是数字人大哥，别打我",
    // drivingMode = EDriveMode.TEXT,
    // enableSubtitle = false,
    pictureResourceList, // Array<TPicResource>
    // speechSynthesisParam,
    // videoCover = "",
    // videoName,
    material,
    // videoSpecification = 1,
    videoSynthesisParam,
    backgroundMusicParam,
  } = draft;
  const { anchorMask, materialList = [] } = material || {};
  // 背景图片
  if (pictureResourceList) {
    const backgroundMaterial = [] as IBackground[];
    pictureResourceList.forEach(item => {
      const {
        resourceId,
        resourceUrl,
        type,
        colorValue,
        // resourceMetadata: { positionX: x, positionY: y, scaling: scale },
      } = item;
      backgroundMaterial.push({
        id: resourceId,
        type: type === EMaterialType.BACKGROUND ? EMaterialType.PICTURE : type,
        color: colorValue,
        url: resourceUrl, // resourceUrl
        x: 0,
        y: 0,
        scale: 1,
      });
    });
    materialMap.set(EMaterialType.BACKGROUND, backgroundMaterial);
  }
  // 背景音乐
  if (backgroundMusicParam) {
    let backgroundMusicMaterial = {} as IBackgroundMusic[];
    const { resourceId = 0, resourceUrl = "" } = backgroundMusicParam;
    backgroundMusicMaterial = [
      {
        id: resourceId,
        url: resourceUrl,
      },
    ];
    materialMap.set(EMaterialType.BACKGROUNDMUSIC, backgroundMusicMaterial);
  }
  // 数字人
  if (videoSynthesisParam) {
    // 数字人
    let digitalMan = [] as IDigitalMan[];
    const {
      anchorId,
      apparelId,
      colorId,
      digitalHumanId,
      positionHorizontal = 0,
      positionVertical = 0,
      postureId,
      previewUrl: url = "",
      zoom = 1,
    } = videoSynthesisParam;
    digitalMan = [
      {
        url,
        anchorId, // 主播表id
        apparelId, // 服装id red_suit
        colorId, // 颜色id #c03d35
        digitalHumanId, // 形象人id yidan
        x: positionHorizontal * rateInfo?.width, // 形象人水平位置 固定值 -0.25 0 0.25
        y: positionVertical * rateInfo?.height, // 形象人垂直位置 固定值 0 0.1 0.2
        postureId, // 姿态id stand
        scale: zoom, // 形象人缩放大小 固定值 1 0.8 0.6
      },
    ];
    if (anchorMask) {
      digitalMan[0].background = {
        type: EMaterialType.BACKGROUND,
        id: anchorMask.maskBackgroundId!,
        url: anchorMask.maskBackgroundUrl,
      };
    }
    materialMap.set(EMaterialType.DIGITALMAN, digitalMan);
  }
  // @小控件（贴纸、花字等等）
  const pictureData = [] as IPicture[];
  const textData = [] as IText[];
  for (let i = 0, len = materialList.length; i < len; i++) {
    const widget = materialList[i];
    if (widget.materialType === ERequestNeedMaterialType.STICKER) {
      const { opacity, scale, stickerUrl: url, x, y, stickerId: id } = widget as IStickerList;
      pictureData.push({
        alpha: opacity,
        scale,
        url,
        x,
        y,
        id,
        uuid: uuid(8, 16),
      });
    } else if (widget.materialType === ERequestNeedMaterialType.TEXT) {
      const {
        color,
        fontEffectStyleList,
        customFontId,
        fontName,
        fontSize,
        fontStyleId, //花字id
        bold,
        italics,
        letterSpacing, //字距
        lineHeight, // 行高
        lineSpacing, // 行距
        textAlign,
        opacity,
        scale,
        textContent,
        x,
        y,
      } = widget as IFontEffect;
      textData.push({
        color,
        customFontId,
        fontName,
        fontSize: fontSize,
        id: fontStyleId,
        isBold: bold === 1 ? true : false,
        isItalics: italics === 1 ? true : false,
        letterSpacing,
        lineHeight,
        lineSpacing,
        textAlign,
        alpha: opacity,
        scale,
        textContent,
        x,
        y,
        uuid: uuid(8, 16),
        fontEffectStyleList,
      });
    }
  }
  materialMap.set(EMaterialType.PICTURE, pictureData);
  materialMap.set(EMaterialType.TEXT, textData);
  return materialMap;
};

export const setDigitalManPositionInfo = async (
  digitalMan: IDigitalMan,
  currentRate: IRateType,
) => {
  const { width, height } = await getImageSize(digitalMan.url);
  const scale = currentRate.height / height;
  const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
  digitalMan = {
    ...digitalMan,
    offsetX: tempCanvasOffsetLeft,
    offsetY: 0,
    originScale: scale,
    height: height,
    width: width,
    isControl: true,
  };
  return digitalMan;
};
