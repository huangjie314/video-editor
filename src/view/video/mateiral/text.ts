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

/**
 *  ！！因为阿里云没有支持字体的scale接口，所以前端没有真正意义上用到scale效果，而是把scale转化为fontSize
 */

class TextMaterial extends MaterialBase {
  currentRate: IRateType;
  content: string;
  color: string;
  fontName;
  customFontId: number;
  fontSize: number;
  bindEventFun: any;
  bold: boolean;
  italics: boolean;
  lineHeight: number; // 行高
  lineSpacing: number;
  letterSpacing: number; // 字距
  alpha: number;
  id: number;
  textAlign: ETextAlign;
  constructor(text: IText, dispatch: any, currentRate: IRateType, container: any, stage: any) {
    super(text, dispatch, container, stage);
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
      bold = textConfig.bold,
      italics = textConfig.italics,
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
    this.bold = bold;
    this.italics = italics;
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
    this.canRotate = true;
    this.degree = text.degree || textConfig.degree;
  }
  init() {
    this.maxScale = Infinity;
    this.minScale = 0.5;
    this.render();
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
    const deltaScale = prevScale * 100 - value * 100;
    const deltaOffsetX = (this.width * deltaScale) / 100;
    const deltaOffsetY = (this.height * deltaScale) / 100;

    this.x += Math.round(this.offsetX + deltaOffsetX / 2);
    this.y += Math.round(this.offsetY + deltaOffsetY / 2);
    // 拖拽缩放,先确定下来宽高，然后计算出fontSize
    this.calculateFontSize(this.height * value);
  }
  calculateFontSize(visualHeight: number) {
    const { lines } = this.instance.getMetrics();
    const totalLineSpacing = lines.length * this.lineSpacing;
    const newFontSize = Math.round((visualHeight - totalLineSpacing) / lines.length);
    this.setFontSize(newFontSize);
  }
  setDegree(deg: number) {
    this.degree = deg;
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
    this.setX(this.x + delta / 2);
  }
  setItalics(bool: boolean) {
    this.italics = bool;
    this.setFont();
  }
  setBold(bool: boolean) {
    this.bold = bool;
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
      this.bold ? "bold" : "",
      this.italics ? "italic " : "",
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
    const text = new createjs.Text(this.content, this.getFont(), this.color);
    text.type = this.type;
    text.name = this.name;
    text.lineHeight = this.lineHeight;
    text.letterSpacing = this.letterSpacing;
    const { width, height } = text.getBounds();
    this.width = width;
    this.height = height;
    if (this.x === null) {
      this.x = (this.currentRate.width - width) / 2;
      this.y = (this.currentRate.height - height) / 2;
    }
    const { x, y } = this.getDisplayObjectCoordinate();
    text.regX = this.width / 2;
    text.regY = this.height / 2;
    text.x = x + text.regX;
    text.y = y + text.regY;
    text.rotation = this.degree;
    text.alpha = this.alpha;
    this.setInstance(text);
    this.setHitArea();
    this.container.addChild(text);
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
    const { regX, regY, degree } = this.getDegree();
    const { x, y } = this.getDisplayObjectCoordinate();
    this.instance.regX = regX;
    this.instance.regY = regY;
    this.instance.x = x + regX;
    this.instance.y = y + regY;
    this.instance.rotation = degree;
    this.updateHitArea();
  }
  updateHitArea() {
    if (!this.instance.hitArea) return;
    const { command } = this.instance.hitArea.graphics;
    const { width, height } = this.getRect();
    command.w = width;
    command.h = height;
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
      textAlign,
      alpha: opacity,
      scale,
      // textAlign?: string //文本对齐方式
      content: textContent,
      enterAnimationInfo,
      outAnimationInfo,
    } = this;
    const fontEffectStyleList: ITextTween[] = [];

    const { x, y, width, height } = this.getRect();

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
      bold: this.bold,
      italics: this.italics,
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
      degree: this.degree!,
      textContentWidth: width,
      textContentHeight: height,
    };
  }
  destroy() {
    super.destroy();
    this.bindEventFun && this.instance.removeEventListener("click", this.bindEventFun);
    PubSub.publish("hidePropertyPanel");
  }
}

export default TextMaterial;
