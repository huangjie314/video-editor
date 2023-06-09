import { useEffect, useRef } from "react";

const videoStyle: React.CSSProperties = {
  // visibility: 'hidden',
};

export default function Video() {
  const videodiv = useRef() as any;
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const videoUrl = new URL('../../assets/video.mp4', import.meta.url).href
  const audioUrl = new URL('../../assets/audio.mp3', import.meta.url).href
  const imageUrl = new URL('../../assets/image.png', import.meta.url).href



  useEffect(() => {
    const stage = new window.createjs.Stage(canvas.current);
    // 视频绘制
    stage.autoClear = false;//可以防止绘制下来的视频闪烁
    videodiv.current.playbackRate = 3;
    videodiv.current.autoplay = true
    const videoBitMap = new window.createjs.Bitmap(videodiv.current);
    const scale = 720 / 1920;
    videoBitMap.scaleX = scale;
    videoBitMap.scaleY = scale;
    stage.addChild(videoBitMap);

    // 图片绘制
    var bgBitMap = new window.createjs.Bitmap(imageUrl);
    bgBitMap.scaleX = 0.05;
    bgBitMap.scaleY = 0.05;
    stage.addChild(bgBitMap);

    // 文字绘制
    var text1 = new window.createjs.Text("Hello World", "20px Arial", "#ff4400"),
      bounds = text1.getBounds();
    stage.addChild(text1);


    window.createjs.Ticker.setFPS(60);
    window.createjs.Ticker.addEventListener('tick', () => {
      stage.update();
    });
  }, [])


  window.createjs.Sound.registerSound(audioUrl, 'Thunder');




  return <>
    <div onClick={() => {
      window.createjs.Sound.play('Thunder');
    }}>qeweqwrqw</div>
    <video
      style={videoStyle}
      width="250"
      ref={videodiv}
      src={videoUrl}
      autoPlay={true}
      muted
    >
    </video>
    <canvas ref={canvas} width="400" height="300"></canvas>

  </>
}