import React, { useState, forwardRef } from "react";
import { secondToTime } from "utils/utils";

type TAudioProps = {
  src: string;
  className: string;
  onPlay(elem: HTMLAudioElement): void;
};

const Audio: React.FC<TAudioProps> = forwardRef<HTMLAudioElement, TAudioProps>(
  ({ className, src, onPlay }, ref) => {
    const [state, setState] = useState({
      currentTime: 0,
      duration: 0,
    });

    const handleLoadedMetadata = (e: any) => {
      setState(prev => ({ ...prev, duration: e.target.duration }));
    };

    const handlePlay = (e: React.CompositionEvent<HTMLAudioElement>) => {
      onPlay && onPlay(e.target as HTMLAudioElement);
    };

    const handleTimeUpdate = (e: React.CompositionEvent<HTMLAudioElement>) => {
      setState(prev => ({
        ...prev,
        currentTime: (e.target as HTMLAudioElement).currentTime,
      }));
    };

    return (
      <div className={className}>
        <audio
          ref={ref}
          src={src}
          controls={true}
          autoPlay={false}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={handlePlay}
          onTimeUpdate={handleTimeUpdate}
        />
        <div className="time">
          <span className="currentTime">{secondToTime(state.currentTime)}</span>
          <span className="split-line">/</span>
          <span className="duration">{secondToTime(state.duration)}</span>
        </div>
      </div>
    );
  },
);

export default Audio;
