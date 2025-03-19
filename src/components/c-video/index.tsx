import React, { useState, useEffect, useRef } from "react";
import styles from "./style.module.less";

interface CVideoProps {
  src: string;
  poster?: string;
  lazy?: boolean;
  width?: string | number;
  height?: string | number;
  onLoadedData?: () => void;
  onError?: () => void;
  onTimeUpdate?: () => void;
  onEnded?: () => void;
}

const CVideo: React.FC<CVideoProps> = props => {
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [error, setError] = useState(false);

  const videoRef = useRef<HTMLDivElement>(null);
  const observer = useRef<IntersectionObserver>();

  useEffect(() => {
    const lazyVideo = () => {
      if (!videoRef.current) return;

      observer.current = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              observer.current?.unobserve(entry.target);
              loadVideo();
            }
          });
        },
        { threshold: 0.1 }, // 当元素 10% 可见时触发
      );

      observer.current.observe(videoRef.current);
    };

    if (props.lazy && videoRef.current) {
      lazyVideo();
    } else {
      loadVideo();
    }

    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
    };
  }, [props.src, props.lazy]);

  const loadVideo = () => {
    setLoadingVideo(true);
    setError(false);
  };

  const handleVideoLoaded = () => {
    props.onLoadedData?.();
  };

  const handleVideoError = () => {
    setError(true);
    props.onError?.();
  };

  const handleVideoTimeUpdate = () => {
    props.onTimeUpdate?.();
  };

  const handleVideoEnded = () => {
    props.onEnded?.();
  };

  const videoStyles = () => {
    const style: React.CSSProperties = {};
    if (props.width) {
      style.width = typeof props.width === "number" ? `${props.width}px` : props.width;
    }
    if (props.height) {
      style.height = typeof props.height === "number" ? `${props.height}px` : props.height;
    }
    return style;
  };

  return (
    <div className={styles.c_video} ref={videoRef} style={videoStyles()}>
      {loadingVideo && !error ? (
        <div className={styles.c_video_thumb} key={props.src}>
          <video
            controls
            poster={props.poster}
            preload="metadata"
            onLoadedData={handleVideoLoaded}
            onError={handleVideoError}
            onTimeUpdate={handleVideoTimeUpdate}
            onEnded={handleVideoEnded}
          >
            <source src={props.src} type="video/mp4" />
            <source src={props.src} type="video/webm" />
            <source src={props.src} type="video/ogg" />
            Your browser does not support the video tag.
          </video>
        </div>
      ) : error ? (
        <div className={styles.c_video_error}>Failed to load video.</div>
      ) : null}
    </div>
  );
};

export default CVideo;
