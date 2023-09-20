import MaterialBase from "./materialBase";
import { containerMap } from "src/utils/interaction/objects";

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
    const { height, width } = this.host;
    const { trackerInstance } = this;
    const { trackerContainer } = containerMap;
    const { x, y } = this.host.getDisplayObjectPosAndScale();
    if (operate === "add") {
      const shape = createSelectionShape(0, 0, width, height);
      shape.mouseEnabled = false;
      trackerContainer.addChild(shape);
      trackerInstance.center = shape;
      this.trackEvent(shape);
    }
    const { width: realWidth, height: realHeight } = this.host.getRect();
    const { degree } = this.host.getDegree();
    const regX = realWidth / 2;
    const regY = realHeight / 2;
    const px = -regX;
    const py = -regY;
    trackerInstance.center.x = px;
    trackerInstance.center.y = py;
    trackerInstance.center.width = realWidth;
    trackerInstance.center.height = realHeight;
    trackerInstance.center.setBounds(px, py, realWidth, realHeight);
    const shapeGraphicsCommand = trackerInstance.center.graphics.command;
    const hitAreaGraphicsCommand = trackerInstance.center.hitArea.graphics.command;
    shapeGraphicsCommand.w = hitAreaGraphicsCommand.w = realWidth;
    shapeGraphicsCommand.h = hitAreaGraphicsCommand.h = realHeight;
    this.drawResizeHandles(operate);
    this.drawRotateHandle(operate);
    trackerContainer.x = x + realWidth / 2;
    trackerContainer.y = y + realHeight / 2;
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
      distance: 0,
      stageX: 0,
      stageY: 0,
      basePoint: [0, 0],
    };
    const handleMouseDown = (evt: any) => {
      const { target, stageX, stageY } = evt;
      const { width, height } = this.host.getRect();
      const { trackerContainer } = containerMap;
      startState.stageX = stageX;
      startState.stageY = stageY;
      startState.distance = Math.sqrt(Math.pow(width, 2) + Math.pow(height, 2));
      startState.scale = this.host.getScale();

      if (target.type === "rotate-handle") {
        startState.basePoint = [trackerContainer.x, trackerContainer.y];
      }

      const handlePressMove = (evt: any) => {
        const { stageX, stageY } = evt;
        const handleType = target.type;

        if (target.type === "rotate-handle") {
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

        const deltaX = stageX - startState.stageX;
        const deltaY = stageY - startState.stageY;
        let directionMultiplier: number; // 方向乘数
        if (handleType === "tl-resize-handle" || handleType === "bl-resize-handle") {
          directionMultiplier = deltaX > 0 ? -1 : 1;
        } else {
          directionMultiplier = deltaX > 0 ? 1 : -1;
        }

        const moveDistance = Math.sqrt(Math.pow(deltaX, 2) + Math.pow(deltaY, 2));
        let scale = startState.scale + (moveDistance / startState.distance) * directionMultiplier;
        const { maxScale, minScale } = this.host;
        scale = Number(scale.toFixed(2));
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
