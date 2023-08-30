import {
  EMaterialType,
  IEnterAnimationInfo,
  IOutAnimationInfo,
  TMaterialInstance,
} from "src/types/materialType";
import { timeToMS } from "src/utils/utils";
import TextMaterial from "../mateiral/text";
import { textAnimationFactory } from "./animationFactory";

// 播放时，遍历素材实例map，判断是否存在动画，如果存在则，添加到animationManager中，
// 当到达播放的时间才去创建动画
class AnimationManager {
  private enterAnimationList: Array<TextMaterial>;
  private outAnimationList: Array<TextMaterial>;
  private timeScale = 1;
  private scatteredAnimationList: any;
  private static instance?: AnimationManager;
  constructor() {
    this.enterAnimationList = [];
    this.outAnimationList = [];
    this.scatteredAnimationList = [];
  }
  initAnimationList(instanceMap: Map<EMaterialType, Array<TMaterialInstance>>) {
    console.log("instanceMap:", instanceMap);
    const textList = instanceMap.get(EMaterialType.TEXT) || [];
    this.enterAnimationList = [];
    this.outAnimationList = [];
    for (const material of textList) {
      if (material instanceof TextMaterial) {
        if (material.getEnterAnimationInfo()) {
          material.setEnterAnimationIsplay(false);
          this.enterAnimationList.push(material);
        }
        if (material.getOutAnimationInfo()) {
          material.setOutAnimationIsplay(false);
          this.outAnimationList.push(material);
        }
      }
    }
    this.sortAnimation();
  }
  static getInstance() {
    if (!this.instance) {
      this.instance = new AnimationManager();
    }
    return this.instance;
  }
  setTimeScale(val: number) {
    this.timeScale = val;
  }
  sortAnimation() {
    this.enterAnimationList.sort((pre, next) => {
      const preAnimationInfo = pre.getEnterAnimationInfo();
      const nextAnimationInfo = next.getEnterAnimationInfo();
      if (!preAnimationInfo || !nextAnimationInfo) {
        return -1;
      }
      if (preAnimationInfo?.beginTime > nextAnimationInfo?.beginTime) {
        return 1;
      }
      return -1;
    });
    this.outAnimationList.sort((pre, next) => {
      const preAnimationInfo = pre.getOutAnimationInfo();
      const nextAnimationInfo = next.getOutAnimationInfo();
      if (!preAnimationInfo || !nextAnimationInfo) {
        return -1;
      }
      if (preAnimationInfo?.beginTime > nextAnimationInfo?.beginTime) {
        return 1;
      }
      return -1;
    });
  }
  // 停止当前所有动画
  removeAllAnimation() {
    // this.scatteredAnimationList.forEach((item: any) => {
    //   item && item();
    // });
    // console.log("removeAllAnimation");
    // // window.createjs.Tween.removeAllTweens();
    // window.createjs.Ticker.removeAllEventListeners();
  }
  playAndPause(isPause: boolean) {
    console.log("playAndPause", isPause);
    window.createjs.Ticker.paused = isPause;
  }
  scatteredAnimation(
    animationInfo: IEnterAnimationInfo | IOutAnimationInfo,
    material: TextMaterial,
    timeScale = 1,
    pos = 0,
  ) {
    const { type, duration, cb } = animationInfo;
    const handleComplete = () => {
      this.playAndPause(true);
      cb && cb();
    };
    this.playAndPause(false);
    this.scatteredAnimationList.push(
      textAnimationFactory(type!, material, duration, timeScale, pos, handleComplete),
    );
  }
  // TODO: 暂停重新播放时需要计算播放到某个位置
  update(currentFrame: number) {
    if (window.createjs.Ticker.paused) {
      return;
    }
    console.log("currentFrame:", currentFrame);
    const ms = timeToMS(currentFrame);
    for (let i = 0; i < this.enterAnimationList.length; i++) {
      const item = this.enterAnimationList[i];
      const animationInfo = item.getEnterAnimationInfo();
      if (!animationInfo) {
        continue;
      }
      if (ms > animationInfo.beginTime + animationInfo.duration) {
        this.enterAnimationList.splice(i, 1);
      } else if (
        ms >= animationInfo.beginTime &&
        ms < animationInfo.beginTime + animationInfo.duration
      ) {
        const { type, duration, cb, isPlayed } = animationInfo;
        if (isPlayed) {
          continue;
        }
        const pos = ms - animationInfo.beginTime;
        if (item instanceof TextMaterial && type) {
          textAnimationFactory(type, item, duration, this.timeScale, pos, cb);
        }
        item.setEnterAnimationIsplay(true);
      }
    }
    for (let i = 0; i < this.outAnimationList.length; i++) {
      const item = this.outAnimationList[i];
      const animationInfo = item.getOutAnimationInfo();
      if (!animationInfo) {
        continue;
      }
      if (ms > animationInfo.beginTime + animationInfo.duration) {
        this.outAnimationList.splice(i, 1);
      } else if (
        ms >= animationInfo.beginTime &&
        ms < animationInfo.beginTime + animationInfo.duration
      ) {
        const { type, duration, cb, isPlayed } = animationInfo;
        if (isPlayed) {
          continue;
        }
        const pos = ms - animationInfo.beginTime;
        if (item instanceof TextMaterial && type) {
          textAnimationFactory(type, item, duration, this.timeScale, pos, cb);
        }
        item.setOutAnimationIsplay(true);
      }
    }
  }
}

export default AnimationManager;
