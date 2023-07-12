export enum EContentType {
  /** 背景图 */
  IMAGE,
  /** 背景视频 */
  VIDEO,
  /** 背景音乐 */
  MUSIC,
  /** 音频 */
  AUDIO,
  /** 颜色 */
  COLOR,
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
