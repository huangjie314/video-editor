import { ETextEnterAnimationType, ETextOutAnimationType } from "src/types/enum";
import TextMaterial from "../mateiral/text";
// import { eraseBottom, eraseLeft, eraseRight, eraseTop, spring } from "./common";
import {
  textBlurFadeIn,
  textBlurFadeOut,
  textEraseLeftIn,
  textEraseLeftOut,
  textEraseRightIn,
  textEraseRightOut,
  textTypeWriterIn,
  textTypeWriterOut,
  textWavyPopIn,
  textWavyPopOut,
} from "./text";
// const commonAnimation = {
//   // WAVYPOP: "WAVYPOP", // 波浪弹出
//   ERASETOP: eraseTop, // 擦除显示上
//   ERASEBOTTOM: eraseBottom, // 擦除显示下
//   ERASELEFT: eraseLeft, // 擦除显示左
//   ERASERIGHT: eraseRight, // 擦除显示右
//   SPRING: spring, // 弹簧
// };
const textAnimation = {
  typewriter1_in: textTypeWriterIn, // 入场打字机
  typewriter1_out: textTypeWriterOut, // 出场打字机
  wave_in: textWavyPopIn, // 入场波浪弹出
  wave_out: textWavyPopOut, // 出场波浪弹出
  blur_in: textBlurFadeIn, // 模糊入场
  blur_out: textBlurFadeOut, // 模糊出场
  // TEXTERASETOPIN: textEraseTopIn, // 文字擦除显示上
  // TEXTERASETOPOUT: textEraseTopOut, // 文字擦除显示上
  // TEXTERASEBOTTOMIN: textEraseBottomIn, // 文字擦除显示下
  // TEXTERASEBOTTOMOUT: textEraseBottomOut, // 文字擦除显示下
  scroll_left_in: textEraseLeftIn, // 文字擦除显示左
  scroll_left_out: textEraseLeftOut, // 文字擦除显示左
  scroll_right_in: textEraseRightIn, // 文字擦除显示右
  scroll_right_out: textEraseRightOut, // 文字擦除显示右
};
export const textAnimationFactory = (
  type: ETextEnterAnimationType | ETextOutAnimationType,
  material: TextMaterial,
  duration: number,
  timeScale = 1,
  pos = 0,
  cb: () => void = () => {},
) => {
  if (duration === 0) {
    return;
  }
  if (createjs.Tween.hasActiveTweens(material.getInstance())) {
    // 如果存在进行中的动画
    return;
  }
  textAnimation[type] && textAnimation[type](material, duration * 1000, timeScale, pos, cb);
};

// export const commonAnimationFactory = (
//   type: ECommonAnimationType,
//   material: MaterialBase,
//   duration: number,
//   timeScale = 1,
//   pos = 0,
//   cb: () => void = () => { },
// ) => {
//   commonAnimation[type] && commonAnimation[type](material, duration, timeScale, pos, cb)
// };
