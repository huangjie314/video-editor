import { setDigitalManPositionAndScale, setSelectInstance } from "src/store/modules/player";
import { setScale, setX, setY } from "src/store/modules/attribute";
import { EMaterialType, IDigitalMan } from "src/types/materialType";
import { ETrackDirection, IRateType, ITrackerInstance } from "src/types/playerInfo";
import { getImageSize, urlSymbol } from "src/utils/utils";
import { IVideoSynthesisParams } from "src/types/api";

class DigitalMan {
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
  originScale?: number;
  container: any;
  trackerContainer: any;
  stage: any;
  instance?: any;
  trackerInstance: ITrackerInstance = {
    topLeft: null,
    topRight: null,
    center: null,
    bottomLeft: null,
    bottomRight: null,
    frame: null,
  };
  currentRate: IRateType;
  digitalManRef: any;
  dispatch: any;
  url: string;
  anchorId?: number = 0; // 主播表id
  apparelId = "red_suit"; // 服装id
  colorId = "#c03d35"; // 颜色id
  digitalHumanId = "yidan"; // 形象人id
  postureId = "stand"; //  姿态id stand: string;
  isRenderTracker = false;
  bindEventFun: any;
  isDestroyed = false;
  constructor(
    digitalMan: IDigitalMan,
    dispatch: any,
    currentRate: IRateType,
    container: any,
    trackerContainer: any,
    digitalManRef: any,
    stage: any,
  ) {
    this.container = container;
    this.trackerContainer = trackerContainer;
    this.currentRate = currentRate;
    this.dispatch = dispatch;
    this.digitalManRef = digitalManRef;
    this.stage = stage;
    const {
      url = "",
      x = 0,
      y = 0,
      scale = 1,
      anchorId,
      digitalHumanId = "yidan",
      apparelId = "red_suit",
      colorId = "#c03d35",
      postureId = "stand",
    } = digitalMan;
    this.url = url;
    this.x = x;
    this.y = y;
    this.scale = scale;
    this.anchorId = anchorId;
    this.digitalHumanId = digitalHumanId;
    this.apparelId = apparelId;
    this.colorId = colorId;
    this.postureId = postureId;
  }
  async init() {
    const { width, height } = await getImageSize(this.url);
    this.width = width;
    this.height = height;
    this.originScale = this.currentRate.height / height;
    this.offsetX = (this.currentRate.width - width * this.originScale) / 2;
    this.offsetY = 0;
    this.isControl = true;
  }

  setInstance(instance: any) {
    this.instance = instance;
  }
  getInstance() {
    return this.instance;
  }
  render() {
    if (this.isDestroyed) {
      return;
    }
    this.renderMaterial();
    // this.renderTrack()
  }
  setScale(value: number) {
    this.scale = value;
    this.reRender();
    this.setPositionAndScale();
  }
  setX(value: number) {
    this.x = value;
    this.reRender();
    this.setPositionAndScale();
  }
  setY(value: number) {
    this.y = value;
    this.reRender();
    this.setPositionAndScale();
  }
  setPositionAndScale() {
    this.dispatch(
      setDigitalManPositionAndScale({
        x: this.x,
        y: this.y,
        scale: this.scale,
      }),
    );
  }
  async renderMaterial() {
    const { x = 0, y = 0, url, offsetX = 0, originScale = 1 } = this;
    const symbol = urlSymbol(url);
    this.digitalManRef.current.src = url + symbol + "tamp=" + new Date().valueOf();
    const bgBitMap = new window.createjs.Bitmap(this.digitalManRef.current);
    bgBitMap.scale = originScale;
    bgBitMap.x = offsetX + x;
    bgBitMap.y = y;
    this.setInstance(bgBitMap);
    const bitMapRender = this.container.addChild(bgBitMap);
    this.reRenderMaterial();
    // 需要在卸载的时候，removeEvent
    this.bindEventFun = this.handleDigitalManClick.bind(this);
    bitMapRender.addEventListener("click", this.bindEventFun);
  }
  handleDigitalManClick() {
    console.log("bitMap click");
    this.dispatch(
      setSelectInstance({
        type: EMaterialType.DIGITALMAN,
        value: this,
      }),
    );
  }
  renderTrack() {
    if (this.isDestroyed) {
      return;
    }
    if (this.isRenderTracker) {
      return;
    }
    console.log("renderTrack");
    this.drawTrackFrame();
    this.drawDragArea();
    this.drawTrackTopLeft();
    this.drawTrackTopRight();
    this.drawTrackBottomRight();
    this.drawTrackBottomLeft();
    this.reRenderTracker();
    this.isRenderTracker = true;
  }
  reRender() {
    this.reRenderMaterial();
    this.reRenderTracker();
  }
  reRenderMaterial() {
    const {
      instance,
      originScale = 1,
      scale = 1,
      x = 0,
      y = 0,
      offsetX = 0,
      offsetY = 0,
      width = 100,
      height = 100,
    } = this;
    instance.scale = originScale * scale;
    const scaleOffsetX = width * originScale - width * originScale * scale;
    const scaleOffsetY = height * originScale - height * originScale * scale;
    instance.x = x + offsetX + scaleOffsetX / 2;
    instance.y = y + offsetY + scaleOffsetY / 2;
  }
  reRenderTracker() {
    const {
      originScale = 1,
      scale = 1,
      x = 0,
      y = 0,
      width = 100,
      height = 100,
      offsetX = 0,
    } = this;
    const scaleOffsetX = width * originScale - width * originScale * scale;
    const scaleOffsetY = height * originScale - height * originScale * scale;
    // 改变物体缩放之后，x位置有一些偏移，可能跟初始的offsetX有关系
    this.trackerInstance.center.x = x + scaleOffsetX / 2 + offsetX * (1 - scale);
    this.trackerInstance.center.y = y + scaleOffsetY / 2;
    this.trackerInstance.center.scale = scale;
    this.trackerInstance.topLeft.x = x + scaleOffsetX / 2;
    this.trackerInstance.topLeft.y = y + scaleOffsetY / 2;
    this.trackerInstance.topRight.x = x - scaleOffsetX / 2;
    this.trackerInstance.topRight.y = y + scaleOffsetY / 2;
    this.trackerInstance.bottomLeft.x = x + scaleOffsetX / 2;
    this.trackerInstance.bottomLeft.y = y - scaleOffsetY / 2;
    this.trackerInstance.bottomRight.x = x - scaleOffsetX / 2;
    this.trackerInstance.bottomRight.y = y - scaleOffsetY / 2;
    // this.trackerContainer.removeChild(this.trackerInstance.frame)
  }
  drawDragArea() {
    const {
      x = 0,
      y = 0,
      height = 100,
      width = 100,
      scale = 1,
      offsetX = 0,
      originScale = 1,
    } = this;
    const shape = new window.createjs.Shape();
    const graphics = shape.graphics;
    shape.alpha = 0.1;
    graphics.beginFill("translate");
    // 这里太坑了，一定要先在0,0点画然后再移动到x,y坐标，就不会有偏差
    graphics.drawRect(0 + offsetX, 0, width * originScale, height * originScale);
    this.trackerContainer.addChild(shape);
    this.trackerInstance.center = shape;

    const scaleOffsetX = width * originScale - width * originScale * scale;
    const scaleOffsetY = height * originScale - height * originScale * scale;
    this.trackerInstance.center.x = x + scaleOffsetX / 2 + offsetX * (1 - scale);
    this.trackerInstance.center.y = y + scaleOffsetY / 2;
    this.trackerInstance.center.scale = scale;
    this.trackEvent(shape, ETrackDirection.CENTER);
  }

  drawTrackFrame() {
    return;
    // const { x = 0, y = 0, height = 100, width = 100, scale = 1, offsetX = 0, originScale = 1 } = this;
    // const shape = new window.createjs.Shape();
    // const graphics = shape.graphics;
    // graphics.beginStroke("#838788");
    // graphics.setStrokeStyle(2);
    // graphics.moveTo(offsetX + x, y);
    // graphics.lineTo(x + offsetX + width * originScale * scale, y);
    // graphics.lineTo(x + offsetX + width * originScale * scale, height * originScale * scale);
    // graphics.lineTo(x + offsetX, height * originScale * scale);
    // graphics.lineTo(x + offsetX, y);
    // this.trackerInstance.frame = shape
    // this.trackerContainer.addChild(shape);
  }

  drawTrackTopLeft() {
    const {
      x = 0,
      y = 0,
      height = 100,
      width = 100,
      scale = 1,
      offsetX = 0,
      originScale = 1,
    } = this;
    const shapeTopLeft = new window.createjs.Shape();
    const graphicsTopLeft = shapeTopLeft.graphics;
    graphicsTopLeft.beginFill("#ffffff").rect(0 + offsetX, 0, 10, 10);
    this.trackEvent(shapeTopLeft, ETrackDirection.TOPLEFT);
    this.trackerInstance.topLeft = shapeTopLeft;
    this.trackerContainer.addChild(shapeTopLeft);

    const scaleOffsetX = width * originScale - width * originScale * scale;
    const scaleOffsetY = height * originScale - height * originScale * scale;
    this.trackerInstance.topLeft.x = x + scaleOffsetX / 2;
    this.trackerInstance.topLeft.y = y + scaleOffsetY / 2;
  }

  drawTrackTopRight() {
    const {
      x = 0,
      y = 0,
      height = 100,
      width = 100,
      scale = 1,
      offsetX = 0,
      originScale = 1,
    } = this;
    const shapeTopRight = new window.createjs.Shape();
    const graphicsTopRight = shapeTopRight.graphics;
    graphicsTopRight.beginFill("#ffffff").rect(0 + offsetX + width * originScale - 10, 0, 10, 10);
    this.trackEvent(shapeTopRight, ETrackDirection.TOPRIGHT);
    this.trackerInstance.topRight = shapeTopRight;
    this.trackerContainer.addChild(shapeTopRight);

    const scaleOffsetX = width * originScale - width * originScale * scale;
    const scaleOffsetY = height * originScale - height * originScale * scale;
    this.trackerInstance.topRight.x = x - scaleOffsetX / 2;
    this.trackerInstance.topRight.y = y + scaleOffsetY / 2;
  }

  drawTrackBottomRight() {
    const {
      x = 0,
      y = 0,
      height = 100,
      width = 100,
      scale = 1,
      offsetX = 0,
      originScale = 1,
    } = this;
    const shapeBottomRight = new window.createjs.Shape();
    const graphicsBottomRight = shapeBottomRight.graphics;
    graphicsBottomRight
      .beginFill("#ffffff")
      .rect(0 + offsetX + width * originScale - 10, height * originScale - 10, 10, 10);
    this.trackEvent(shapeBottomRight, ETrackDirection.BOTTOMRIGHT);
    this.trackerInstance.bottomRight = shapeBottomRight;
    this.trackerContainer.addChild(shapeBottomRight);

    const scaleOffsetX = width * originScale - width * originScale * scale;
    const scaleOffsetY = height * originScale - height * originScale * scale;
    this.trackerInstance.bottomRight.x = x - scaleOffsetX / 2;
    this.trackerInstance.bottomRight.y = y - scaleOffsetY / 2;
  }

  drawTrackBottomLeft() {
    const {
      x = 0,
      y = 0,
      height = 100,
      width = 100,
      scale = 1,
      offsetX = 0,
      originScale = 1,
    } = this;
    const shapeBottomLeft = new window.createjs.Shape();
    const graphicsBottomLeft = shapeBottomLeft.graphics;
    graphicsBottomLeft.beginFill("#ffffff").rect(0 + offsetX, height * originScale - 10, 10, 10);
    this.trackEvent(shapeBottomLeft, ETrackDirection.BOTTOMLEFT);
    this.trackerInstance.bottomLeft = shapeBottomLeft;
    this.trackerContainer.addChild(shapeBottomLeft);
    const scaleOffsetX = width * originScale - width * originScale * scale;
    const scaleOffsetY = height * originScale - height * originScale * scale;
    this.trackerInstance.bottomLeft.x = x + scaleOffsetX / 2;
    this.trackerInstance.bottomLeft.y = y - scaleOffsetY / 2;
  }

  trackEvent(shape: any, direction: ETrackDirection) {
    let screenOffsetX = 0;
    let screenOffsetY = 0;
    let mouseDownX = 0;
    let mouseDownY = 0;
    let originDistance = 0;
    let rate = this.scale || 1;
    let tempRate = rate;
    const mouseDown = () => {
      const { x = 0, y = 0 } = this;
      screenOffsetX = this.stage.mouseX - shape.graphics.command.x - x;
      screenOffsetY = this.stage.mouseY - shape.graphics.command.y - y;
      mouseDownX = this.stage.mouseX;
      mouseDownY = this.stage.mouseY;
      rate = this.scale || 1;
      tempRate = rate;
      document.addEventListener("mousemove", mouseMove);
      document.addEventListener("mouseup", mouseUp);
      const { width = 100, height = 100, originScale = 1 } = this;
      originDistance = Math.sqrt(
        Math.pow((width * originScale) / 2, 2) + Math.pow((height * originScale) / 2, 2),
      );
    };

    const mouseMove = () => {
      if (
        direction === ETrackDirection.TOPLEFT ||
        direction === ETrackDirection.TOPRIGHT ||
        direction === ETrackDirection.BOTTOMLEFT ||
        direction === ETrackDirection.BOTTOMRIGHT
      ) {
        let currentMouseDownX = 0;
        let currentMouseDownY = 0;
        let dirGrow;
        if (direction === ETrackDirection.TOPLEFT || direction === ETrackDirection.BOTTOMLEFT) {
          currentMouseDownX = this.stage.mouseX - mouseDownX;
          currentMouseDownY = this.stage.mouseY - mouseDownY;
          dirGrow = currentMouseDownX > 0 ? 1 : -1;
        } else {
          currentMouseDownX = this.stage.mouseX - mouseDownX;
          currentMouseDownY = Math.abs(this.stage.mouseY - mouseDownY);
          dirGrow = currentMouseDownX > 0 ? -1 : 1;
        }
        const distance = Math.sqrt(
          currentMouseDownX * currentMouseDownX + currentMouseDownY * currentMouseDownY,
        );
        rate = tempRate - (distance / originDistance) * dirGrow;
        if (rate > 1) {
          rate = 1;
        } else if (rate < 0.1) {
          rate = 0.1;
        }
        // 重绘当前stage， 发消息给其他图层
      } else if (direction === ETrackDirection.CENTER) {
        const { offsetX = 0, offsetY = 0 } = this;
        this.x = this.stage.mouseX - screenOffsetX - offsetX;
        this.y = this.stage.mouseY - screenOffsetY - offsetY;
      }
      this.scale = rate;
      this.reRender();
    };
    const mouseUp = () => {
      this.x && this.dispatch(setX(this.x));
      this.y && this.dispatch(setY(this.y));
      this.scale && this.dispatch(setScale(this.scale));
      if (this.x || this.y || this.scale) {
        this.dispatch(
          setDigitalManPositionAndScale({
            x: this.x,
            y: this.y,
            scale: this.scale,
          }),
        );
      }
      document.removeEventListener("mousemove", mouseMove);
      document.removeEventListener("mouseup", mouseUp);
    };
    shape.addEventListener("mousedown", mouseDown);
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
  destroy() {
    this.isDestroyed = true;
    this.bindEventFun && this.instance.removeEventListener("click", this.bindEventFun);
    this.container.removeChild(this.instance);
    this.trackerContainer.removeChild(this.trackerInstance.center);
    this.trackerContainer.removeChild(this.trackerInstance.topLeft);
    this.trackerContainer.removeChild(this.trackerInstance.topRight);
    this.trackerContainer.removeChild(this.trackerInstance.bottomLeft);
    this.trackerContainer.removeChild(this.trackerInstance.bottomRight);
  }
}

export default DigitalMan;
