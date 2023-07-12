import { EMaterialType, IBackground } from "src/types/materialType";
import { ECanvasOffesetDirection, IRateType } from "src/types/playerInfo";
import { getImageSize, getVideoInfo, urlSymbol } from "src/utils/utils";
import { TPicResource } from "src/types/api";
import { defaultColor } from "src/config/playerInfo";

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
  videoRef?: any;
  instance: any;
  constructor(
    bg: IBackground,
    dispatch: any,
    currentRate: IRateType,
    container: any,
    backgroundRef?: any,
    videoRef?: any,
  ) {
    this.container = container;
    this.currentRate = currentRate;
    this.dispatch = dispatch;
    const { type = EMaterialType.PICTURE, id = 0, url = "", x = 0, y = 0, scale = 1, color } = bg;
    this.type = type;
    this.id = id;
    this.url = url;
    this.x = x;
    this.y = y;
    this.scale = scale;
    this.backgroundRef = backgroundRef;
    this.videoRef = videoRef;
    this.color = color;
  }
  async init() {
    let width = 100;
    let height = 100;
    if (this.type === EMaterialType.PICTURE || this.type === EMaterialType.VIDEO) {
      if (this.type === EMaterialType.PICTURE) {
        const res = await getImageSize(this.url);
        width = res.width;
        height = res.height;
      } else {
        const res = await getVideoInfo(this.url);
        width = res.width;
        height = res.height;
      }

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
    } else if (this.type === EMaterialType.COLOR) {
      const { currentRate } = this;
      this.width = currentRate.width;
      this.height = currentRate.height;
      this.scale = 1;
      this.offsetX = 0;
    }
    this.offsetY = 0;
    this.isControl = false;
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
      videoRef,
      color,
      url,
      container,
      canvasOffset,
      offsetDir,
    } = this;
    if (type === EMaterialType.PICTURE || type === EMaterialType.VIDEO) {
      const symbol = urlSymbol(url);
      let picOrVideoBitMap;
      if (type === EMaterialType.PICTURE) {
        backgroundRef.current.src = url + symbol + "tamp=" + new Date().valueOf();
        picOrVideoBitMap = new window.createjs.Bitmap(backgroundRef.current);
      } else {
        videoRef.current.src = url + symbol + "tamp=" + new Date().valueOf();
        picOrVideoBitMap = new window.createjs.Bitmap(videoRef.current);
      }
      let scale;
      if (offsetDir === ECanvasOffesetDirection.x) {
        scale = currentRate.height / height;
        picOrVideoBitMap.x = canvasOffset;
      } else {
        scale = currentRate.width / width;
        picOrVideoBitMap.y = canvasOffset;
      }
      picOrVideoBitMap.scale = scale;
      container.addChild(picOrVideoBitMap);
      this.instance = picOrVideoBitMap;
    } else if (type === EMaterialType.COLOR) {
      const square = new window.createjs.Shape();
      const tempColor = color ? color : defaultColor;
      square.graphics.beginFill(tempColor).drawRect(0, 0, currentRate.width, currentRate.height);
      container.addChild(square);
      this.instance = square;
    }
  }

  sendData(): TPicResource {
    const {
      id: resourceId = 0,
      type,
      color = "",
      url: resourceUrl,
      x = 0,
      y = 0,
      scale = 1,
    } = this;
    return {
      resourceId,
      resourceUrl,
      type,
      colorValue: color,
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
