import type React from "react";
import { useState, useEffect } from "react";
import { Collapse, Select } from "antd";
import styles from "./style.module.less";
import CInputNumber from "src/view/editor/components/c-input-number/index";
import CMaterialPanel from "../components/c-material-panel";
import CSlider from "../components/c-slider";
import { useInstance } from "src/hooks/useMaterialMap";
import Picture from "../../video/mateiral/picture";
import { cloneObj } from "src/utils/utils";
import { THRESHOLD } from "src/config/material";
import { support } from "../../video/mateiral/picture";

const PositionAndTransform: React.FC = () => {
  const [instance] = useInstance();
  const [state, setState] = useState({
    x: 0,
    y: 0,
    scale: 1,
    opacity: 0,
    degree: 0,
  });

  useEffect(() => {
    if (instance?.value instanceof Picture) {
      const initital = instance.value.sendData();
      setState(prev => cloneObj(prev, initital));
    }
  }, [instance]);

  const handleChange = (value: number | null, type: string) => {
    setState(prev => ({
      ...prev,
      [type]: value,
    }));
    if (instance?.value instanceof Picture) {
      const setFunName = "set" + type[0].toUpperCase() + type.slice(1);
      // @ts-ignore
      instance.value[setFunName](value);
    }
  };

  return (
    <div>
      <div className={styles.edit__item}>
        <label className={styles.label}>缩放</label>
        <CSlider
          min={THRESHOLD.SCALE[0]}
          max={THRESHOLD.SCALE[1]}
          value={state.scale}
          step={0.1}
          onChange={value => handleChange(value, "scale")}
        />
      </div>
      <div className={styles.edit__item}>
        <label className={styles.label}>坐标</label>
        <CInputNumber
          className="mr-10"
          suffix="X"
          value={state.x}
          onChange={value => handleChange(value, "x")}
        />
        <CInputNumber suffix="Y" value={state.y} onChange={value => handleChange(value, "y")} />
      </div>
      <div className={styles.edit__item}>
        <label className={styles.label}>旋转</label>
        <Select
          className="c-select"
          popupClassName="c-select__popup"
          value={state.degree}
          style={{ width: "80px" }}
          onChange={value => handleChange(value, "degree")}
          options={support.slice(0, -1).map(item => ({ label: item, value: item }))}
        />
      </div>
    </div>
  );
};

export default () => (
  <CMaterialPanel
    defaultActiveKey="editpane"
    items={[
      {
        key: "editpane",
        label: `编辑`,
        children: (
          <Collapse
            items={[
              {
                key: "1",
                label: "位置与变化",
                children: <PositionAndTransform />,
              },
            ]}
            defaultActiveKey={["1"]}
            expandIconPosition="end"
            bordered={false}
            style={{ fontSize: 12 }}
          />
        ),
      },
    ]}
  />
);
