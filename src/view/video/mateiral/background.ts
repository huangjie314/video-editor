import { EMaterialType, IBackground } from "src/types/materialType";
import { ECanvasOffesetDirection, IRateType } from "src/types/playerInfo";
import { getImageSize, urlSymbol } from "src/utils/utils";
import { TPicResource } from "src/types/api";

class Background {
  type: EMaterialType = EMaterialType.PICTURE;
  url: string; // resourceUrl
  color?: string;
  isDestroyed = false;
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
  canvasOffset = 0;
  originScale?: number;
  dispatch: any;
  currentRate: IRateType;
  container: any;
  offsetDir?: ECanvasOffesetDirection = ECanvasOffesetDirection.x;
  backgroundRef: any;
  instance: any;
  constructor(
    bg: IBackground,
    dispatch: any,
    currentRate: IRateType,
    container: any,
    backgroundRef: any,
  ) {
    this.container = container;
    this.currentRate = currentRate;
    this.dispatch = dispatch;
    const { type, id = 0, url = "", x = 0, y = 0, scale = 1 } = bg;
    this.type = type;
    this.id = id;
    this.url = url;
    this.x = x;
    this.y = y;
    this.scale = scale;
    this.backgroundRef = backgroundRef;
  }
  async init() {
    const { width, height } = await getImageSize(this.url);
    this.width = width;
    this.height = height;
    this.canvasOffset = 0;
    const { currentRate } = this;
    if (currentRate.width / currentRate.height < width / height) {
      const scale = currentRate.height / height;
      const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
      this.canvasOffset = tempCanvasOffsetLeft;
    } else {
      this.offsetDir = ECanvasOffesetDirection.y;
      const scale = currentRate.width / width;
      const tempCanvasOffsetTop = (currentRate.height - height * scale) / 2;
      this.canvasOffset = tempCanvasOffsetTop;
    }
    this.originScale = this.currentRate.height / height;
    this.offsetX = (this.currentRate.width - width * this.originScale) / 2;
    this.offsetY = 0;
    this.isControl = true;
  }
  render() {
    if (this.isDestroyed) {
      return;
    }
    this.drawPreviewBg();
    // this.renderTrack()
  }

  drawPreviewBg() {
    const {
      width = 0,
      height = 0,
      currentRate,
      type,
      backgroundRef,
      url,
      container,
      canvasOffset,
      offsetDir,
    } = this;

    if (type === EMaterialType.PICTURE) {
      const symbol = urlSymbol(url);
      backgroundRef.current.src = url + symbol + "tamp=" + new Date().valueOf();
      const bgBitMap = new window.createjs.Bitmap(backgroundRef.current);
      let scale;
      if (offsetDir === ECanvasOffesetDirection.x) {
        scale = currentRate.height / height;
        bgBitMap.x = canvasOffset;
      } else {
        scale = currentRate.width / width;
        bgBitMap.y = canvasOffset;
      }
      bgBitMap.scale = scale;
      container.addChild(bgBitMap);
      this.instance = bgBitMap;
    } else if (type === EMaterialType.VIDEO) {
      // const videoBitMap = new window.createjs.Bitmap(videodiv.current);
      // const scale = currentRate.height / height;
      // videoBitMap.x = canvasOffset;
      // videoBitMap.scale = scale;
      // previewContain.addChild(videoBitMap);
    }
  }

  sendData(): TPicResource {
    const { id: resourceId = 0, url: resourceUrl, x = 0, y = 0, scale = 1 } = this;
    return {
      resourceId,
      resourceUrl,
      type: "BACKGROUND",
      resourceMetadata: {
        positionX: x.toString(),
        positionY: y.toString(),
        scaling: scale.toString(),
      },
    };
  }
  destroy() {
    this.isDestroyed = true;
    this.container.removeChild(this.instance);
  }
}

export default Background;
