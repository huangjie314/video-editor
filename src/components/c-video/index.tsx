import React from "react";

const CVideo: React.FC<{
  src: string;
  poster?: string;
}> = ({ src, poster }) => {
  return (
    <div className="player-wrapper">
      <video controls poster={poster} preload="metadata" width="100%" height="200px">
        <source src={src} type="video/mp4" />
      </video>
    </div>
  );
};

export default CVideo;
