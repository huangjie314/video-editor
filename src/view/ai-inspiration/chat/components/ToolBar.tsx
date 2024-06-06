import type React from "react";
import { useMount } from "ahooks";
import { Select } from "antd";
import { useState } from "react";
import { getGPTModelList } from "src/api/gpt";
import styles from "../style.module.less";

const ToolBar: React.FC<{
  model: string;
  disabled?: boolean;
  onChange: (item: { value: number; label: string }) => void;
}> = ({ model, disabled, onChange }) => {
  const [modelList, setModelList] = useState<{ value: number; label: string }[]>([]);

  useMount(() => {
    getGPTModelList().then(res => {
      setModelList(res);
    });
  });

  const value = modelList.find(item => item.label === model);

  return (
    <div className={styles.toolbar}>
      <Select
        className={styles.select}
        style={{ width: 150 }}
        value={value}
        disabled={disabled}
        options={modelList}
        labelInValue
        onChange={onChange}
      />
    </div>
  );
};

export default ToolBar;
