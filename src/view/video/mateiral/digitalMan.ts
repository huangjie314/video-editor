import { setSelectInstance } from "src/store/modules/player";
import { EMaterialType, IBackground, IDigitalMan } from "src/types/materialType";
import { IRateType } from "src/types/playerInfo";
import { getImageSize } from "src/utils/utils";
import { IAnchorMask, IVideoSynthesisParams } from "src/types/api";
import MaterialBase from "./materialBase";
import Mask from "./mask";
import { createImage } from "src/utils/url";

class DigitalMan extends MaterialBase {
  currentRate: IRateType;
  url: string;
  anchorId?: number = 0; // 主播表id
  apparelId; // 服装id
  colorId; // 颜色id
  digitalHumanId; // 形象人id
  postureId; //  姿态id stand: string;
  bindEventFun: any;

  bgInstance: any;
  maskInstance: any;
  bgAttribute = {
    width: 100,
    height: 100,
  };
  maskMaterial: Mask | undefined;
  background: IBackground | undefined;
  constructor(
    digitalMan: IDigitalMan,
    dispatch: any,
    currentRate: IRateType,
    container: any,
    trackerContainer: any,
    stage: any,
  ) {
    const tempDigitalMan: IDigitalMan = {
      ...digitalMan,
      isControl: true,
    };
    super(tempDigitalMan, dispatch, container, trackerContainer, stage);
    this.currentRate = currentRate;
    const {
      url = "",
      anchorId,
      digitalHumanId = "yidan",
      apparelId = "red_suit",
      colorId = "#c03d35",
      postureId = "stand",
      background,
    } = digitalMan;
    this.url = url;
    this.anchorId = anchorId;
    this.digitalHumanId = digitalHumanId;
    this.apparelId = apparelId;
    this.colorId = colorId;
    this.postureId = postureId;
    this.background = background;
    this.setType("digitailman");
    this.setName("数字人");
  }
  async init() {
    super.init();
    const { width, height } = await getImageSize(this.url);
    this.width = width;
    this.height = height;
    this.originScale = this.currentRate.height / height;
    this.offsetX = (this.currentRate.width - width * this.originScale) / 2;
    this.offsetY = 0;
    this.isControl = true;
  }
  render() {
    if (this.isDestroyed) {
      return;
    }
    super.render();
    const { x = 0, y = 0, url, offsetX = 0, originScale = 1 } = this;
    const digitalManImg = createImage(url, true);
    const digitalManBitMap = new createjs.Bitmap(digitalManImg);
    digitalManBitMap.scale = originScale;
    digitalManBitMap.x = offsetX + x;
    digitalManBitMap.y = y;
    digitalManBitMap.mask = this.setMask(digitalManImg);
    this.setInstance(digitalManBitMap);
    this.drawBackground();
    this.container.addChild(digitalManBitMap);
    this.renderUINode();
    this.bindEventFun = this.handleDigitalManClick.bind(this);
    digitalManBitMap.addEventListener("click", this.bindEventFun);
  }
  setMask(digitalManImg: HTMLImageElement) {
    const { materialData, dispatch, container, trackerContainer, stage } = this;
    this.maskMaterial = new Mask(
      materialData,
      dispatch,
      container,
      trackerContainer,
      digitalManImg,
      this,
      stage,
    );
    this.maskMaterial.init();
    this.maskMaterial.render();
    this.maskInstance = this.maskMaterial.getInstance();
    return this.maskInstance;
  }
  attributeChange() {
    // ?? 拖拽后mouseup，数字人会出现抖动，所以注释掉
    // this.dispatch(
    //   setSelectInstance({
    //     type: EMaterialType.DIGITALMAN,
    //     value: this,
    //   }),
    // );
  }
  setBackground(background: IBackground | undefined) {
    this.container.removeChild(this.bgInstance);
    this.background = background;
    this.drawBackground();
  }
  reRender() {
    super.reRender();
    this.reRenderBg();
    this.maskMaterial?.reRender();
  }
  reRenderBg() {
    if (!this.background?.id) {
      return;
    }
    const { width: bgWidth, height: bgHeight } = this.bgAttribute;
    const { width, height, originScale, scale, x, y } = this;
    const realWidth = width * originScale * scale;
    const realHeight = height * originScale * scale;

    if (realWidth / realHeight < bgWidth / bgHeight) {
      const bgScale = realHeight / bgHeight;
      const tempCanvasOffsetLeft = x + (this.currentRate.width - bgWidth * bgScale) / 2;
      const tempCanvasOffsetTop = y + (this.currentRate.height - bgHeight * bgScale) / 2;
      this.bgInstance.scale = bgScale;
      this.bgInstance.x = tempCanvasOffsetLeft;
      this.bgInstance.y = tempCanvasOffsetTop;
    } else {
      const bgScale = realWidth / bgWidth;
      const tempCanvasOffsetLeft = x + (this.currentRate.width - bgWidth * bgScale) / 2;
      const tempCanvasOffsetTop = y + (this.currentRate.height - bgHeight * bgScale) / 2;
      this.bgInstance.scale = bgScale;
      this.bgInstance.y = tempCanvasOffsetTop;
      this.bgInstance.x = tempCanvasOffsetLeft;
    }
  }
  async drawBackground() {
    if (!this.background?.id) {
      return;
    }
    const { width, height, originScale, scale, maskInstance } = this;
    const bgImg = createImage(this.background.url!, true);
    const bgBitMap = new window.createjs.Bitmap(bgImg);
    this.bgInstance = bgBitMap;
    bgBitMap.mask = maskInstance;
    const { width: bgWidth, height: bgHeight } = await getImageSize(this.background.url!);
    const realWidth = width * originScale * scale;
    const realHeight = height * originScale * scale;
    this.bgAttribute = {
      width: bgWidth,
      height: bgHeight,
    };
    if (realWidth / realHeight < bgWidth / bgHeight) {
      const bgScale = realHeight / bgHeight;
      const tempCanvasOffsetLeft = this.x + (this.currentRate.width - bgWidth * bgScale) / 2;
      const tempCanvasOffsetTop = this.y + (this.currentRate.height - bgHeight * bgScale) / 2;
      bgBitMap.scale = bgScale;
      bgBitMap.x = tempCanvasOffsetLeft;
      bgBitMap.y = tempCanvasOffsetTop;
    } else {
      const bgScale = realWidth / bgWidth;
      const tempCanvasOffsetLeft = this.x + (this.currentRate.width - bgWidth * bgScale) / 2;
      const tempCanvasOffsetTop = this.y + (this.currentRate.height - bgHeight * bgScale) / 2;
      bgBitMap.scale = bgScale;
      bgBitMap.y = tempCanvasOffsetTop;
      bgBitMap.x = tempCanvasOffsetLeft;
    }
    bgBitMap.type = "digitalman-bg";
    bgBitMap.name = "数字人背景";
    this.container.addChildAt(bgBitMap, 0);
  }
  handleDigitalManClick() {
    if (this.isDestroyed) {
      return;
    }
    this.dispatch(
      setSelectInstance({
        type: EMaterialType.DIGITALMAN,
        value: this,
      }),
    );
  }
  sendData(): IVideoSynthesisParams {
    const {
      anchorId = 0,
      apparelId,
      colorId,
      digitalHumanId,
      x = 0,
      y = 0,
      width = 100,
      height = 100,
      postureId,
      scale: zoom = 1,
      originScale = 1,
      currentRate,
    } = this;
    const positionHorizontal = x / currentRate.width;
    const positionVertical = y / currentRate.height;
    const leftMargin = currentRate.width / 2 + (x - (width / 2) * zoom * originScale);
    const topMargin = currentRate.height / 2 + (y - (height / 2) * zoom * originScale);
    return {
      anchorId,
      apparelId,
      colorId,
      digitalHumanId,
      positionHorizontal,
      positionVertical,
      postureId,
      leftMargin,
      topMargin,
      zoom,
    };
  }

  sendDataForMask(): IAnchorMask | null {
    if (this.background?.id) {
      const { id, url } = this.background;
      return {
        maskBackgroundId: id, // 背景id
        maskBackgroundUrl: url, // url
      };
    }
    return null;
  }
  destroy() {
    super.destroy();
    this.maskMaterial?.destroy();
    this.container.removeChild(this.bgInstance);
    this.bindEventFun && this.instance.removeEventListener("click", this.bindEventFun);
  }
}

export default DigitalMan;
