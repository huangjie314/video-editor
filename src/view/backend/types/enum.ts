export enum EAliTaskType {
  /** 提取脚本 */
  EXTRACT_SCRIPT = 0,
  /** 字幕擦除 */
  ERASE = 1,
  /** 视频拆条 */
  SLICE = 2,
  /** 视频画面识别 */
  SCREEN_RECOG = 3,
  /** 视频打标 */
  MARK = 4,
  /** 视频裁剪 */
  CROP = 6,
  /** 画面视频+视频打标 */
  SCREEN_RECOG_MARK = 8,
}
