interface EventHandler {
  start: (event: MouseEvent) => void;
  move: (event: MouseEvent) => void;
  end: (event: MouseEvent) => void;
}

const listenerOptions = {};

export default function draggable(element: HTMLElement, options: EventHandler) {
  let isMoving = false;

  const startCb = (event: MouseEvent) => {
    if (isMoving) return;
    event.stopPropagation();
    event.preventDefault();
    options.start(event);
    document.addEventListener("mousemove", moveCb, listenerOptions);
    document.addEventListener("mouseup", endCb, listenerOptions);
  };
  const moveCb = (event: MouseEvent) => {
    event.preventDefault();
    isMoving = true;
    options.move(event);
  };
  const endCb = (event: MouseEvent) => {
    isMoving = false;
    options.end(event);
    document.removeEventListener("mousemove", moveCb, false);
    document.removeEventListener("mouseup", endCb, false);
  };

  element.addEventListener("mousedown", startCb, listenerOptions);

  return {
    destroy() {
      element.removeEventListener("mousedown", startCb, listenerOptions);
    },
  };
}
