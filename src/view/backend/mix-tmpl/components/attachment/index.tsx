import React, { useRef, useEffect } from "react";
import styles from "./style.module.less";
import { useMount, useUnmount } from "ahooks";
import draggable from "src/utils/draggable";
import { classNames } from "src/utils/utils";

// type  ["n-resize", "e-resize", "s-resize", "w-resize"]
interface RectState {
  width: number;
  height: number;
  x: number;
  y: number;
  startX?: number;
  startY?: number;
}

interface AttachmentProps {
  rect: any;
  resizeBox: string[];
  onUpdateRect: (rect: any) => void;
}

const Attachment: React.FC<AttachmentProps> = props => {
  const attachmentRef = useRef<HTMLDivElement>(null);
  const resizeBoxRefs = useRef<{ [key: string]: HTMLDivElement }>({});
  const listeners = useRef<{ destroy: () => void }[]>([]);
  const latestRectRef = useRef(props.rect);

  useEffect(() => {
    latestRectRef.current = props.rect;
  }, [props.rect]);

  useMount(() => {
    props.resizeBox.forEach(item => {
      let state: RectState | null = null;
      const elem = resizeBoxRefs.current[item];
      const listener = draggable(elem, {
        start: evt => {
          const { clientX, clientY } = evt;
          state = {
            width: latestRectRef.current.width,
            height: latestRectRef.current.height,
            x: latestRectRef.current.x,
            y: latestRectRef.current.y,
            startX: clientX,
            startY: clientY,
          };
        },
        move: evt => {
          if (!state) return;
          const { clientX, clientY } = evt;
          const deltaX = clientX - (state.startX || 0);
          const deltaY = clientY - (state.startY || 0);
          let { width, height, x, y } = state;

          switch (item) {
            case "e-resize":
              width += deltaX;
              break;
            case "w-resize":
              width -= deltaX;
              x += deltaX;
              break;
            case "n-resize":
              height -= deltaY;
              y += deltaY;
              break;
            case "s-resize":
              height += deltaY;
              break;
            case "ne-resize":
              width += deltaX;
              height -= deltaY;
              y += deltaY;
              break;
            case "se-resize":
              width += deltaX;
              height += deltaY;
              break;
            case "sw-resize":
              width -= deltaX;
              height += deltaY;
              x += deltaX;
              break;
            case "nw-resize":
              width -= deltaX;
              height -= deltaY;
              x += deltaX;
              y += deltaY;
              break;
            default:
              break;
          }

          props.onUpdateRect({ width, height, x, y });
        },
        end: () => {
          state = null;
        },
      });
      listeners.current.push(listener);
    });

    let state: RectState | null = null;
    const listener = draggable(attachmentRef.current!, {
      start: evt => {
        const { clientX, clientY } = evt;
        state = {
          width: latestRectRef.current.width,
          height: latestRectRef.current.height,
          x: latestRectRef.current.x,
          y: latestRectRef.current.y,
          startX: clientX,
          startY: clientY,
        };
        console.log("mousedown", latestRectRef.current);
      },
      move: evt => {
        if (!state) return;
        const { clientX, clientY } = evt;
        const deltaX = clientX - (state.startX || 0);
        const deltaY = clientY - (state.startY || 0);
        const { width, height, x, y } = state;

        props.onUpdateRect({ width, height, x: x + deltaX, y: y + deltaY });
      },
      end: () => {
        state = null;
      },
    });
    listeners.current.push(listener);
  });

  useUnmount(() => {
    listeners.current.forEach(listener => listener.destroy());
    listeners.current = [];
  });

  const stopPropagation = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div ref={attachmentRef} className={styles.attachment} onClick={stopPropagation}>
      {props.resizeBox.map(item => (
        <div ref={el => (resizeBoxRefs.current[item] = el!)} key={item} className={classNames([styles[item], styles.resize_box])} />
      ))}
    </div>
  );
};

export default Attachment;
