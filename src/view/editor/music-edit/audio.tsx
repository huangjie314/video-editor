import React, { useState } from "react";
import { secondToTime } from "utils/utils";

type TAudioProps = {
  src?: string;
  className?: string;
};

// interface IInitialState {
//   currentTime: number,
//   duration: number
// }

const Audio: React.FC<TAudioProps> = props => {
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
        src={props.src}
        controls={true}
        autoPlay={false}
        // ref={ele => { console.log(11); audioRef.current[index] = ele! }}
        // ref={bindAudioRef(index)}
        onLoadedMetadata={onLoadedMetadata}
        onPlay={onPlay}
        onTimeUpdate={onTimeUpdate}
      />
      <span>{secondToTime(state.duration)}</span>
    </div>
  );
};

export default Audio;
