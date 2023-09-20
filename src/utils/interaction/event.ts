function drawAuxiliaryLine(g: any, width: number, height: number) {
  g.clear();
  g.setStrokeStyle(2, "round").setStrokeDash([5, 5]);
  g.beginStroke("red");
  g.moveTo(width / 2, 0).lineTo(width / 2, height);
  g.moveTo(0, height / 2).lineTo(width, height / 2);
}

export default function registerEvent(stage: any) {
  const startState = {
    hostOffsetX: 0,
    hostOffsetY: 0,
    stageX: 0,
    stageY: 0,
  };
  const auxiliaryLine = stage.getChildByName("auxiliary-line");
  const handleMouseDown = (evt: any) => {
    const { target, stageX, stageY } = evt;
    if (!target.host) {
      // resize-handle 在自己的类里面执行处理程序
      return;
    }
    const { x, y } = target.host.getRect();
    startState.hostOffsetX = x - stageX;
    startState.hostOffsetY = y - stageY;
    drawAuxiliaryLine(auxiliaryLine.graphics, stage.canvas.width, stage.canvas.height);
    auxiliaryLine.visible = true;
  };
  const handlePressMove = (evt: any) => {
    const { target, stageX, stageY } = evt;
    if (!target.host || !target.host.selected) return;
    const hostX = stageX + startState.hostOffsetX;
    const hostY = stageY + startState.hostOffsetY;
    target.host.setY(Math.round(hostY));
    target.host.setX(Math.round(hostX));
    target.host.reRender();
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
