import "./index.less";
import Player from "./components/player";
import PlayerControll from "./components/playerControll";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import { useHotkeys } from "react-hotkeys-hook";

export default function Video() {
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  useHotkeys("ctrl+s", e => cutImageByCanvas(e));
  const cutImageByCanvas = (event: Event) => {
    event.stopPropagation();
    event.preventDefault();
    const canvas: HTMLCanvasElement = document.createElement("canvas");
    const context: CanvasRenderingContext2D | null = canvas.getContext("2d");
    const { width, height } = currentRate;
    const data = context?.getImageData(0, 0, width, height) as ImageData;
    canvas.width = width;
    canvas.height = height;
    context?.putImageData(data, 0, 0);
    console.log(canvas.toDataURL("image/png", 1));
  };

  return (
    <>
      <div className="video-frame">
        <Player></Player>
        <PlayerControll></PlayerControll>
      </div>
    </>
  );
}
