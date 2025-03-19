// 开启状态
export const OPEN_STATUS_ENUM = {
  OPEN: 0,
  CLOSE: 1,
};
export const OPEN_STATUS_LIST = [
  { value: OPEN_STATUS_ENUM.OPEN, label: "启用" },
  { value: OPEN_STATUS_ENUM.CLOSE, label: "暂停" },
];

// 系统模板 - 素材抓取状态
export const MATERIAL_GRAB_STATUS_LIST = [
  { label: "未完成", value: 0 },
  { label: "已完成", value: 1 },
];

// 标注状态
export const MARK_STATUS_ENUM = {
  /** 未完成 */
  NO_FINISH: 0,
  /** 完成 */
  FINISH: 1,
};

// 模板审核状态
export const TMPL_AUDIT_STATUS_ENUM = {
  /** 待审核 */
  WAIT: 0,
  /** 通过 */
  PASS: 1,
  /** 不通过 */
  NO_PASS: 2,
};

// 标注状态
export const MARK_STATUS_LIST = [
  { label: "未完成", value: MARK_STATUS_ENUM.NO_FINISH },
  { label: "已完成", value: MARK_STATUS_ENUM.FINISH },
];

// 模板审核状态
export const TMPL_AUDIT_STATUS_LIST = [
  { label: "待审核", value: TMPL_AUDIT_STATUS_ENUM.WAIT },
  { label: "不通过", value: TMPL_AUDIT_STATUS_ENUM.NO_PASS },
  { label: "通过", value: TMPL_AUDIT_STATUS_ENUM.PASS },
];

// 素材类型
export const MATERIAL_TYPE_ENUM = {
  /** 视频 */
  VIDEO: 1,
  /** 图片 */
  PHOTO: 2,
  /** 贴纸 */
  STICKER: 3,
  /** 剪映贴纸 */
  CLIPSTICKER: 4,
};

export const MATERIAL_TYPE_LIST = [
  { value: MATERIAL_TYPE_ENUM.VIDEO, label: "视频" },
  { value: MATERIAL_TYPE_ENUM.PHOTO, label: "图片" },
  { value: MATERIAL_TYPE_ENUM.STICKER, label: "贴纸" },
  { value: MATERIAL_TYPE_ENUM.CLIPSTICKER, label: "剪映贴纸" },
];
