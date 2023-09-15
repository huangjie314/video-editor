import "./index.less";
import { useEffect, useState } from "react";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import DigitalMan from "src/view/video/mateiral/digitalMan";
import CInputNumber from "../components/c-input-number";
import CSlider from "../components/c-slider";

export default function Attribute() {
  const selectInstance = useAppSelector((state: RootState) => state.player.selectInstance);

  const [state, setState] = useState({
    x: 0,
    y: 0,
    scale: 1,
    minScale: 1,
    maxScale: 1,
  });

  useEffect(() => {
    if (!selectInstance || !(selectInstance.value instanceof DigitalMan)) {
      return;
    }
    const { scale = 1, x = 0, y = 0 } = selectInstance.value.getPosAndScale();
    const { maxScale = 1, minScale = 0.1 } = selectInstance.value;

    setState(prev => ({
      ...prev,
      x,
      y,
      scale: scale,
      minScale: minScale,
      maxScale: maxScale,
    }));
  }, [selectInstance]);

  const handleChange = (value: number | null, prop: string) => {
    setState(prev => ({
      ...prev,
      [prop]: value,
    }));
    const setFunName = "set" + prop[0].toUpperCase() + prop.slice(1);
    if (selectInstance) {
      // @ts-ignore
      selectInstance.value[setFunName](value);
      selectInstance.value.reRender();
    }
  };

  return (
    <>
      <div className="editor-attribute">
        <div className="attribute-label">位置与变化</div>

        <div className="attribute-form">
          <div className="attribute-form-item-label">缩放</div>
          <CSlider
            min={state.minScale}
            max={state.maxScale}
            step={0.1}
            value={state.scale}
            onChange={value => handleChange(value, "scale")}
          />
          <div className="attribute-form-item-label positon-label">坐标</div>
          <CInputNumber
            className="mr-10"
            suffix="X"
            value={state.x}
            onChange={value => handleChange(value, "x")}
            style={{ flexShrink: 0 }}
          />
          <CInputNumber
            suffix="Y"
            value={state.y}
            onChange={value => handleChange(value, "y")}
            style={{ flexShrink: 0 }}
          />
        </div>
      </div>
    </>
  );
}
