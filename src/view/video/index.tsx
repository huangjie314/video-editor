import "./index.less";
import Player from "./components/player";
import PlayerControll from "./components/playerControll";
export default function player() {
  return (
    <>
      <div className="video-frame">
        <div className="video-frame-nav"></div>
        <div className="video-frame-right">
          <Player></Player>
          <PlayerControll></PlayerControll>
        </div>
      </div>
    </>
  );
}
