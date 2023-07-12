import { getRateInfoByEmun, RATETYPE } from "src/config/playerInfo";
import { IFinishVideo } from "src/types/materialType";
import { IRateType } from "src/types/playerInfo";
import { getVideoInfo } from "src/utils/utils";

class VideoMaterial {
  url: string;
  width = 100;
  height = 100;
  container: any;
  videodiv: any;
  currentRate: IRateType;
  isDestroy = false;
  instance: any;
  constructor(video: IFinishVideo, container: any, videodiv: any) {
    this.url = video.url;
    this.container = container;
    this.videodiv = videodiv;
    const tempRate = getRateInfoByEmun(video.rate) || RATETYPE[0];
    this.currentRate = tempRate;
  }
  async init() {
    const { height, width } = await getVideoInfo(this.url);
    this.width = width;
    this.height = height;
  }
  render() {
    if (this.isDestroy) {
      return;
    }
    const { videodiv, height, width, currentRate, container, url } = this;
    videodiv.current.src = url;
    const videoBitMap = new window.createjs.Bitmap(videodiv.current);
    const scale = currentRate.height / height;
    const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
    videoBitMap.x = tempCanvasOffsetLeft;
    videoBitMap.scale = scale;
    container.addChild(videoBitMap);
    this.instance = videoBitMap;
  }
  destroy() {
    this.isDestroy = true;
    this.container.removeChild(this.instance);
  }
}

export default VideoMaterial;
