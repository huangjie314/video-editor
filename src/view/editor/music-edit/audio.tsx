import React, { useState, forwardRef } from "react";
import { secondToTime } from "utils/utils";

interface IAudioProps extends React.MediaHTMLAttributes<HTMLAudioElement> {
  src: string;
  style?: React.CSSProperties;
  className?: string;
}

const Audio: React.FC<IAudioProps> = forwardRef<HTMLAudioElement, IAudioProps>((props, ref) => {
  const [state, setState] = useState({
    currentTime: 0,
    duration: 0,
  });

  const handleLoadedMetadata = (e: any) => {
    setState(prev => ({ ...prev, duration: e.target.duration }));
  };

  const handlePlay = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    props.onPlay && props.onPlay(e);
  };

  const handleTimeUpdate = (e: React.CompositionEvent<HTMLAudioElement>) => {
    setState(prev => ({
      ...prev,
      currentTime: (e.target as HTMLAudioElement).currentTime,
    }));
  };

  return (
    <div className={props.className} style={props.style}>
      <audio
        ref={ref}
        src={props.src}
        controls={true}
        autoPlay={!!props.autoPlay}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={handlePlay}
        onTimeUpdate={handleTimeUpdate}
      />
      <div className="time">
        {/* <span className="currentTime">{secondToTime(state.currentTime)}</span>
        <span className="split-line">/</span> */}
        <span className="duration">{secondToTime(state.duration)}</span>
      </div>
    </div>
  );
});

export default Audio;
