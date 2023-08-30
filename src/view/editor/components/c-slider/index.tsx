import type React from "react";
import styles from "./style.module.less";
import { Slider } from "antd";
import CInputNumber from "../c-input-number";

type TProps = {
  min?: number;
  max?: number;
  suffix?: React.ReactNode;
  value?: number;
  onChange?: (value: number | null) => void;
  style?: React.CSSProperties;
  gutter?: number;
  showInput?: boolean;
  step?: number;
};

const CSlider: React.FC<TProps> = ({
  min,
  max,
  suffix,
  value,
  style,
  gutter = 10,
  showInput = true,
  step = 1,
  onChange,
}) => {
  return (
    <div className={styles.c__slider} style={style}>
      <Slider
        className={styles.slider}
        min={min}
        max={max}
        onChange={onChange}
        value={value}
        step={step}
        trackStyle={{ backgroundColor: "#4C4E4C" }}
        railStyle={{ backgroundColor: "#4C4E4C" }}
      />
      {showInput ? (
        <CInputNumber
          min={min}
          max={max}
          suffix={suffix}
          value={value}
          step={step}
          style={{ marginLeft: gutter + "px" }}
          onChange={onChange}
        />
      ) : null}
    </div>
  );
};

export default CSlider;
