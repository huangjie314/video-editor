import { ETextAlign } from "src/types/enum";

export const textConfig = {
  customFontId: 0,
  fontName: "楷体",
  fontSize: 40,
  color: "#000",
  textContent: "默认文字",
  lineHeight: 40,
  lineSpacing: 0,
  letterSpacing: 0,
  textAlign: ETextAlign.CENTER,
  bold: false,
  italics: false,
  alpha: 1,
  scale: 1,
  x: null,
  y: null,
  degree: 0,
};

export const MAX__FONTEFFECT = 10;
export const MAX__STICKER = 10;

// 阈值
export const THRESHOLD = {
  FONTSIZE: [0, 100],
  FONT_ANIMATION_BEGINTIME: [0, 600],
  FONT_ANIMATION_DURATION: [0, 30],
  SCALE: [0, 200],
};
