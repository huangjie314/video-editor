import React from "react";
import ReactPlayer from "react-player";

const CVideo: React.FC<{
  src: string;
  poster?: string;
}> = ({ src, poster }) => {
  return (
    <div className="player-wrapper">
      <ReactPlayer
        className="react-player"
        url={src}
        poster={poster}
        width="100%" // 设置宽度
        height="200px" // 设置高度
        controls={true} // 显示播放控制按钮
      />
    </div>
  );
};

export default CVideo;
