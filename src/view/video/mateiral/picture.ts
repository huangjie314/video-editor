import { setSelectInstance } from "src/store/modules/player";
import { IStickerList } from "src/types/api";
import { EMaterialType, IPicture } from "src/types/materialType";
import { IRateType } from "src/types/playerInfo";
import { getImageSize } from "src/utils/utils";
import MaterialBase from "./materialBase";
import PubSub from "pubsub-js";
import { createImage } from "src/utils/url";
import { ERequestNeedMaterialType } from "src/types/enum";

class Picture extends MaterialBase {
  currentRate: IRateType;
  url: string;
  bindEventFun: any;
  alpha = 1;
  id = 0;
  constructor(
    picture: IPicture,
    dispatch: any,
    currentRate: IRateType,
    container: any,
    trackerContainer: any,
    stage: any,
  ) {
    super(picture, dispatch, container, trackerContainer, stage);
    this.currentRate = currentRate;
    const { url = "", id = 0, x, y } = picture;
    this.url = url;
    this.id = id;
    this.x = x!;
    this.y = y!;
    this.setType("sticker");
    this.setName("贴纸");
  }
  async init() {
    super.init();
    const { width, height } = await getImageSize(this.url);
    this.width = width;
    this.height = height;
    this.offsetX = 0;
    this.offsetY = 0;
    this.x = this.x === undefined ? (this.currentRate.width - width) / 2 : this.x;
    this.y = this.y === undefined ? (this.currentRate.height - height) / 2 : this.y;
    this.maxScale = 2;
    this.minScale = 0.5;
    this.setIsControl(true);
  }
  getDisplayObjectCoordinate() {
    return {
      x: this.x,
      y: this.y,
    };
  }
  setScale(value: number) {
    const prevScale = this.scale;
    super.setScale(value);
    const deltaScale = prevScale - value;
    const deltaOffsetX = this.width * deltaScale;
    const deltaOffsetY = this.height * deltaScale;

    this.x += this.offsetX + deltaOffsetX / 2;
    this.y += this.offsetY + deltaOffsetY / 2;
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
  render() {
    if (this.isDestroyed) {
      return;
    }
    const { url, originScale = 1, scale } = this;
    const { x, y } = this.getDisplayObjectCoordinate();
    const image = createImage(url, true);
    const bitmap = new createjs.Bitmap(image);
    bitmap.scale = originScale * scale;
    bitmap.x = x;
    bitmap.y = y;
    bitmap.type = this.type;
    bitmap.name = this.name;
    this.setInstance(bitmap);
    this.container.addChild(bitmap);
    this.bindEventFun = this.handleDigitalManClick.bind(this);
    bitmap.addEventListener("click", this.bindEventFun);
  }
  attributeChange() {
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
    };
  }
  destroy() {
    super.destroy();
    this.bindEventFun && this.instance.removeEventListener("click", this.bindEventFun);
    PubSub.publish("hidePropertyPanel");
  }
}

export default Picture;
