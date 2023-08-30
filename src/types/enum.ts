export enum EContentType {
  /** 背景图 */
  IMAGE = 0,
  /** 背景视频 */
  VIDEO = 1,
  /** 背景音乐 */
  MUSIC = 2,
  /** 音频 */
  AUDIO = 3,
  /** 颜色 */
  COLOR = 4,
  /** 遮罩背景 */
  MASKBG = 5,
  /** 花字 */
  FONTEFFECT = 6,
  /** 贴纸 */
  STICKER = 7,
  /** 花字动画 */
  FONT_ANIMATION = 8,
  /** 字体包 */
  FONT_PACKAGE = 9,
}

export enum EPlatform {
  /** app */
  APP = 1,
  /** 小程序 */
  MINIP = 2,
  /** pc */
  PC = 3,
  /** h5 */
  H5 = 4,
}

export enum EDriveMode {
  /** 文本驱动 */
  TEXT = 0,
  /** 音频驱动 */
  AUDIO = 1,
}

export enum ESubtitlesMode {
  /** 开启字幕 */
  OPENTEXTD = 1,
  /** 不开启字幕 */
  NOTOPENTEXT = 2,
}

export enum EPicRule {
  /** 横图 */
  Horizontal = "0",
  /** 竖图 */
  Vertical = "1",
}

export enum EEquity {
  ON = 1,
  OFF = 2,
}

export enum EVideoStatus {
  /** 合成中 */
  PENDING = 0,
  /** 合成成功 */
  SUCCESS = 1,
  /** 合成失败 */
  FAILURE = 2,
}

export enum ETextEnterAnimationType {
  typewriter1_in = "typewriter1_in", // 打字机
  wave_in = "wave_in", // 波浪弹出
  blur_in = "blur_in", // 模糊
  // TEXTERASETOPIN = "TEXTERASETOPIN", // 文字擦除显示上
  // TEXTERASEBOTTOMIN = "TEXTERASEBOTTOMIN", // 文字擦除显示下
  scroll_left_in = "scroll_left_in", // 文字擦除显示左
  scroll_right_in = "scroll_right_in", // 文字擦除显示右
}
export enum ETextOutAnimationType {
  typewriter1_out = "typewriter1_out", // 打字机
  wave_out = "wave_out", // 波浪弹出
  blur_out = "blur_out", // 模糊
  // TEXTERASETOPOUT = "TEXTERASETOPOUT", // 文字擦除显示上
  // TEXTERASEBOTTOMOUT = "TEXTERASEBOTTOMOUT", // 文字擦除显示下
  scroll_left_out = "scroll_left_out", // 文字擦除显示左
  scroll_right_out = "scroll_right_out", // 文字擦除显示右
}
export enum EMaskType {
  DEFAULT,
  CIRCLE,
  SQUARE,
}

export enum EEditState {
  EDIT, // 编辑状态
  TEMPLATE, // 模板状态
}

export enum ETextAlign {
  LEFT = "left",
  RIGHT = "right",
  CENTER = "center",
}

// 发送请求需要的material types
export enum ERequestNeedMaterialType {
  TEXT = 1,
  STICKER = 2,
}
