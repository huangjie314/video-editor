import { getDpr } from "../utils";

function drawAuxiliaryLine(g: any, width: number, height: number, px: number, py: number) {
  const cx = width / 2;
  const cy = height / 2;
  const verticalSegments = Math.abs(Math.round(px) - cx) <= 2 ? [] : [6, 6];
  const horizontalSegments = Math.abs(Math.round(py) - cy) <= 2 ? [] : [6, 6];
  g.clear();
  g.setStrokeStyle(2, "round");
  g.beginStroke("red");
  g.setStrokeDash(verticalSegments).moveTo(cx, 0).lineTo(cx, height);
  g.setStrokeDash(horizontalSegments).moveTo(0, cy).lineTo(width, cy);
}

export default function registerEvent(stage: any) {
  const startState = {
    hostOffsetX: 0,
    hostOffsetY: 0,
    stageX: 0,
    stageY: 0,
  };
  const auxiliaryLine = stage.getChildByName("auxiliary-line");
  let dpr = 1;
  const handleMouseDown = (evt: any) => {
    const { target, nativeEvent } = evt;
    if (!target.host) {
      // resize-handle 在自己的类里面执行处理程序
      return;
    }
    dpr = getDpr(stage.canvas);
    const { x, y } = target.host;
    startState.hostOffsetX = x - nativeEvent.pageX * dpr;
    startState.hostOffsetY = y - nativeEvent.pageY * dpr;
    const { cx, cy } = target.host.getRect();
    drawAuxiliaryLine(auxiliaryLine.graphics, stage.canvas.width, stage.canvas.height, cx, cy);
    auxiliaryLine.visible = true;
  };

  const handlePressMove = (evt: any) => {
    const { target, nativeEvent } = evt;
    if (!target.host || !target.host.selected) return;
    const hostX = nativeEvent.pageX * dpr + startState.hostOffsetX;
    const hostY = nativeEvent.pageY * dpr + startState.hostOffsetY;
    target.host.setX(Math.round(hostX));
    target.host.setY(Math.round(hostY));
    target.host.reRender();
    const { cx, cy } = target.host.getRect();
    drawAuxiliaryLine(auxiliaryLine.graphics, stage.canvas.width, stage.canvas.height, cx, cy);
  };

  const handlePressUp = (evt: any) => {
    const { target } = evt;
    if (!target.host) return;
    target.host.attributeChange();
    auxiliaryLine.visible = false;
  };

  const handleClick = (evt: any) => {
    const host = evt.target.host;
    if (host && typeof host.handleDigitalManClick === "function") {
      host.onClick();
    }
  };

  stage.addEventListener("mousedown", handleMouseDown);
  stage.addEventListener("pressmove", handlePressMove);
  stage.addEventListener("pressup", handlePressUp);
  stage.addEventListener("click", (evt: any) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    window.focus();
    handleClick(evt);
  });
}
