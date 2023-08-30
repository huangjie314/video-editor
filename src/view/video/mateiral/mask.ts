import { setSelectInstance } from "src/store/modules/player";
import { EMaskType } from "src/types/enum";
import { EMaterialType, IMask, TViewMaterial } from "src/types/materialType";
import MaterialBase from "./materialBase";

class Mask extends MaterialBase {
  bindEventFun: any;
  radius = 200;
  maskImg: any;
  parent: MaterialBase;
  maskType: EMaskType = EMaskType.DEFAULT;
  constructor(
    material: TViewMaterial,
    dispatch: any,
    container: any,
    trackerContainer: any,
    maskImg: any,
    parent: MaterialBase,
    stage: any,
  ) {
    const { x = 0, y = 0, scale = 1 } = material;
    const maskData: IMask = {
      x,
      y,
      scale,
      width: 400,
      height: 400,
      isControl: true,
    };
    super(maskData, dispatch, container, trackerContainer, stage);
    this.type = "digitialman-mask";
    this.name = "数字人遮罩";
    this.maskImg = maskImg;
    this.parent = parent;
  }
  async init() {
    super.init();
    const { offsetX = 0, offsetY = 0, originScale = 1 } = this.materialData;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
    this.originScale = originScale;
  }

  render() {
    super.render();
    if (this.isDestroyed) {
      return;
    }
    this.drawMask(this.maskImg);
    if (this.maskType !== EMaskType.DEFAULT) {
      this.trackerTool?.render();
    }
  }
  reRender() {
    super.reRender();
    this.reRenderMask();
    if (this.maskType !== EMaskType.DEFAULT) {
      this.trackerTool?.reRenderTracker();
    }
  }
  reRenderMask() {
    const { scale, x, y } = this.parent.getPosAndScale();
    const { height, width, offsetX, offsetY, originScale } = this.parent;
    if (this.maskType === EMaskType.DEFAULT) {
      const scaleOffsetX = width * originScale - width * originScale * scale;
      const scaleOffsetY = height * originScale - height * originScale * scale;
      this.instance.scale = scale;
      this.instance.x = x + scaleOffsetX / 2 + offsetX * (1 - scale);
      this.instance.y = y + scaleOffsetY / 2 + offsetY * (1 - scale);
    } else if (this.maskType === EMaskType.CIRCLE) {
      const { scale } = this.parent.getPosAndScale();
      this.instance.scale = this.scale * scale;
      this.instance.x = this.x + this.radius;
      this.instance.y = this.y + this.radius;
    }
  }
  drawMask(img: HTMLImageElement) {
    if (this.maskType === EMaskType.DEFAULT) {
      this.drawDigitalManMask(img);
    } else if (this.maskType === EMaskType.CIRCLE) {
      this.drawCircleMask(img);
    }
  }

  // 没有遮罩就以数字人为遮罩
  drawDigitalManMask(img: HTMLImageElement) {
    const { height, width, offsetX, offsetY, originScale } = this.parent;
    const { x, y, scale } = this.parent.getPosAndScale();
    const shape = new window.createjs.Shape();
    const graphics = shape.graphics;
    graphics
      .beginStroke("red")
      .beginBitmapFill(img)
      .drawRect(0 + offsetX, 0 + offsetY, width * originScale, height * originScale);
    const scaleOffsetX = width * originScale - width * originScale * scale;
    const scaleOffsetY = height * originScale - height * originScale * scale;
    shape.x = x + scaleOffsetX / 2 + offsetX * (1 - scale);
    shape.y = y + scaleOffsetY / 2;
    shape.scale = scale;
    this.setInstance(shape);
    this.x = x;
    this.y = y;
    this.scale = scale;
  }

  drawCircleMask(img: HTMLImageElement) {
    const { offsetX = 0, originScale = 1, width, height } = this.parent;
    const { x = 0, y = 0, scale } = this.parent.getPosAndScale();
    const maskShapeX = offsetX + x + (width * originScale) / 2;
    const maskShapeY = y + (height * originScale) / 2;
    this.offsetX = maskShapeX;
    this.offsetY = maskShapeY;
    const maskShape = new window.createjs.Shape();
    maskShape.graphics = new window.createjs.Graphics()
      .beginStroke("red")
      .beginBitmapFill(img)
      .drawCircle(0, 0, this.radius);
    maskShape.x = maskShapeX;
    maskShape.y = maskShapeY;
    maskShape.scale = scale;
    this.setInstance(maskShape);
    this.scale = 1;
    this.x = maskShapeX - this.radius;
    this.y = maskShapeY - this.radius;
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
  sendData() {
    return {};
  }
  destroy() {
    super.destroy();
    this.bindEventFun && this.instance.removeEventListener("click", this.bindEventFun);
  }
}

export default Mask;
