import "./index.less";
import Player from "./components/player";
import PlayerControll from "./components/playerControll";

console.log("软链测试");

export default function Video() {
  return (
    <>
      <div className="video-frame">
        <Player></Player>
        <PlayerControll></PlayerControll>
      </div>
    </>
  );
}
