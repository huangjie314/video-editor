import React, { useState, forwardRef } from "react";
import { secondToTime } from "utils/utils";

type TAudioProps = {
  src: string;
  className: string;
};

const Audio: React.FC<TAudioProps> = forwardRef<HTMLAudioElement, TAudioProps>((props, ref) => {
  const [state, setState] = useState({
    currentTime: 0,
    duration: 0,
  });

  const onLoadedMetadata = (e: any) => {
    console.log(e);
    console.log(e.target.duration);
    setState(prev => ({ ...prev, duration: e.target.duration }));
  };

  const onPlay = e => {
    console.log(e);
    // console.log(audioRefList);
    // audioRef.current.audioEl.current.play();
    // audioRef.current.pause();
    // audioRef.current.load();
  };

  const onTimeUpdate = e => {
    console.log("onTimeUpdate", e);
    setState(prev => ({
      ...prev,
      currentTime: e.target.currentTime,
    }));
  };

  return (
    <div className={props.className}>
      <audio
        ref={ref}
        src={props.src}
        controls={true}
        autoPlay={false}
        onLoadedMetadata={onLoadedMetadata}
        onPlay={onPlay}
        onTimeUpdate={onTimeUpdate}
      />
      <div className="time">
        <span className="currentTime">{secondToTime(state.currentTime)}</span>
        <span className="split-line">/</span>
        <span className="duration">{secondToTime(state.duration)}</span>
      </div>
    </div>
  );
});

export default Audio;
