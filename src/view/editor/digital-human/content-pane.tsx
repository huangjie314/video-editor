import React from "react";
import { Input, Select, Checkbox } from "antd";
import styles from "./style.module.less";
import type { CheckboxChangeEvent } from "antd/es/checkbox";

const { TextArea } = Input;

const handleChange = (value: string) => {
  console.log(`selected ${value}`);
};

const onChange = (e: CheckboxChangeEvent) => {
  console.log(`checked = ${e.target.checked}`);
};

const driveList = [
  { value: "文本驱动", label: "文本驱动" },
  { value: "音频驱动", label: "音频驱动" },
];

const ContentPane: React.FC = () => {
  return (
    <div className={styles.content__pane}>
      <div className={styles.content__pane__top}>
        <Select
          className={styles.select}
          defaultValue="文本驱动"
          onChange={handleChange}
          options={driveList}
        />
        <Checkbox onChange={onChange} className={styles.checkbox}>
          显示字幕
        </Checkbox>
      </div>
      <div className={styles.content__pane__bottom}>
        <TextArea
          showCount
          maxLength={5000}
          className={styles.textarea}
          style={{ resize: "none" }}
          bordered={false}
          placeholder="输入文本"
        />
      </div>
    </div>
  );
};

export default ContentPane;
