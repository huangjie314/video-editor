import { textConfig } from "src/config/material";
import { setSelectInstance } from "src/store/modules/player";
import { IFontEffect, ITextTween } from "src/types/api";
import {
  ERequestNeedMaterialType,
  ETextAlign,
  ETextEnterAnimationType,
  ETextOutAnimationType,
} from "src/types/enum";
import {
  EMaterialType,
  IEnterAnimationInfo,
  IOutAnimationInfo,
  IText,
} from "src/types/materialType";
import { IRateType } from "src/types/playerInfo";
import AnimationManage from "../animation/animationManage";
import MaterialBase from "./materialBase";
import { getFontPackage, loadFont } from "src/utils/loadFont";
import PubSub from "pubsub-js";

class TextMaterial extends MaterialBase {
  currentRate: IRateType;
  content = "";
  color = "#000";
  fontName;
  customFontId: number;
  fontSize: number;
  bindEventFun: any;
  isBold = false;
  isItalics = false;
  lineHeight: number; // 行高
  lineSpacing: number;
  letterSpacing: number; // 字距
  alpha = 1;
  id = 0;
  textAlign: ETextAlign;
  constructor(
    text: IText,
    dispatch: any,
    currentRate: IRateType,
    container: any,
    trackerContainer: any,
    stage: any,
  ) {
    super(text, dispatch, container, trackerContainer, stage);
    const {
      textContent = textConfig.textContent,
      color = textConfig.color,
      fontName = textConfig.fontName,
      customFontId = textConfig.customFontId,
      fontSize = textConfig.fontSize,
      textAlign = textConfig.textAlign,
      lineHeight = textConfig.lineHeight,
      lineSpacing = textConfig.lineSpacing,
      letterSpacing = textConfig.letterSpacing,
      id = 0,
      isBold = textConfig.isBold,
      isItalics = textConfig.isItalics,
      alpha = textConfig.alpha,
      scale = textConfig.scale,
      x = textConfig.x,
      y = textConfig.y,
      uuid,
      fontEffectStyleList = [],
    } = text;
    this.currentRate = currentRate;
    this.content = textContent;
    this.color = color;
    this.fontName = fontName;
    this.customFontId = customFontId;
    this.fontSize = fontSize;
    this.textAlign = textAlign;
    this.id = id;
    this.isBold = isBold;
    this.isItalics = isItalics;
    this.lineHeight = lineHeight;
    this.lineSpacing = lineSpacing;
    this.letterSpacing = letterSpacing;
    this.alpha = alpha;
    this.scale = scale;
    this.x = x!;
    this.y = y!;
    this.uuid = uuid;
    fontEffectStyleList &&
      fontEffectStyleList.forEach(item => {
        if (item.nodeType === 0) {
          this.enterAnimationInfo = {
            type: ETextEnterAnimationType[item.effect as ETextEnterAnimationType],
            beginTime: item.timePoint,
            duration: item.duration,
            isPlayed: false,
          };
        } else {
          this.outAnimationInfo = {
            type: ETextOutAnimationType[item.effect as ETextOutAnimationType],
            beginTime: item.timePoint,
            duration: item.duration,
            isPlayed: false,
          };
        }
      });
    // 通过setCustomFontId去装载字体库
    this.setCustomFontId(customFontId);
    this.setType("text");
    this.setName("花字");
    this.setIsControl(true);
  }
  init() {
    this.maxScale = Infinity;
    this.minScale = 0.5;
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
    // 拖拽缩放,先确定下来宽高，然后计算出fontSize
    this.width -= deltaOffsetX;
    this.height -= deltaOffsetY;
    this.calculateFontSize();
  }
  calculateFontSize() {
    const { lines } = this.instance.getMetrics();
    const totalLineSpacing = lines.length * this.lineSpacing;
    const visualHeight = this.height;
    const newFontSize = Math.floor((visualHeight - totalLineSpacing) / lines.length);
    this.setFontSize(newFontSize);
    PubSub.publish("fontProperyChange", {
      fontSize: newFontSize,
    });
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
  setContent(content: string) {
    this.content = content;
    this.instance.text = content;
    const { width, height } = this.instance.getBounds();
    this.setWidth(width);
    this.setHeight(height);
    this.reRender();
  }
  setWidth(value: number) {
    const prevWidth = this.width;
    const delta = prevWidth - value;
    this.width = value;
    this.setX(this.x + (delta * this.scale) / 2);
  }
  setItalics(isItalics: boolean) {
    this.isItalics = isItalics;
    this.setFont();
  }
  setBold(isBold: boolean) {
    this.isBold = isBold;
    this.setFont();
  }
  setFontSize(value: number) {
    this.fontSize = value;
    this.setFont();
    this.setLineHeight(value + this.lineSpacing);
  }
  setCustomFontId(fontId: number) {
    this.customFontId = fontId;
    getFontPackage().then(pkg => {
      // customFontId找不到的话，默认使用字体包的第一个元素
      const find = pkg.find(item => item.id === fontId) || pkg[0];
      if (find && find.url) {
        loadFont(find.label, find.url);
        this.customFontId = find.id;
        this.setFontName(find.label);
      }
    });
  }
  setFontName(fontName: string) {
    this.fontName = fontName;
    this.setFont();
  }
  setColor(color: string) {
    this.color = color;
    this.instance.color = color;
  }
  setLetterSpacing(letterSpacing: number) {
    this.letterSpacing = letterSpacing;
  }
  setLineSpacing(value: number) {
    this.lineSpacing = value;
    this.setLineHeight(value + this.fontSize);
  }
  setLineHeight(value: number) {
    this.lineHeight = value;
    this.instance.lineHeight = value;
    this.reRender();
  }
  setTextAlign(textAlign: ETextAlign) {
    this.textAlign = textAlign;
    this.refreshRender();
  }
  getFont(): string {
    const fontStyle = [
      this.isBold ? "bold" : "",
      this.isItalics ? "italic " : "",
      this.fontSize + "px",
      this.fontName,
    ].join(" ");
    return fontStyle;
  }
  setFont() {
    this.instance.font = this.getFont();
  }
  refreshRender() {
    const { container, instance } = this;
    container.removeChild(instance);
  }
  render() {
    if (this.isDestroyed) {
      return;
    }
    const { content, color, container } = this;
    const text = new createjs.Text(content, this.getFont(), color);
    text.type = this.type;
    text.name = this.name;
    text.lineHeight = this.lineHeight;
    const { width, height } = text.getBounds();
    this.width = width;
    this.height = height;
    if (this.x === null) {
      this.x = (this.currentRate.width - width) / 2;
      this.y = (this.currentRate.height - height) / 2;
    }
    const { x, y } = this.getDisplayObjectCoordinate();
    text.alpha = this.alpha;
    text.x = x;
    text.y = y;
    text.letterSpacing = this.letterSpacing;
    this.setInstance(text);
    this.setHitArea();
    container.addChild(text);
    this.bindEventFun = this.handleDigitalManClick.bind(this);
    text.addEventListener("click", this.bindEventFun);
  }
  getRect() {
    const { width, height } = this.instance.getBounds();
    return {
      x: this.x,
      y: this.y,
      width: width,
      height: height,
    };
  }
  renderUINode() {
    const { x, y } = this.getDisplayObjectCoordinate();
    this.instance.x = x;
    this.instance.y = y;
    this.updateHitArea();
  }
  setEnterAnimationInfo(animationInfo: IEnterAnimationInfo): void {
    console.log("setEnterAnimationInfo", animationInfo);
    super.setEnterAnimationInfo(animationInfo);
    if (!animationInfo.type) {
      return;
    }
    AnimationManage.getInstance().scatteredAnimation(animationInfo, this, 1, 0);
  }
  setOutAnimationInfo(animationInfo: IOutAnimationInfo): void {
    console.log("setOutAnimationInfo", animationInfo);
    super.setOutAnimationInfo(animationInfo);
    if (!animationInfo.type) {
      return;
    }
    AnimationManage.getInstance().scatteredAnimation(animationInfo, this, 1, 0);
  }
  attributeChange() {
    this.dispatch(
      setSelectInstance({
        type: EMaterialType.TEXT,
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
        type: EMaterialType.TEXT,
        value: this,
      }),
    );
  }
  sendData(): IFontEffect {
    const {
      color, //字体颜色
      // fontEffectStyleList: ITextTween[]	//花字特效列表
      fontName,
      fontSize,
      id: fontStyleId, //花字id
      // fontStyleList?: string[]	//字体风格
      isBold,
      isItalics,
      textAlign,
      alpha: opacity,
      scale,
      // textAlign?: string //文本对齐方式
      content: textContent,
      x,
      y,
      enterAnimationInfo,
      outAnimationInfo,
    } = this;
    const fontEffectStyleList: ITextTween[] = [];

    if (enterAnimationInfo && enterAnimationInfo.type) {
      fontEffectStyleList.push({
        duration: enterAnimationInfo.duration,
        nodeType: 0,
        effect: enterAnimationInfo.type,
        timePoint: enterAnimationInfo.beginTime,
      });
    }

    if (outAnimationInfo && outAnimationInfo.type) {
      fontEffectStyleList.push({
        duration: outAnimationInfo.duration,
        nodeType: 1,
        effect: outAnimationInfo.type,
        timePoint: outAnimationInfo.beginTime,
      });
    }

    return {
      color, //字体颜色
      fontEffectStyleList, //花字特效列表
      customFontId: this.customFontId,
      fontName,
      fontSize: fontSize,
      fontStyleId, //花字id
      // fontStyleList?: string[]	//字体风格
      bold: isBold ? 1 : 0,
      italics: isItalics ? 1 : 0,
      letterSpacing: this.letterSpacing, //字距
      lineHeight: this.lineHeight, // 行高
      lineSpacing: this.lineSpacing,
      opacity,
      scale,
      textAlign, //文本对齐方式
      textContent,
      x,
      y,
      leftMargin: x,
      topMargin: y,
      materialType: ERequestNeedMaterialType.TEXT,
    };
  }
  destroy() {
    super.destroy();
    this.bindEventFun && this.instance.removeEventListener("click", this.bindEventFun);
    PubSub.publish("hidePropertyPanel");
  }
}

export default TextMaterial;
