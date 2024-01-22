import { setSelectInstance } from "src/store/modules/player";
import { EMaterialType, IBackground, IDigitalMan } from "src/types/materialType";
import { IRateType } from "src/types/playerInfo";
import { toFixedTwo } from "src/utils/utils";
import { IAnchorMask, IVideoSynthesisParams } from "src/types/api";
import MaterialBase from "./materialBase";
import { createImage } from "src/utils/url";

enum EMaskType {
  DEFAULT = "rectangle",
  CIRCLE = "circle",
  SQUARE = "square",
}

/**
 * 计算数字人maxScale
 * 宽，取值范围:[128,4096]
 * 高，取值范围:[128,4096]
 */
function calculateMaxScale(width: number, height: number, adaptiveScale: number) {
  const maxScale = 4096 / Math.max(width, height);
  return Math.floor(maxScale / adaptiveScale);
}

class DigitalMan extends MaterialBase {
  currentRate: IRateType;
  previewUrl: string;
  anchorId?: number; // 主播表id
  apparelId; // 服装id
  colorId; // 颜色id
  digitalHumanId; // 形象人id
  postureId; //  姿态id stand: string;
  bgBitmap?: any;
  maskShape?: any;
  background?: IBackground;
  maskType: EMaskType = EMaskType.DEFAULT;
  constructor(
    digitalMan: IDigitalMan,
    dispatch: any,
    currentRate: IRateType,
    container: any,
    stage: any,
  ) {
    super(digitalMan, dispatch, container, stage);
    this.currentRate = currentRate;
    const {
      anchorId,
      digitalHumanId = "yidan",
      apparelId = "red_suit",
      colorId = "#c03d35",
      postureId = "stand",
      background,
    } = digitalMan;
    this.anchorId = anchorId;
    this.digitalHumanId = digitalHumanId;
    this.apparelId = apparelId;
    this.colorId = colorId;
    this.postureId = postureId;
    this.background = background;
    this.width = digitalMan.width;
    this.height = digitalMan.height;
    this.previewUrl = digitalMan.previewUrl;
    this.setIsControl(true);
    this.setType("digitailman");
    this.setName("数字人");
  }
  async init() {
    super.init();
    this.adaptToCanvas();
    this.maxScale = calculateMaxScale(this.width, this.height, this.originScale);
  }
  adaptToCanvas() {
    const { width, height } = this;
    const { width: canvasWidth, height: canvasHeight } = this.currentRate;
    const digitalmam_wh_rate = width / height;
    const canvas_wh_rate = canvasWidth / canvasHeight;
    let scale, offsetX, offsetY;
    if (digitalmam_wh_rate < canvas_wh_rate) {
      scale = canvasHeight / height;
      offsetX = (canvasWidth - width * scale) / 2;
      offsetY = 0;
    } else {
      scale = canvasWidth / width;
      offsetX = 0;
      offsetY = (canvasHeight - height * scale) / 2;
    }
    this.originScale = toFixedTwo(scale);
    this.offsetX = offsetX;
    this.offsetY = offsetY;
  }
  render() {
    if (this.isDestroyed) {
      return;
    }
    const image = createImage(this.previewUrl, true);
    const bitmap = new createjs.Bitmap(image);
    bitmap.type = this.type;
    bitmap.name = this.name;
    bitmap.mask = this.setMask();
    this.setInstance(bitmap);
    this.renderUINode();
    this.setHitArea();
    this.drawBackground();
    this.container.addChild(bitmap);
  }
  reRender() {
    super.reRender();
    this.renderBgUI();
  }
  setMask() {
    const shape = (this.maskShape = new createjs.Shape());
    const g = shape.graphics;
    const { x, y, scale } = this.getDisplayObjectPosAndScale();
    if (this.maskType === EMaskType.DEFAULT) {
      g.beginFill().rect(0, 0, this.width, this.height);
    } else if (this.maskType === EMaskType.CIRCLE) {
      g.beginFill().drawCircle(this.width / 2, this.height / 2, this.width / 2);
    }
    shape.x = x;
    shape.y = y;
    shape.scale = scale;
    this.container.addChild(shape);
    return shape;
  }
  renderUINode() {
    const { x, y, scale } = this.getDisplayObjectPosAndScale();
    this.instance.scale = scale;
    this.instance.x = x;
    this.instance.y = y;

    const { mask } = this.instance;
    mask.x = x;
    mask.y = y;
    mask.scale = scale;

    this.updateHitArea();
  }
  getDisplayObjectPosAndScale() {
    const scale = this.originScale * this.scale;
    const deltaScale = this.originScale - scale;
    const deltaX = this.width * deltaScale;
    const deltaY = this.height * deltaScale;
    return {
      x: this.x + this.offsetX + deltaX / 2,
      y: this.y + this.offsetY + deltaY / 2,
      scale: scale,
    };
  }
  setBackground(background?: IBackground) {
    if (background?.id === this.background?.id) {
      return;
    }
    this.container.removeChild(this.bgBitmap);
    this.background = background;
    this.drawBackground();
  }
  drawBackground() {
    if (!this.background?.id) {
      return;
    }
    const image = createImage(this.background.url, true);
    const bgBitMap = new window.createjs.Bitmap(image);
    image.onload = () => {
      this.bgBitmap = bgBitMap;
      this.renderBgUI();
      bgBitMap.type = "digitalman-bg";
      bgBitMap.name = "数字人背景";
      bgBitMap.mask = this.instance.mask;
      this.container.addChildAt(bgBitMap, 0);
    };
  }
  renderBgUI() {
    if (!this.bgBitmap) return;
    const { width: realWidth, height: realHeight } = this.getRect();
    const { width: bgWidth, height: bgHeight } = this.bgBitmap.image;
    const { x, y } = this.getDisplayObjectPosAndScale();
    const digitalman_wh_rate = realWidth / realHeight;
    const bg_wh_rate = bgWidth / bgHeight;
    let px, py, scale;
    if (digitalman_wh_rate < bg_wh_rate) {
      scale = realHeight / bgHeight;
      px = x + (realWidth - bgWidth * scale) / 2;
      py = y + (realHeight - bgHeight * scale) / 2;
    } else {
      scale = realWidth / bgWidth;
      px = x + (realWidth - bgWidth * scale) / 2;
      py = y + (realHeight - bgHeight * scale) / 2;
    }
    this.bgBitmap.scale = scale;
    this.bgBitmap.x = px;
    this.bgBitmap.y = py;
  }
  sendData(): IVideoSynthesisParams {
    const { x, y, width, height, scale: zoom, originScale, currentRate } = this;
    const positionHorizontal = x / currentRate.width;
    const positionVertical = y / currentRate.height;
    const leftMargin = currentRate.width / 2 + (x - (width / 2) * zoom * originScale);
    const topMargin = currentRate.height / 2 + (y - (height / 2) * zoom * originScale);
    return {
      anchorId: this.anchorId!,
      apparelId: this.apparelId,
      colorId: this.colorId,
      digitalHumanId: this.digitalHumanId,
      positionHorizontal,
      positionVertical,
      postureId: this.postureId,
      leftMargin,
      topMargin,
      zoom,
    };
  }
  sendMaskData(): IAnchorMask | null {
    if (this.background?.id) {
      const { id, url } = this.background;
      return {
        maskBackgroundId: id, // 背景id
        maskBackgroundUrl: url, // url
      };
    }
    return null;
  }
  attributeChange() {
    this.dispatch(
      setSelectInstance({
        type: EMaterialType.DIGITALMAN,
        value: this,
      }),
    );
  }
  destroy() {
    super.destroy();
    this.container.removeChild(this.maskShape);
    this.container.removeChild(this.bgBitmap);
  }
}

export default DigitalMan;
