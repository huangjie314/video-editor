import { fetchCommonMaterialList } from "src/api/material";
import { EContentType } from "src/types/enum";

const fontCache: Record<string, string> = {};

export async function loadFont(fontName: string, fontUrl: string) {
  if (fontCache[fontName]) {
    return;
  }
  const font = new FontFace(fontName, `url(${fontUrl})`);
  await font.load();
  document.fonts.add(font);
  fontCache[fontName] = fontUrl;
}

export type TFontPkg = {
  id: number;
  value: number;
  label: string;
  url: string;
};

let pkgList: TFontPkg[] = [];

let _resolve: (val: TFontPkg[]) => void;
let _request_done = false;

export const requestFontPackage = () => {
  return fetchCommonMaterialList({
    page: 1,
    size: 50,
    contentType: EContentType.FONT_PACKAGE,
  }).then(res => {
    pkgList = (res?.rows || []).map(item => ({
      id: item.id,
      value: item.id,
      label: item.contentName,
      url: item.contentUrl,
    }));

    if (_resolve) {
      _resolve(pkgList);
    }

    _request_done = true;
    return pkgList;
  });
};

export const getFontPackage = (): Promise<TFontPkg[]> => {
  return new Promise(resolve => {
    _resolve = resolve;

    if (_request_done) {
      _resolve(pkgList);
    }
  });
};
