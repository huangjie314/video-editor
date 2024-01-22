import { toFixedTwo, getDistance, getDpr } from "src/utils/utils";
import MaterialBase from "./materialBase";
import { containerMap, stage } from "src/utils/interaction/objects";

type TOperate = "add" | "update";

function createSelectionShape(x: number, y: number, width: number, height: number) {
  const shape = new createjs.Shape();
  const g = shape.graphics;
  g.setStrokeStyle(2);
  g.beginStroke("#FFFFFF");
  g.beginFill("rgba(0,0,0,0)");
  g.drawRect(0, 0, width, height);
  shape.type = shape.name = "selection-shape";
  const hitArea = new createjs.Shape();
  hitArea.graphics.beginFill("#FFF").drawRect(0, 0, width, height);
  shape.hitArea = hitArea;
  return shape;
}

function createResizeHandle(x: number, y: number, radius = 10, name: string, cursor: string) {
  const graphics = new createjs.Graphics();
  graphics.beginFill("#ffffff").drawCircle(x, y, radius);
  const shape = new createjs.Shape(graphics);
  shape.type = shape.name = name;
  shape.cursor = cursor;
  return shape;
}

function calculateHypotenuse(instance: MaterialBase) {
  const dpr = getDpr(stage.canvas);
  const cssWidth = (instance.width * instance.originScale) / dpr;
  const cssHeigh = (instance.height * instance.originScale) / dpr;
  const hypotenuse = Math.ceil(getDistance(cssWidth, cssHeigh) / dpr);
  return hypotenuse;
}

class TrackerTool {
  private host: MaterialBase;
  private trackerInstance: { [k: string]: any } = {
    topLeft: null,
    topRight: null,
    center: null,
    bottomLeft: null,
    bottomRight: null,
    rotateHandle: null,
  };
  constructor(host: MaterialBase) {
    this.host = host;
  }
  render() {
    const { isDestroyed, isRenderTracker } = this.host;
    if (isDestroyed || isRenderTracker) {
      return;
    }
    this.drawDragArea();
    this.host.isRenderTracker = true;
  }
  update() {
    if (!this.trackerInstance.center) {
      return;
    }
    this.drawDragArea("update");
  }
  hide() {
    this.destroy();
    this.host.isRenderTracker = false;
  }
  private drawDragArea(operate: TOperate = "add") {
    const { trackerInstance } = this;
    const { trackerContainer } = containerMap;
    const { x, y, width, height } = this.host.getRect();
    if (operate === "add") {
      const shape = createSelectionShape(0, 0, 0, 0);
      shape.mouseEnabled = false;
      trackerContainer.addChild(shape);
      trackerInstance.center = shape;
      this.trackEvent(shape);
    }
    const { degree } = this.host.getDegree();
    const regX = width / 2;
    const regY = height / 2;
    const px = -regX;
    const py = -regY;
    trackerInstance.center.x = px;
    trackerInstance.center.y = py;
    trackerInstance.center.setBounds(px, py, width, height);
    const shapeGraphicsCommand = trackerInstance.center.graphics.command;
    const hitAreaGraphicsCommand = trackerInstance.center.hitArea.graphics.command;
    shapeGraphicsCommand.w = hitAreaGraphicsCommand.w = width;
    shapeGraphicsCommand.h = hitAreaGraphicsCommand.h = height;
    this.drawResizeHandles(operate);
    this.drawRotateHandle(operate);
    trackerContainer.x = x + width / 2;
    trackerContainer.y = y + height / 2;
    trackerContainer.rotation = degree;
  }
  private drawResizeHandles(operate: TOperate) {
    this.drawTrackTopLeft(operate);
    this.drawTrackTopRight(operate);
    this.drawTrackBottomRight(operate);
    this.drawTrackBottomLeft(operate);
  }
  private drawTrackTopLeft(operate: TOperate) {
    const { x, y } = this.trackerInstance.center.getBounds();
    if (operate === "add") {
      const shape = createResizeHandle(0, 0, 10, "tl-resize-handle", "nwse-resize");
      this.trackerInstance.topLeft = shape;
      containerMap.trackerContainer.addChild(shape);
      this.trackEvent(shape);
    }
    this.trackerInstance.topLeft.x = x;
    this.trackerInstance.topLeft.y = y;
  }
  private drawTrackTopRight(operate: TOperate) {
    const { x, y, width } = this.trackerInstance.center.getBounds();
    if (operate === "add") {
      const shape = createResizeHandle(0, 0, 10, "tr-resize-handle", "nesw-resize");
      this.trackerInstance.topRight = shape;
      containerMap.trackerContainer.addChild(shape);
      this.trackEvent(shape);
    }
    this.trackerInstance.topRight.x = x + width;
    this.trackerInstance.topRight.y = y;
  }
  private drawTrackBottomRight(operate: TOperate) {
    const { x, y, width, height } = this.trackerInstance.center.getBounds();
    if (operate === "add") {
      const shape = createResizeHandle(0, 0, 10, "br-resize-handle", "nwse-resize");
      this.trackerInstance.bottomRight = shape;
      containerMap.trackerContainer.addChild(shape);
      this.trackEvent(shape);
    }
    this.trackerInstance.bottomRight.x = x + width;
    this.trackerInstance.bottomRight.y = y + height;
  }
  private drawTrackBottomLeft(operate: TOperate) {
    const { x, y, height } = this.trackerInstance.center.getBounds();
    if (operate === "add") {
      const shape = createResizeHandle(0, 0, 10, "bl-resize-handle", "nesw-resize");
      this.trackerInstance.bottomLeft = shape;
      containerMap.trackerContainer.addChild(shape);
      this.trackEvent(shape);
    }
    this.trackerInstance.bottomLeft.x = x;
    this.trackerInstance.bottomLeft.y = y + height;
  }
  private drawRotateHandle(operate: TOperate) {
    if (!this.host.canRotate) {
      return;
    }
    const { x, y, height, width } = this.trackerInstance.center.getBounds();
    if (operate === "add") {
      const image = new Image();
      image.onload = () => {
        const shape = new createjs.Bitmap(image);
        shape.type = shape.name = "rotate-handle";
        shape.regX = image.width / 2;
        shape.regX = image.height / 2;
        shape.x = x + width / 2;
        shape.y = y + height + 30;
        this.trackerInstance.rotateHandle = shape;
        containerMap.trackerContainer.addChild(shape);
        this.trackEvent(shape);
      };
      image.src = "/icon-rotate.png";
    }
    if (this.trackerInstance.rotateHandle) {
      this.trackerInstance.rotateHandle.x = x + width / 2;
      this.trackerInstance.rotateHandle.y = y + height + 30;
    }
  }
  private trackEvent(shape: any) {
    const startState = {
      scale: 1,
      hypotenuse: 0, // 斜边
      pageX: 0,
      pageY: 0,
      basePoint: [0, 0],
    };
    const handleMouseDown = (evt: any) => {
      const { target, nativeEvent } = evt;
      const handleType = target.type;
      const { trackerContainer } = containerMap;
      startState.pageX = nativeEvent.pageX;
      startState.pageY = nativeEvent.pageY;
      startState.scale = this.host.getScale();
      startState.hypotenuse = calculateHypotenuse(this.host);
      if (handleType === "rotate-handle") {
        startState.basePoint = [trackerContainer.x, trackerContainer.y];
      }

      const handlePressMove = (evt: any) => {
        const { stageX, stageY, nativeEvent } = evt;
        if (handleType === "rotate-handle") {
          const dx = stageX - startState.basePoint[0];
          const dy = stageY - startState.basePoint[1];
          const rad = Math.atan2(dy, dx);
          let degree = Math.floor((180 / Math.PI) * rad) - 90;
          if (degree < 0) {
            degree += 360;
          }
          this.host.setDegree(degree);
          return;
        }
        const deltaX = nativeEvent.pageX - startState.pageX;
        const deltaY = nativeEvent.pageY - startState.pageY;
        let directionMultiplier: number; // 方向乘数
        if (handleType === "tl-resize-handle" || handleType === "bl-resize-handle") {
          directionMultiplier = deltaX > 0 ? -1 : 1;
        } else {
          directionMultiplier = deltaX > 0 ? 1 : -1;
        }
        const moveDistance = getDistance(deltaX, deltaY);
        const deltaScale = toFixedTwo(moveDistance / startState.hypotenuse) * directionMultiplier;
        const { maxScale, minScale } = this.host;
        let scale = toFixedTwo(startState.scale + deltaScale);
        scale = Math.min(Math.max(scale, minScale), maxScale);
        // 拖拽control handle带动host的rect发生变化，从而触发reRender control handles
        this.host.setScale(scale);
        this.host.reRender();
      };

      const handlePressUp = () => {
        this.host.attributeChange();
        target.removeEventListener("pressmove", handlePressMove);
        target.removeEventListener("pressup", handlePressUp);
      };

      target.addEventListener("pressmove", handlePressMove);
      target.addEventListener("pressup", handlePressUp);
    };
    shape.addEventListener("mousedown", handleMouseDown);
  }
  destroy() {
    containerMap.trackerContainer.removeAllChildren();
  }
}

export default TrackerTool;
