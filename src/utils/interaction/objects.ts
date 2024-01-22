export let stage: any = null;

createjs.Ticker.timingMode = createjs.Ticker.RAF;
createjs.Ticker.framerate = 60;

export const containerMap: { [name: string]: any } = {};

function createAuxiliaryLine() {
  const shape = new createjs.Shape();
  shape.type = shape.name = "auxiliary-line";
  shape.visible = false;
  shape.mouseEnabled = false;
  return shape;
}

export const initStage = (canvas: HTMLCanvasElement) => {
  stage = new createjs.Stage(canvas);
  [
    "bgContainer",
    "digitalmanContainer",
    "widgetContainer",
    "videoContainer",
    "trackerContainer",
  ].forEach(name => {
    containerMap[name] = new createjs.Container().set({ name: name, type: name });
    stage.addChild(containerMap[name]);
  });
  stage.addChild(createAuxiliaryLine());
  stage.autoClear = false; // 改为手动控制清除
  stage.enableMouseOver(10);
  stage.mouseMoveOutside = true; // keep tracking the mouse even when it leaves the canvas

  createjs.Ticker.addEventListener("tick", stage);
  createjs.Sound.registerPlugins([createjs.HTMLAudioPlugin]);
  createjs.Touch.enable(stage);
  return stage;
};

export const clearStage = () => {
  if (stage) {
    stage.removeAllChildren();
    stage.clear();
    stage = null;
  }
};
