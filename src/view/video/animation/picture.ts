import MaterialBase from "../mateiral/materialBase";

/**
 * 淡入
 * @param material 实例
 * @param duration 时长
 * @param timeScale 速率
 * @param pos 位置帧 毫秒
 * @param cb 回调
 */
export const fadeIn = (
  material: MaterialBase,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  const instance = material.getInstance();
  instance.alpha = 0;
  const tween = window.createjs.Tween.get(instance)
    .to({ alpha: 1 }, duration, window.createjs.Ease.getPowInOut(4))
    .call(() => {
      cb && cb();
    });
  tween.timeScale = timeScale;
  tween.setPosition(pos);
};

/**
 * spring弹簧
 * material
 * duration 动画时长
 * direction 方向
 */
export const spring = (
  material: MaterialBase,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  const { scale } = material.getDisplayObjectPosAndScale();
  const instance = material.getInstance();
  instance.scale = 0;
  const tween = window.createjs.Tween.get(instance)
    .to({ scale: 2 }, duration / 3, window.createjs.Ease.getPowInOut(1))
    .to({ scale: scale - 0.2 }, duration / 3, window.createjs.Ease.getPowInOut(1))
    .to({ scale: scale + 0.2 }, duration / 3, window.createjs.Ease.getPowInOut(1))
    .to({ scale: scale - 0.1 }, duration / 3, window.createjs.Ease.getPowInOut(1))
    .to({ scale: scale + 0.1 }, duration / 3, window.createjs.Ease.getPowInOut(1))
    .to({ scale: scale }, duration / 3, window.createjs.Ease.getPowInOut(1))
    .call(() => {
      cb && cb();
    });
  tween.timeScale = timeScale;
  tween.setPosition(pos);
};
