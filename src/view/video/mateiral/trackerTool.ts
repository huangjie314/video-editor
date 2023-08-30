import { ETrackDirection, ITrackerInstance } from "src/types/playerInfo";
import MaterialBase from "./materialBase";

type TOperate = "add" | "update";

const SELECTION_SHAPE_TYPE = "selection-shape";
const RESIZE_HANDLE = "resize-handle";

function createSelectionShape(x: number, y: number, width: number, height: number) {
  const shape = new createjs.Shape();
  const g = shape.graphics;
  g.setStrokeStyle(2);
  g.beginStroke("#FFFFFF");
  g.beginFill("rgba(0,0,0,0)");
  g.drawRect(0, 0, width, height);
  shape.cursor = "move";
  shape.name = SELECTION_SHAPE_TYPE;
  shape.type = shape.name;

  const hitArea = new createjs.Shape();
  hitArea.graphics.beginFill("#FFF").drawRect(0, 0, width, height);
  shape.hitArea = hitArea;

  return shape;
}

function createResizeHandle(x: number, y: number, radius = 10) {
  const graphics = new createjs.Graphics();
  graphics.beginFill("#ffffff").drawCircle(x, y, radius);
  const shape = new createjs.Shape(graphics);
  shape.name = RESIZE_HANDLE;
  shape.type = shape.name;
  return shape;
}

class TrackerTool {
  private host: MaterialBase;
  private trackerContainer: any;
  private trackerInstance: ITrackerInstance = {
    topLeft: null,
    topRight: null,
    center: null,
    bottomLeft: null,
    bottomRight: null,
    frame: null,
  };
  constructor(host: MaterialBase) {
    this.host = host;
    this.trackerContainer = this.host.trackerContainer;
  }
  render() {
    const { isDestroyed, isRenderTracker } = this.host;
    if (isDestroyed || isRenderTracker) {
      return;
    }
    this.drawDragArea();
    this.reRenderTracker();
    this.host.isRenderTracker = true;
  }
  reRenderTracker() {
    if (!this.trackerInstance.center) {
      return;
    }
    this.drawDragArea("update");
  }
  showTrack() {
    this.render();
  }
  hideTrack() {
    this.destroy();
    this.host.isRenderTracker = false;
  }
  private drawDragArea(operate: TOperate = "add") {
    const { height, width } = this.host;
    const { trackerInstance } = this;
    const { x, y } = this.host.getDisplayObjectCoordinate();
    if (operate === "add") {
      const shape = createSelectionShape(0, 0, width, height);
      this.trackerContainer.addChild(shape);
      trackerInstance.center = shape;
      this.trackEvent(shape, ETrackDirection.CENTER);
    }

    const { width: realWidth, height: realHeight } = this.host.getRect();
    trackerInstance.center.x = x;
    trackerInstance.center.y = y;
    trackerInstance.center.width = realWidth;
    trackerInstance.center.height = realHeight;
    trackerInstance.center.setBounds(x, y, realWidth, realHeight);
    const shapeGraphicsCommand = trackerInstance.center.graphics.command;
    const hitAreaGraphicsCommand = trackerInstance.center.hitArea.graphics.command;
    shapeGraphicsCommand.w = hitAreaGraphicsCommand.w = realWidth;
    shapeGraphicsCommand.h = hitAreaGraphicsCommand.h = realHeight;
    this.drawResizeHandles(operate);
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
      const shape = createResizeHandle(0, 0, 10);
      this.trackerInstance.topLeft = shape;
      this.trackerContainer.addChild(shape);
      shape.cursor = "nwse-resize";
      this.trackEvent(shape, ETrackDirection.TOPLEFT);
    }
    this.trackerInstance.topLeft.x = x;
    this.trackerInstance.topLeft.y = y;
  }
  private drawTrackTopRight(operate: TOperate) {
    const { x, y, width } = this.trackerInstance.center.getBounds();
    if (operate === "add") {
      const shape = createResizeHandle(0, 0, 10);
      this.trackerInstance.topRight = shape;
      this.trackerContainer.addChild(shape);
      shape.cursor = "nesw-resize";
      this.trackEvent(shape, ETrackDirection.TOPRIGHT);
    }
    this.trackerInstance.topRight.x = x + width;
    this.trackerInstance.topRight.y = y;
  }
  private drawTrackBottomRight(operate: TOperate) {
    const { x, y, width, height } = this.trackerInstance.center.getBounds();

    if (operate === "add") {
      const shape = createResizeHandle(0, 0, 10);
      this.trackerInstance.bottomRight = shape;
      this.trackerContainer.addChild(shape);
      shape.cursor = "nwse-resize";
      this.trackEvent(shape, ETrackDirection.BOTTOMRIGHT);
    }
    this.trackerInstance.bottomRight.x = x + width;
    this.trackerInstance.bottomRight.y = y + height;
  }
  private drawTrackBottomLeft(operate: TOperate) {
    const { x, y, height } = this.trackerInstance.center.getBounds();
    if (operate === "add") {
      const shape = createResizeHandle(0, 0, 10);
      this.trackerInstance.bottomLeft = shape;
      this.trackerContainer.addChild(shape);
      shape.cursor = "nesw-resize";
      this.trackEvent(shape, ETrackDirection.BOTTOMLEFT);
    }
    this.trackerInstance.bottomLeft.x = x;
    this.trackerInstance.bottomLeft.y = y + height;
  }
  private trackEvent(shape: any, handleType: ETrackDirection) {
    const startState = {
      scale: 1,
      distance: 0,
      hostOffsetX: 0,
      hostOffsetY: 0,
      offsetX: 0,
      offsetY: 0,
      stageX: 0,
      stageY: 0,
    };
    const handleMouseDown = (evt: any) => {
      const { target, stageX, stageY } = evt;
      const { width, height, x, y } = this.host.getRect();
      startState.stageX = stageX;
      startState.stageY = stageY;
      startState.offsetX = target.x - stageX;
      startState.offsetY = target.y - stageY;
      startState.hostOffsetX = x - stageX;
      startState.hostOffsetY = y - stageY;
      startState.distance = Math.sqrt(Math.pow(width, 2) + Math.pow(height, 2));
      startState.scale = this.host.getScale();

      const handlePressMove = (evt: any) => {
        const { target, stageX, stageY } = evt;
        target.x = stageX + startState.offsetX;
        target.y = stageY + startState.offsetY;

        const hostX = stageX + startState.hostOffsetX;
        const hostY = stageY + startState.hostOffsetY;

        const deltaX = stageX - startState.stageX;
        const deltaY = stageY - startState.stageY;

        let directionMultiplier: number; // 方向乘数
        if (handleType === ETrackDirection.TOPLEFT || handleType === ETrackDirection.BOTTOMLEFT) {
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
        if (handleType === ETrackDirection.CENTER) {
          this.host.setY(hostY);
          this.host.setX(hostX);
        } else {
          this.host.setScale(scale);
        }
        this.host.reRender();
      };
      const handlePressUp = () => {
        target.removeEventListener("pressmove", handlePressMove);
        target.removeEventListener("pressup", handlePressUp);
      };

      target.addEventListener("pressmove", handlePressMove);
      target.addEventListener("pressup", handlePressUp);
    };
    shape.addEventListener("mousedown", handleMouseDown);
  }
  destroy() {
    if (this.trackerContainer) {
      this.trackerContainer.removeChild(this.trackerInstance.center);
      this.trackerContainer.removeChild(this.trackerInstance.topLeft);
      this.trackerContainer.removeChild(this.trackerInstance.topRight);
      this.trackerContainer.removeChild(this.trackerInstance.bottomLeft);
      this.trackerContainer.removeChild(this.trackerInstance.bottomRight);
    }
  }
}

export default TrackerTool;
