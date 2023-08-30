import "./index.less";
import { InputNumber, Slider } from "antd";
import { useEffect, useState } from "react";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import DigitalMan from "src/view/video/mateiral/digitalMan";
export interface ISynthsisFormData {
  scale: number;
  x: number;
  y: number;
}

export default function Attribute() {
  const selectInstance = useAppSelector((state: RootState) => state.player.selectInstance);
  const { scale = 1, x, y } = selectInstance?.value.getPosAndScale() || { x: 0, y: 0, scale: 1 };
  const [scaleSilid, setScaleSilid] = useState(scale * 100);
  const [scaleNum, setScaleNum] = useState(scale * 100);
  const [xNum, setXNum] = useState(x);
  const [yNum, setYNum] = useState(y);
  const [maxScale, setMaxScale] = useState(100);
  const [minScale, setMinScale] = useState(10);

  useEffect(() => {
    if (!selectInstance || !(selectInstance.value instanceof DigitalMan)) {
      return;
    }
    const { scale = 1, x, y } = selectInstance.value.getPosAndScale() || { x: 0, y: 0, scale: 1 };
    const { maxScale = 1, minScale = 0.1 } = selectInstance.value;
    setScaleSilid((scale * 100) / maxScale);
    setScaleNum(scale * 100);
    setXNum(x);
    setYNum(y);
    setMaxScale(maxScale * 100);
    setMinScale(minScale * 100);
  }, [selectInstance]);

  useEffect(() => {
    if (!selectInstance || !(selectInstance.value instanceof DigitalMan)) {
      return;
    }
    selectInstance?.value.setScale(scaleNum / 100);
    selectInstance?.value.setX(xNum);
    selectInstance?.value.setY(yNum);
    selectInstance?.value.reRender();
  }, [selectInstance, xNum, yNum, scaleNum]);

  const handleSliderChange = (value: number) => {
    const rate = maxScale / 100;
    const tempValue = value * rate;
    handleSliderNumChange(tempValue);
  };

  const handleSliderNumChange = (value: number | null) => {
    if (!value || value < minScale) {
      value = minScale;
    } else if (value >= maxScale) {
      value = maxScale;
    }
    setScaleSilid((value / maxScale) * 100);
    setScaleNum(value);
  };

  const handleXInputChange = (value: number | null) => {
    if (!value) {
      value = 0;
    }
    setXNum(value);
  };
  const handleYInputChange = (value: number | null) => {
    if (!value) {
      value = 0;
    }
    setYNum(value);
  };
  return (
    <>
      <div className="editor-attribute">
        <div className="attribute-label">位置与变化</div>

        <div className="attribute-form">
          <div className="attribute-form-item-label">缩放</div>
          <Slider
            onChange={handleSliderChange}
            defaultValue={scaleSilid}
            value={scaleSilid}
            tooltip={{ open: false }}
          />
          <InputNumber
            onChange={handleSliderNumChange}
            addonAfter="%"
            min={minScale}
            max={maxScale}
            value={scaleNum}
          />
          <div className="attribute-form-item-label posiiton-label">位置</div>
          <InputNumber
            onChange={handleXInputChange}
            addonAfter="x"
            value={xNum}
            defaultValue={xNum}
          />
          <InputNumber
            onChange={handleYInputChange}
            addonAfter="y"
            value={yNum}
            defaultValue={yNum}
          />
        </div>
      </div>
    </>
  );
}
