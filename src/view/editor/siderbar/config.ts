import type React from "react";
import lazyLoad from "src/router/lazyLoad";

export type TMenuItem = {
  key: string;
  label: string;
  element: React.ReactNode;
  cache?: boolean;
};

export const menuItems: TMenuItem[] = [
  {
    key: "digitalHuman",
    label: "数字人编辑",
    cache: true,
    element: lazyLoad(() => import("../digital-human")),
  },
  {
    key: "bgEdit",
    label: "背景编辑",
    cache: true,
    element: lazyLoad(() => import("../bg-edit")),
  },
  {
    key: "musicEdit",
    label: "配乐编辑",
    cache: true,
    element: lazyLoad(() => import("../music-edit")),
  },
  {
    key: "templateLib",
    label: "模板库",
    cache: true,
    element: lazyLoad(() => import("../template-lib")),
  },
  {
    key: "fonteffectLib",
    label: "花字库",
    cache: true,
    element: lazyLoad(() => import("../fonteffect-lib")),
  },
  {
    key: "stickerLib",
    label: "贴纸库",
    cache: true,
    element: lazyLoad(() => import("../sticker-lib")),
  },
  {
    key: "my",
    label: "我的",
    element: lazyLoad(() => import("../my")),
  },
];

export const STICKER_EDIT = "stickerEdit";
export const FONTEFFECT_EDIT = "fonteffectEdit";
export const SHOW = "show";
export const HIDE = "hide";

export const propertyMenuItemsMap = {
  // 贴纸编辑
  [STICKER_EDIT]: {
    key: STICKER_EDIT,
    label: "贴纸编辑",
    cache: true,
    element: lazyLoad(() => import("../sticker-lib/sticker-edit")),
  },
  // 花字编辑
  [FONTEFFECT_EDIT]: {
    key: FONTEFFECT_EDIT,
    label: "花字编辑",
    cache: true,
    element: lazyLoad(() => import("../fonteffect-lib/fonteffect-edit")),
  },
};

export const defaultMenuItem = menuItems[0];
