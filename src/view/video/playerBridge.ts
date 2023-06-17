import { IDigitalMan } from "src/types/materialType";
import { IRateType } from "src/types/playerInfo";
import { getImageSize } from "src/utils/utils";

export const setDigitalManPositionInfo = async (
  digitalMan: IDigitalMan,
  currentRate: IRateType,
  cb: (value: IDigitalMan) => void,
) => {
  const { width, height } = await getImageSize(digitalMan.url);
  const scale = currentRate.height / height;
  const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
  digitalMan = {
    ...digitalMan,
    x: tempCanvasOffsetLeft,
    y: 0,
    scale,
    height: height,
    width: width,
    isControl: true,
  };
  cb && cb(digitalMan);
};
