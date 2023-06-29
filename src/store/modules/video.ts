import { IRateType } from "src/types/playerInfo";
import { getVideoInfo } from "src/utils/utils";

class VideoMaterial {
    url: string;
    width: number = 100;
    height: number = 100;
    container: any;
    videodiv: any;
    currentRate: IRateType
    isDestroy: boolean = false;
    instance: any;
    constructor(url: string, container: any, videodiv: any, currentRate: IRateType) {
        this.url = url
        this.container = container
        this.videodiv = videodiv
        this.currentRate = currentRate
    }
    async init(){
       const { height, width } = await getVideoInfo(this.url)
       this.width = width
       this.height = height
    }
    render(){
        if(this.isDestroy){
            return
        }
        const {videodiv, height, width, currentRate, container} = this
        const videoBitMap = new window.createjs.Bitmap(videodiv.current);
        const scale = currentRate.height / height;
        const tempCanvasOffsetLeft = (currentRate.width - width * scale) / 2;
        videoBitMap.x = tempCanvasOffsetLeft;
        videoBitMap.scale = scale;
        container.addChild(videoBitMap);
        this.instance = videoBitMap
    }
    destroy(){
        this.isDestroy = true
        this.container.removeChild(this.instance)
    }
}

export default VideoMaterial;