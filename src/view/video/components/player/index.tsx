import "./index.less";
import React, { useEffect, useRef, useState } from "react";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";

const videoStyle: React.CSSProperties = {
  visibility: "hidden",
  position: "absolute",
  left: "-1000",
  right: "-1000",
  zIndex: "100",
};

export default function Video() {
  const videodiv = useRef() as any;
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const currentRate = useAppSelector(state => {
    return state.player.rate;
  });
  const currentSpeed = useAppSelector(state => {
    return state.player.speed;
  });
  const [videoWidth, setVideoWidth] = useState<number>();
  const [videoHeight, setVideoHeight] = useState<number>();
  const isPause = useAppSelector((state: RootState) => state.player.isPause);

  // const videoUrl = new URL("src/assets/video.mp4", import.meta.url).href;
  const videoUrl =
    "https://outin-ca2aab8bad2511e9b12400163e1c9256.oss-cn-shanghai.aliyuncs.com/customerTrans/7d05b5a381ec6c706e352e241f652337/b7b890f-1878d131ef9-0000-0000-013-7f844.mp4";
  const audioUrl = new URL("src/assets/audio.mp3", import.meta.url).href;
  const imageUrl = new URL("src/assets/image.png", import.meta.url).href;
  const stage: any = new window.createjs.Stage(canvas.current);
  const previewContain = new window.createjs.Container();
  stage.addChild(previewContain);
  stage.autoClear = false; //可以防止绘制下来的视频闪烁
  window.createjs.Ticker.setFPS(60);
  window.createjs.Ticker.addEventListener("tick", () => {
    stage.update();
  });
  window.createjs.Sound.registerSound(audioUrl, "Thunder");
  useEffect(() => {
    //TODO:获取图片宽高
    videodiv.current.addEventListener("canplay", (e: any) => {
      // 绘制视频
      setVideoWidth(e?.target?.videoWidth); // 这是获取视频源，宽高， clientWidth是video的宽高
      setVideoHeight(e?.target?.videoHeight);
    });
  }, []);

  useEffect(() => {
    videodiv.current.playbackRate = currentSpeed.value;
  }, [currentSpeed]);

  useEffect(() => {
    if (!videoHeight || !videoWidth || !previewContain) {
      return;
    }
    previewContain.removeAllChildren();
    const square = new window.createjs.Shape();
    square.graphics.beginFill("#000").drawRect(0, 0, canvas.current?.width, canvas.current?.height);
    previewContain.addChild(square);

    const videoBitMap = new window.createjs.Bitmap(videodiv.current);
    // rate.height 或者 rate.width
    const scale = currentRate.height / videoHeight;
    const canvasPaddingLeft = (currentRate.width - videoWidth * scale) / 2;
    videoBitMap.x = canvasPaddingLeft;
    videoBitMap.scale = scale;
    previewContain.addChild(videoBitMap);
    // 图片绘制
    const bgBitMap = new window.createjs.Bitmap(imageUrl);
    bgBitMap.scaleX = 0.05;
    bgBitMap.scaleY = 0.05;
    bgBitMap.x = canvasPaddingLeft;
    previewContain.addChild(bgBitMap);

    // 文字绘制
    const text1 = new window.createjs.Text("Hello World", "20px Arial", "#ff4400");
    // bounds = text1.getBounds();
    previewContain.addChild(text1);
  }, [videoWidth, videoHeight, currentRate, previewContain, imageUrl]);
  useEffect(() => {
    if (!isPause) {
      videodiv.current.play(); // 播放
      window.createjs.Sound.play("Thunder"); //声音播放
    } else {
      videodiv.current.pause(); // 暂停
      window.createjs.Sound.stop("Thunder"); //声音暂停
    }
  }, [isPause]);
  return (
    <>
      <div className="video-player-frame">
        <video
          style={videoStyle}
          width="250"
          ref={videodiv}
          src={videoUrl}
          autoPlay={false}
          muted
        ></video>
        <canvas
          className="video-player-canvas"
          ref={canvas}
          width={currentRate.width}
          height={currentRate.height}
        ></canvas>
      </div>
    </>
  );
}
