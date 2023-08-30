import { getRateInfoByEmun, RATETYPE } from "src/config/playerInfo";
import { IFinishVideo } from "src/types/materialType";
import { IRateType } from "src/types/playerInfo";
import { getVideoInfo } from "src/utils/utils";

class VideoMaterial {
  url: string;
  width = 100;
  height = 100;
  container: any;
  videoEle: HTMLVideoElement;
  currentRate: IRateType;
  isDestroy = false;
  instance: any;
  constructor(video: IFinishVideo, container: any, videoEle: HTMLVideoElement) {
    this.url = video.url;
    this.container = container;
    this.videoEle = videoEle;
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
    const { videoEle, height, width, currentRate, container, url } = this;
    videoEle.src = url;
    const myBuffer = new createjs.VideoBuffer(videoEle);
    const videoBitMap = new createjs.Bitmap(myBuffer);
    const scale = currentRate.height / height;
    const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
    videoBitMap.x = tempCanvasOffsetLeft;
    videoBitMap.scale = scale;
    container.addChild(videoBitMap);
    this.instance = videoBitMap;
  }
  destroy() {
    this.isDestroy = true;
    this.videoEle.src = "";
    this.container.removeChild(this.instance);
  }
}

export default VideoMaterial;
