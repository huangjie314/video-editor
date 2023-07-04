import { RATETYPE } from "src/config/playerInfo";
import {
  IBackgroundMusicParam,
  ISynthesis,
  IVideoSynthesisParams,
  TPicResource,
  TSpeechSynthesisParams,
} from "src/types/api";
import { EDriveMode, ESubtitlesMode } from "src/types/enum";
import {
  EMaterialType,
  IBackground,
  IBackgroundMusic,
  IDigitalMan,
  IDigitalManVoice,
  TMateirals,
  TMaterialInstance,
} from "src/types/materialType";
import { IRateType } from "src/types/playerInfo";
import { getImageSize } from "src/utils/utils";
import Background from "./mateiral/background";
import DigitalMan from "./mateiral/digitalMan";

export const synthesisData = (
  materialMap: Map<EMaterialType, TMateirals[]>,
  instanceMap: Map<EMaterialType, TMaterialInstance[]>,
  rate: IRateType = RATETYPE[0],
  { videoName = "" }: any = {},
  audioDuration = 0,
): ISynthesis => {
  // 背景图片
  let pictureResourceList: Array<TPicResource> = [];
  const backgroundMaterial = instanceMap.get(EMaterialType.BACKGROUND) as Background[];
  console.log("sendData backgroundMaterial:", backgroundMaterial);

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
  if (digitalManMaterial && digitalManMaterial.length > 0) {
    videoSynthesisParam = digitalManMaterial[0].sendData() as IVideoSynthesisParams;
  }

  // 数字人声音音色
  let speechSynthesisParam = {} as TSpeechSynthesisParams;
  let drivingInput = "";
  let drivingMode = EDriveMode.TEXT;
  let enableSubtitle = 1;
  let textAudioUrl = "";

  const digitalManVoiceMaterial = materialMap.get(
    EMaterialType.DIGITALMANVOICE,
  ) as IDigitalManVoice[];
  if (digitalManVoiceMaterial && digitalManVoiceMaterial.length > 0) {
    const {
      styleId = "1",
      styleType = "1",
      timbreId = 1,
      toneId = "yaxin-female",
      drivingInput: drivingInputTemp = "",
      drivingMode: drivingModeTemp = EDriveMode.TEXT,
      enableSubtitle: enableSubtitleTemp = ESubtitlesMode.NOTOPENTEXT,
      textAudioUrl: textAudioUrlTemp = "",
    } = digitalManVoiceMaterial[0];
    drivingInput = drivingInputTemp;
    drivingMode = drivingModeTemp;
    enableSubtitle = enableSubtitleTemp;
    textAudioUrl = textAudioUrlTemp;
    speechSynthesisParam = {
      styleId,
      styleType,
      timbreId,
      toneId,
    };
  }

  return {
    audioDuration,
    drivingInput,
    drivingMode,
    enableSubtitle,
    videoSpecification: rate.value,
    textAudioUrl,
    pictureResourceList,
    speechSynthesisParam,
    videoCover: "",
    videoName,
    videoSynthesisParam,
    backgroundMusicParam,
  };
};

export const analyzeData = (draft: ISynthesis): Map<EMaterialType, TMateirals[]> => {
  const materialMap = new Map<EMaterialType, TMateirals[]>();
  const {
    // drivingInput = "你好我是数字人大哥，别打我",
    // drivingMode = EDriveMode.TEXT,
    // enableSubtitle = false,
    pictureResourceList, // Array<TPicResource>
    // speechSynthesisParam,
    // videoCover = "",
    // videoName,
    videoSynthesisParam,
    backgroundMusicParam,
  } = draft;

  // 背景图片
  const backgroundMaterial = [] as IBackground[];
  if (pictureResourceList) {
    pictureResourceList.forEach(item => {
      const {
        resourceId,
        resourceUrl,
        // resourceMetadata: { positionX: x, positionY: y, scaling: scale },
      } = item;
      backgroundMaterial.push({
        id: resourceId,
        type: EMaterialType.PICTURE,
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
  if (videoSynthesisParam) {
    // 数字人
    let digitalMan = [] as IDigitalMan[];
    const {
      anchorId,
      apparelId,
      colorId,
      digitalHumanId,
      positionHorizontal,
      positionVertical,
      postureId,
      previewUrl: url = "",
      zoom,
    } = videoSynthesisParam;
    digitalMan = [
      {
        url,
        anchorId, // 主播表id
        apparelId, // 服装id red_suit
        colorId, // 颜色id #c03d35
        digitalHumanId, // 形象人id yidan
        x: positionHorizontal, // 形象人水平位置 固定值 -0.25 0 0.25
        y: positionVertical, // 形象人垂直位置 固定值 0 0.1 0.2
        postureId, // 姿态id stand
        scale: zoom, // 形象人缩放大小 固定值 1 0.8 0.6
      },
    ];
    materialMap.set(EMaterialType.DIGITALMAN, digitalMan);
  }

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
