import { IEnterAnimationInfo, IOutAnimationInfo, TViewMaterial } from "src/types/materialType";
import { uuid as createUuid } from "src/utils/utils";
import TrackerTool from "./trackerTool";

abstract class MaterialBase {
  protected x: number;
  protected y: number;
  protected isControl: boolean; // 是否允许拖拽
  protected scale: number; // scale很重要，通过x + y + scale来确定元素的rect范围
  protected isVisible: boolean; // 是否可见
  public maxScale = 1;
  public minScale = 0.1;
  public offsetX = 0;
  public offsetY = 0;
  public originScale = 1;
  protected rotate: number;
  public width = 100;
  public height = 100;
  public container: any;
  public trackerContainer: any;
  public stage: any;
  public isDestroyed: boolean;
  public isRenderTracker: boolean;
  public dispatch: any;
  protected instance: any;
  protected trackerTool: TrackerTool | undefined;
  public materialData: TViewMaterial;
  protected enterAnimationInfo: IEnterAnimationInfo | undefined;
  protected outAnimationInfo: IOutAnimationInfo | undefined;
  public uuid: string;
  public type: unknown;
  public name: string | null;
  public selected: boolean;
  public canRotate: boolean;
  protected degree?: number;
  constructor(material: TViewMaterial, dispatch: any, container: any, stage?: any) {
    this.materialData = material;
    const {
      x = 0,
      y = 0,
      scale = 1,
      isControl = false,
      rotate = 0,
      width = 100,
      height = 100,
      uuid,
    } = material;
    this.isVisible = true;
    this.x = x;
    this.y = y;
    this.scale = scale;
    this.width = width;
    this.height = height;
    this.isControl = isControl;
    this.rotate = rotate;
    this.container = container;
    this.isDestroyed = false;
    this.isRenderTracker = false;
    this.stage = stage;
    this.dispatch = dispatch;
    this.uuid = uuid || createUuid(8, 16);
    this.trackerTool = new TrackerTool(this);
    this.type = null;
    this.name = null;
    this.canRotate = false;
    this.selected = false;
  }
  init() {}
  render() {}
  reRender() {
    this.renderUINode();
    this.trackerTool?.update();
  }
  renderUINode() {
    const { originScale = 1, scale = 1 } = this;
    const { x, y } = this.getDisplayObjectCoordinate();
    this.instance.scale = originScale * scale;
    this.instance.x = x;
    this.instance.y = y;
    this.updateHitArea();
  }
  updateHitArea() {
    if (!this.instance.hitArea) return;
    const { command } = this.instance.hitArea.graphics;
    command.w = this.width;
    command.h = this.height;
  }
  setDegree(deg: number) {
    this.degree = deg;
  }
  getDegree() {
    const { width, height } = this.getRect();
    const regX = width / 2;
    const regY = height / 2;
    return {
      degree: this.degree || 0,
      regX,
      regY,
    };
  }
  getScale() {
    return this.scale;
  }
  getScaleDiffValue() {
    return this.originScale - this.originScale * this.scale;
  }
  getDisplayObjectCoordinate() {
    const scaleDiffValue = this.getScaleDiffValue();
    const scaleOffsetX = this.width * scaleDiffValue;
    const scaleOffsetY = this.height * scaleDiffValue;

    return {
      x: this.x + this.offsetX + scaleOffsetX / 2,
      y: this.y + this.offsetY + scaleOffsetY / 2,
    };
  }
  /**
   * 由于EaseJS里的getBounds并非所有的displayObject都可以计算自己的边界，
   * 特意造了getRect方便业务使用, width,height的计算值考虑了scale
   * !!getRect表示displayObject在视觉上的范围
   * !!!切记，不要使用getRect返回的width去调用setWidth，不出意外会有意外（我猜的，还未求证)
   */
  getRect() {
    const scale = this.originScale * this.scale;
    return {
      x: this.x,
      y: this.y,
      width: this.width * scale,
      height: this.height * scale,
    };
  }
  getInstance() {
    return this.instance;
  }
  getEnterAnimationInfo() {
    return this.enterAnimationInfo;
  }
  getOutAnimationInfo() {
    return this.outAnimationInfo;
  }
  getIsControl() {
    return this.isControl;
  }
  getPosAndScale() {
    const { x, y, scale } = this;
    return {
      x,
      y,
      scale,
    };
  }
  isAnimateMaterial() {
    if (this.enterAnimationInfo || this.outAnimationInfo) {
      return true;
    }
    return false;
  }
  setHitArea() {
    if (!this.instance) return;
    const hitArea = new createjs.Shape();
    hitArea.graphics.beginFill("#FFF").drawRect(0, 0, this.width, this.height);
    this.instance.hitArea = hitArea;
  }
  setEnterAnimationInfo(enterAnimationInfo: IEnterAnimationInfo) {
    this.enterAnimationInfo = enterAnimationInfo;
  }
  setEnterAnimationIsplay(isPlayed: boolean) {
    if (this.enterAnimationInfo) {
      this.enterAnimationInfo = { ...this.enterAnimationInfo, isPlayed };
    }
  }
  setOutAnimationInfo(outAnimationInfo: IOutAnimationInfo) {
    this.outAnimationInfo = outAnimationInfo;
  }
  setOutAnimationIsplay(isPlayed: boolean) {
    if (this.outAnimationInfo) this.outAnimationInfo = { ...this.outAnimationInfo, isPlayed };
  }
  setInstance(instance: any) {
    this.instance = instance;
    instance.host = this;
  }
  setScale(value: number) {
    this.scale = value;
  }
  setX(value: number) {
    this.x = value;
  }
  setY(value: number) {
    this.y = value;
  }
  setWidth(value: number) {
    this.width = value;
  }
  setHeight(value: number) {
    this.height = value;
  }
  setName(name: string) {
    this.name = name;
  }
  setType(type: string) {
    this.type = type;
  }
  setIsControl(bool: boolean) {
    this.isControl = bool;
  }
  setSelected(bool: boolean) {
    this.selected = bool;
    this.instance.cursor = bool ? "move" : "null";
    if (bool) {
      this.trackerTool?.render();
    } else {
      this.trackerTool?.hide();
    }
  }
  attributeChange() {}
  update() {
    this.reRender();
  }
  destroy() {
    this.isDestroyed = true;
    this.container && this.container.removeChild(this.instance);
    this.trackerTool?.destroy();
  }
}

export default MaterialBase;
