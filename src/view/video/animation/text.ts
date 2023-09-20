import { EDirection } from "src/types/playerInfo";
import TextMaterial from "src/view/video/mateiral/text";

/**
 * 模糊 入场
 * @param textMaterial 实例
 * @param duration 时长
 * @param timeScale 速率
 * @param pos 位置帧 毫秒
 * @param cb 回调
 */
export const textBlurFadeIn = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  const instance = textMaterial.getInstance();
  const blurFilter = new createjs.BlurFilter(10, 10, 1);
  const tween = createjs.Tween.get(instance)
    .label("resetLabel")
    .to({ alpha: 0, filters: [blurFilter] })
    .to({ blurX: 0, blurY: 0, alpha: 1 }, duration)
    .call((t: any) => {
      t.gotoAndStop("resetLabel");
      instance.filters = [];
      instance.alpha = 1;
      cb && cb();
    });
  tween.timeScale = timeScale;
  tween.setPosition(pos);
};
/**
 * 模糊 出场
 * @param textMaterial 实例
 * @param duration 时长
 * @param timeScale 速率
 * @param pos 位置帧 毫秒
 * @param cb 回调
 */
export const textBlurFadeOut = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  const instance = textMaterial.getInstance();
  const blurFilter = new createjs.BlurFilter(0, 0, 1);
  const tween = createjs.Tween.get(instance)
    .label("resetLabel")
    .to({ alpha: 1, filters: [blurFilter] })
    .to({ blurX: 10, blurY: 10, alpha: 0 }, duration)
    .call((t: any) => {
      t.gotoAndStop("resetLabel");
      instance.filters = [];
      cb && cb();
    });
  tween.timeScale = timeScale;
  tween.setPosition(pos);
};
/**
 * @param typeWrite 打字机动画
 * @param textMaterial text实例
 * @param duration 动画时长
 * @param timeScale 倍速
 * @param pos 位置帧 毫秒
 * @param cb 回调
 */
export const textTypeWriterIn = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  const { content, container, fontSize, fontName, color, offsetX, offsetY, lineHeight } =
    textMaterial;
  const { x, y, scale } = textMaterial.getDisplayObjectPosAndScale();
  const instance = textMaterial.getInstance();
  const contentLength = content.length;
  const timeFrame = Math.floor(duration / contentLength);
  let tempText: any[] = [];
  let currentLength = Math.floor(pos / timeFrame);
  const tempCurrentLength = currentLength;
  const frameOffset = pos % timeFrame;
  let currentX = offsetX + x;
  let currentY = offsetY + y;
  instance.alpha = 0;
  for (let i = 0; i < contentLength; i++) {
    const text = new window.createjs.Text(content[i], `${fontSize}px ${fontName}`, color);
    if (content[i] === "\n") {
      currentX = offsetX + x;
      currentY += lineHeight;
    }
    text.scale = scale;
    text.x = currentX;
    text.y = currentY;
    container.addChild(text);
    tempText.push(text);
    text.alpha = 0;
    const width = text.getMeasuredWidth();
    currentX += width * scale;
  }

  const timerId = setInterval(() => {
    if (contentLength === currentLength) {
      removeAnimation();
      return;
    }
    const text = tempText[currentLength];
    if (content[currentLength] === "\n") {
      currentX = offsetX + x;
      currentY += lineHeight;
    }
    const tween = window.createjs.Tween.get(text).to({ alpha: 1 }, 500);
    if (tempCurrentLength === currentLength) {
      tween.setPosition(frameOffset);
    }
    tween.timeScale = timeScale;
    currentLength++;
  }, timeFrame);
  const removeAnimation = () => {
    instance.alpha = 1;
    tempText.forEach(item => {
      container.removeChild(item);
    });
    tempText = [];
    clearInterval(timerId);
    cb && cb();
  };
  return removeAnimation;
};
/**
 * @param typeWrite 打字机动画
 * @param textMaterial text实例
 * @param duration 动画时长
 * @param timeScale 倍速
 * @param pos 位置帧 毫秒
 * @param cb 回调
 */
export const textTypeWriterOut = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  const { content, container, fontSize, fontName, color, offsetX, offsetY, lineHeight } =
    textMaterial;
  const { x, y, scale } = textMaterial.getDisplayObjectPosAndScale();
  const instance = textMaterial.getInstance();
  const contentLength = content.length;
  const timeFrame = Math.floor(duration / contentLength);
  let tempText: any[] = [];
  let currentLength = Math.floor(pos / timeFrame);
  const tempCurrentLength = currentLength;
  const frameOffset = pos % timeFrame;
  let currentX = offsetX + x;
  let currentY = offsetY + y;
  instance.alpha = 0;
  for (let i = 0; i < contentLength; i++) {
    const text = new window.createjs.Text(content[i], `${fontSize}px ${fontName}`, color);
    if (content[i] === "\n") {
      currentX = offsetX + x;
      currentY += lineHeight;
    }
    text.scale = scale;
    text.x = currentX;
    text.y = currentY;
    container.addChild(text);
    tempText.push(text);
    const width = text.getMeasuredWidth();
    currentX += width * scale;
    if (currentLength >= i) {
      text.alpha = 0;
    }
  }
  const timerId = setInterval(() => {
    if (contentLength === currentLength) {
      removeAnimation();
      return;
    }
    const text = tempText[currentLength];
    const tween = window.createjs.Tween.get(text).to({ alpha: 0 }, 500);
    if (tempCurrentLength === currentLength) {
      tween.setPosition(frameOffset);
    }
    tween.timeScale = timeScale;
    currentLength++;
  }, timeFrame);

  const removeAnimation = () => {
    instance.alpha = 1;
    tempText.forEach(item => {
      container.removeChild(item);
    });
    tempText = [];
    clearInterval(timerId);
    cb && cb();
  };
  return removeAnimation;
};
/**
 * @param textWavyPop 打字机动画,波浪弹入
 * @param textMaterial text实例
 * @param duration 动画时长
 * @param timeScale 倍速
 * @param pos 位置帧 毫秒
 * @param cb 回调
 */
export const textWavyPopIn = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  if (!duration) {
    return;
  }
  const { content, container, fontSize, fontName, color, offsetX, offsetY, lineHeight } =
    textMaterial;
  const { x, y, scale } = textMaterial.getDisplayObjectPosAndScale();
  const instance = textMaterial.getInstance();
  const contentLength = content.length;
  const timeFrame = duration / contentLength;
  let tempText: any[] = [];
  let currentLength = Math.floor(pos / timeFrame);
  const tempCurrentLength = currentLength;
  const frameOffset = pos % timeFrame;
  let currentX = offsetX + x;
  let currentY = offsetY + y;
  instance.alpha = 0;

  for (let i = 0; i < contentLength; i++) {
    const text = new window.createjs.Text(content[i], `${fontSize}px ${fontName}`, color);
    if (content[i] === "\n") {
      currentX = offsetX + x;
      currentY += lineHeight;
    }
    text.x = currentX;
    text.y = currentY;
    text.scale = scale;
    const { width } = text.getBounds();
    currentX += width * scale;
    container.addChild(text);
    tempText.push(text);
    if (currentLength >= i) {
      text.alpha = 0;
    }
  }

  const timerId = setInterval(() => {
    if (contentLength === currentLength) {
      removeAnimation();
      return;
    }
    const text = tempText[currentLength];
    if (content[currentLength] === "\n") {
      currentX = offsetX + x;
      currentY += lineHeight;
    }
    const tween = window.createjs.Tween.get(text)
      .to({ alpha: 0, y: currentY + 50 })
      .to({ alpha: 0.8, y: currentY - 10 }, 500)
      .to({ alpha: 1, y: currentY }, 100);

    tween.timeScale = timeScale;
    if (tempCurrentLength === currentLength) {
      tween.setPosition(frameOffset);
    }
    currentLength++;
  }, timeFrame);
  const removeAnimation = () => {
    instance.alpha = 1;
    tempText.forEach(item => {
      container.removeChild(item);
    });
    tempText = [];
    clearInterval(timerId);
    cb && cb();
  };
  return removeAnimation;
};

/**
 * @param textWavyPop 打字机动画,波浪弹出
 * @param textMaterial text实例
 * @param duration 动画时长
 * @param timeScale 倍速
 * @param pos 位置帧 毫秒
 * @param cb 回调
 */
export const textWavyPopOut = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  const { content, container, fontSize, fontName, color, offsetX, offsetY, lineHeight } =
    textMaterial;
  const { x, y, scale } = textMaterial.getDisplayObjectPosAndScale();
  const instance = textMaterial.getInstance();
  const contentLength = content.length;
  const timeFrame = duration / contentLength;
  let tempText: any[] = [];
  let currentLength = Math.floor(pos / timeFrame);
  const tempCurrentLength = currentLength;
  let currentX = offsetX + x;
  let currentY = offsetY + y;
  const frameOffset = pos % timeFrame;
  instance.alpha = 0;

  for (let i = 0; i < contentLength; i++) {
    const text = new window.createjs.Text(content[i], `${fontSize}px ${fontName}`, color);
    if (content[i] === "\n") {
      currentX = offsetX + x;
      currentY += lineHeight;
    }
    text.x = currentX;
    text.y = currentY;
    text.scale = scale;
    const { width } = text.getBounds();
    currentX += width * scale;
    container.addChild(text);
    tempText.push(text);
    if (currentLength >= i) {
      text.alpha = 0;
    }
  }

  const timerId = setInterval(() => {
    if (contentLength === currentLength) {
      removeAnimation();
      return;
    }
    const text = tempText[currentLength];
    if (content[currentLength] === "\n") {
      currentX = offsetX + x;
      currentY += lineHeight;
    }
    const tween = createjs.Tween.get(text)
      .to({ alpha: 1, y: currentY + 10 }, 100, window.createjs.Ease.getPowInOut(1))
      .to({ alpha: 0, y: currentY - 50 }, 500, window.createjs.Ease.getPowInOut(1));
    tween.timeScale = timeScale;
    if (tempCurrentLength === currentLength) {
      tween.setPosition(frameOffset);
    }

    currentLength++;
  }, timeFrame);
  const removeAnimation = () => {
    instance.alpha = 1;
    tempText.forEach(item => {
      container.removeChild(item);
    });
    tempText = [];
    clearInterval(timerId);
    cb && cb();
  };
  return removeAnimation;
};

/**
 * textErase 文字擦除显示
 * @param textMaterial text实例
 * @param direction 方向
 * @param duration 动画时长
 * @param timeScale 倍速
 * @param pos 位置帧 毫秒
 * @param cb 回调
 */
const textErase = (
  textMaterial: TextMaterial,
  duration: number,
  direction: EDirection,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  const instance = textMaterial.getInstance();
  const { width, height } = instance.getBounds();
  const { offsetX, offsetY } = textMaterial;
  const shape = new window.createjs.Shape();
  let tween;
  if (direction === EDirection.TOPIN) {
    shape.graphics = new window.createjs.Graphics()
      .beginStroke()
      .drawRect(offsetX, -height + offsetY, width, height);
    tween = window.createjs.Tween.get(shape).to(
      { y: height },
      duration,
      window.createjs.Ease.getPowInOut(1),
    );
  } else if (direction === EDirection.TOPOUT) {
    shape.graphics = new window.createjs.Graphics()
      .beginStroke()
      .drawRect(offsetX, offsetY, width, height);
    tween = window.createjs.Tween.get(shape).to(
      { y: height },
      duration,
      window.createjs.Ease.getPowInOut(1),
    );
  } else if (direction === EDirection.BOTTOMIN) {
    shape.graphics = new window.createjs.Graphics()
      .beginStroke()
      .drawRect(offsetX, height + offsetY, width, height);
    tween = window.createjs.Tween.get(shape).to(
      { y: -height },
      duration,
      window.createjs.Ease.getPowInOut(1),
    );
  } else if (direction === EDirection.BOTTOMOUT) {
    shape.graphics = new window.createjs.Graphics()
      .beginStroke()
      .drawRect(offsetX, offsetY, width, height);
    tween = window.createjs.Tween.get(shape).to(
      { y: -height - 10 },
      duration,
      window.createjs.Ease.getPowInOut(1),
    );
  } else if (direction === EDirection.LEFTIN) {
    const { x, y, width, height } = textMaterial.getRect();
    shape.graphics = new window.createjs.Graphics()
      .beginStroke()
      .drawRect(x + width, y, width, height);
    tween = window.createjs.Tween.get(shape).to(
      { x: -width },
      duration,
      window.createjs.Ease.getPowInOut(1),
    );
  } else if (direction === EDirection.LEFTOUT) {
    const { x, y, width, height } = textMaterial.getRect();
    shape.graphics = new window.createjs.Graphics().beginStroke().drawRect(x, y, width, height);
    tween = window.createjs.Tween.get(shape).to(
      { x: -width },
      duration,
      window.createjs.Ease.getPowInOut(1),
    );
  } else if (direction === EDirection.RIGHTIN) {
    const { x, y, width, height } = textMaterial.getRect();
    shape.graphics = new window.createjs.Graphics()
      .beginStroke()
      .drawRect(x - width, y, width, height);
    tween = window.createjs.Tween.get(shape).to(
      { x: width },
      duration,
      window.createjs.Ease.getPowInOut(1),
    );
  } else if (direction === EDirection.RIGHTOUT) {
    const { x, y, width, height } = textMaterial.getRect();
    shape.graphics = new createjs.Graphics().beginStroke().drawRect(x, y, width, height);
    instance.parent.addChild(shape);

    tween = createjs.Tween.get(shape).to(
      { x: width },
      duration,
      window.createjs.Ease.getPowInOut(1),
    );
  }
  instance.mask = shape;
  // instance.parent.addChild(shape)
  tween.call(() => {
    instance.mask = null;
    cb && cb();
  });
  tween.timeScale = timeScale;
  tween.setPosition(pos);
};

export const textEraseTopIn = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  textErase(textMaterial, duration, EDirection.TOPIN, timeScale, pos, cb);
};

export const textEraseTopOut = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  textErase(textMaterial, duration, EDirection.TOPOUT, timeScale, pos, cb);
};

export const textEraseBottomIn = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  textErase(textMaterial, duration, EDirection.BOTTOMIN, timeScale, pos, cb);
};

export const textEraseBottomOut = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  textErase(textMaterial, duration, EDirection.BOTTOMOUT, timeScale, pos, cb);
};

export const textEraseLeftIn = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  textErase(textMaterial, duration, EDirection.LEFTIN, timeScale, pos, cb);
};

export const textEraseLeftOut = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  textErase(textMaterial, duration, EDirection.LEFTOUT, timeScale, pos, cb);
};

export const textEraseRightIn = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  textErase(textMaterial, duration, EDirection.RIGHTIN, timeScale, pos, cb);
};

export const textEraseRightOut = (
  textMaterial: TextMaterial,
  duration: number,
  timeScale: number,
  pos: number,
  cb: () => void,
) => {
  textErase(textMaterial, duration, EDirection.RIGHTOUT, timeScale, pos, cb);
};
