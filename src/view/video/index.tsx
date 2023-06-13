import "./index.less";
import Player from "./components/player";
import PlayerControll from "./components/playerControll";
export default function player() {
  return (
    <>
      <div className="video-frame">
        <Player></Player>
        <PlayerControll></PlayerControll>
      </div>
    </>
  );
}
