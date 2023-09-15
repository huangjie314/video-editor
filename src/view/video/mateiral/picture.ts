import { setSelectInstance } from "src/store/modules/player";
import { IStickerList } from "src/types/api";
import { EMaterialType, IPicture } from "src/types/materialType";
import { IRateType } from "src/types/playerInfo";
import MaterialBase from "./materialBase";
import PubSub from "pubsub-js";
import { createImage } from "src/utils/url";
import { ERequestNeedMaterialType } from "src/types/enum";

/**
 * 对于displayObject的变形，前端交互总是基于元素的中心点去旋转和缩放的。
 * 但是阿里云那边的缩放是基于元素的左上角去缩放的
 * 所以需要前端计算出元素缩放后的x,y传给后端
 * this.x this.y 表示元素在视觉上的坐标
 *
 * ！！阿里云目前只支持贴纸旋转[90, 180, 270];
 */

export const support = [0, 90, 180, 270, 360];

class Picture extends MaterialBase {
  currentRate: IRateType;
  url: string;
  bindEventFun: any;
  alpha: number;
  id: number;
  constructor(
    picture: IPicture,
    dispatch: any,
    currentRate: IRateType,
    container: any,
    stage: any,
  ) {
    super(picture, dispatch, container, stage);
    this.currentRate = currentRate;
    const { url = "", id = 0, x, y, alpha = 1, degree = 0 } = picture;
    this.url = url;
    this.id = id;
    this.x = x!;
    this.y = y!;
    this.alpha = alpha;
    this.setType("sticker");
    this.setName("贴纸");
    this.degree = degree;
    this.canRotate = true;
  }
  async init() {
    super.init();
    this.offsetX = 0;
    this.offsetY = 0;
    this.maxScale = Infinity;
    this.minScale = 0.5;
    this.setIsControl(true);
    await this.render();
  }
  render() {
    if (this.isDestroyed) {
      return;
    }
    return new Promise((resolve, reject) => {
      const { url, originScale = 1, scale } = this;
      const image = createImage(url, true);
      const bitmap = new createjs.Bitmap(image);
      image.onload = () => {
        bitmap.type = this.type;
        bitmap.name = this.name;
        this.width = image.width;
        this.height = image.height;
        this.x = this.x === undefined ? (this.currentRate.width - this.width) / 2 : this.x;
        this.y = this.y === undefined ? (this.currentRate.height - this.height) / 2 : this.y;
        bitmap.regX = image.width / 2;
        bitmap.regY = image.height / 2;
        bitmap.x = this.x + bitmap.regX * scale;
        bitmap.y = this.y + bitmap.regY * scale;
        bitmap.rotation = this.degree;
        bitmap.scale = originScale * scale;
        resolve("loaded");
        this.bindEventFun = this.handleDigitalManClick.bind(this);
        bitmap.addEventListener("click", this.bindEventFun);
        this.setHitArea();
      };
      this.container.addChild(bitmap);
      this.setInstance(bitmap);
      image.onerror = reject;
    });
  }
  renderUINode() {
    const { originScale = 1, scale = 1 } = this;
    const { regX, regY, degree } = this.getDegree();
    const { x, y } = this.getDisplayObjectCoordinate();
    this.instance.scale = originScale * scale;
    this.instance.x = x + regX;
    this.instance.y = y + regY;
    this.instance.rotation = degree;
    this.updateHitArea();
  }
  getDisplayObjectCoordinate() {
    return {
      x: this.x,
      y: this.y,
    };
  }
  setDegree(deg: number) {
    this.degree = deg === 360 ? 0 : deg;
    this.reRender();
  }
  setScale(value: number) {
    const prevScale = this.scale;
    super.setScale(value);
    const deltaScale = prevScale * 100 - value * 100;
    const deltaOffsetX = (this.width * deltaScale) / 100;
    const deltaOffsetY = (this.height * deltaScale) / 100;

    this.x += Math.round(this.offsetX + deltaOffsetX / 2);
    this.y += Math.round(this.offsetY + deltaOffsetY / 2);
    this.reRender();
  }
  setX(value: number) {
    super.setX(value);
    this.reRender();
  }
  setY(value: number) {
    super.setY(value);
    this.reRender();
  }
  setOpacity(value: number) {
    this.alpha = value;
    this.instance.alpha = value;
  }
  attributeChange() {
    let deg = this.degree!;
    // 矫正贴纸旋转角度
    for (let i = 0; i < support.length; i++) {
      if (support[i] > deg) {
        const prevDelta = deg - support[i - 1];
        const nextDelta = support[i] - deg;
        if (prevDelta > nextDelta) {
          deg += nextDelta;
        } else {
          deg -= prevDelta;
        }
        this.setDegree(deg);
        break;
      }
    }
    this.dispatch(
      setSelectInstance({
        type: EMaterialType.PICTURE,
        value: this,
      }),
    );
  }
  handleDigitalManClick() {
    if (this.isDestroyed) {
      return;
    }
    this.dispatch(
      setSelectInstance({
        type: EMaterialType.PICTURE,
        value: this,
      }),
    );
  }
  sendData(): IStickerList {
    const { x = 0, y = 0, scale = 1, alpha, url, id } = this;
    return {
      opacity: alpha,
      scale,
      stickerId: id,
      stickerUrl: url,
      x,
      y,
      leftMargin: x,
      topMargin: y,
      materialType: ERequestNeedMaterialType.STICKER,
      degree: this.degree!,
    };
  }
  destroy() {
    super.destroy();
    this.bindEventFun && this.instance.removeEventListener("click", this.bindEventFun);
    PubSub.publish("hidePropertyPanel");
  }
}

export default Picture;
