import { CaretUpOutlined, CaretDownOutlined } from "@ant-design/icons";
import { InputNumber } from "antd";
import type React from "react";
import styles from "./style.module.less";
import { classNames } from "src/utils/utils";

type TProps = {
  min?: number;
  max?: number;
  suffix?: React.ReactNode;
  value?: number;
  onChange?: (value: number | null) => void;
  style?: React.CSSProperties;
  className?: string;
  step?: number;
};

const CInputNumber: React.FC<TProps> = ({
  className = "",
  min,
  max,
  suffix,
  value,
  style,
  step = 1,
  onChange,
}) => {
  return (
    <InputNumber
      style={style}
      className={classNames(styles.input__number, className)}
      min={min}
      max={max}
      prefix={suffix}
      value={value}
      step={step}
      onChange={onChange}
      controls={{
        upIcon: <CaretUpOutlined />,
        downIcon: <CaretDownOutlined />,
      }}
    />
  );
};

export default CInputNumber;
