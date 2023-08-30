import { EMaterialType, IBackground } from "src/types/materialType";
import { ECanvasOffesetDirection, IRateType } from "src/types/playerInfo";
import { getImageSize, getVideoInfo } from "src/utils/utils";
import { TPicResource } from "src/types/api";
import { defaultColor } from "src/config/playerInfo";
import MaterialBase from "./materialBase";
import { createImage, urlWithoutCache } from "src/utils/url";

class Background extends MaterialBase {
  type: EMaterialType = EMaterialType.PICTURE;
  url: string; // resourceUrl
  color?: string;
  isDestroyed = false;
  id?: number;
  canvasOffset = 0;
  dispatch: any;
  currentRate: IRateType;
  offsetDir?: ECanvasOffesetDirection = ECanvasOffesetDirection.x;
  videoRef?: any;
  constructor(
    bg: IBackground,
    dispatch: any,
    currentRate: IRateType,
    container: any,
    videoRef?: any,
  ) {
    super(bg, dispatch, container);
    this.currentRate = currentRate;
    this.dispatch = dispatch;
    const { type = EMaterialType.PICTURE, id = 0, url = "", color } = bg;
    this.type = type;
    this.id = id;
    this.url = url;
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
  }

  drawPreviewBg() {
    const {
      width = 0,
      height = 0,
      currentRate,
      type,
      videoRef,
      color,
      url,
      container,
      canvasOffset,
      offsetDir,
    } = this;
    if (type === EMaterialType.PICTURE || type === EMaterialType.VIDEO) {
      let picOrVideoBitMap;
      if (type === EMaterialType.PICTURE) {
        const backgroundImg = createImage(url, true);
        picOrVideoBitMap = new window.createjs.Bitmap(backgroundImg);
      } else {
        videoRef.current.src = urlWithoutCache(url);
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
}

export default Background;
