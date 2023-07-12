import "./index.less";
import { InputNumber, Slider } from "antd";
import { useEffect, useState } from "react";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
export interface ISynthsisFormData {
  scale: number;
  x: number;
  y: number;
}

export default function Attribute() {
  const positionAndScale = useAppSelector(
    (state: RootState) => state.player.digitalManPositionAndScale,
  );
  const selectInstance = useAppSelector((state: RootState) => state.player.selectInstance);
  const { scale = 1, x, y } = positionAndScale || { x: 0, y: 0, scale: 1 };
  const [scaleSilid, setScaleSilid] = useState(scale * 100);
  const [scaleNum, setScaleNum] = useState(scale * 100);
  const [xNum, setXNum] = useState(x);
  const [yNum, setYNum] = useState(y);

  useEffect(() => {
    const { scale = 0, x, y } = positionAndScale || { x: 0, y: 0, scale: 1 };
    setScaleSilid(scale * 100);
    setScaleNum(scale * 100);
    setXNum(x);
    setYNum(y);
  }, [positionAndScale]);

  const handleSliderChange = (value: number | null) => {
    if (!value || value < 10) {
      value = 10;
    }
    setScaleSilid(value);
    setScaleNum(value);
    selectInstance?.value.setScale(value / 100);
  };

  const handleXInputChange = (value: number | null) => {
    if (!value) {
      value = 0;
    }
    setXNum(value);
    selectInstance?.value.setX(value);
  };
  const handleYInputChange = (value: number | null) => {
    if (!value) {
      value = 0;
    }
    setYNum(value);
    selectInstance?.value.setY(value);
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
            onChange={handleSliderChange}
            addonAfter="%"
            min={10}
            max={100}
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
