export const urlWithoutCache = (url: string | undefined): string => {
  if (!url) return "";
  const spliceSymbol = url.indexOf("?") > 0 ? "&" : "?";
  return url + spliceSymbol + `tamp=${new Date().getTime()}`;
};

export const createImage = (url: string, noCache?: boolean) => {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = noCache ? urlWithoutCache(url) : url;
  return image;
};
