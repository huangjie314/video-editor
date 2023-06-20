import React, { useState } from "react";
import { Tabs } from "antd";
import styles from "./style.module.less";
import DigitalPane from "./digital-pane";
import TonePane from "./tone-pane";
import ContentPane from "./content-pane";

const onChange = (key: string) => {
  console.log(key);
};

const DigitalHuman: React.FC = () => {
  const [timbreId, setTimbreId] = useState<number>(0);

  const onSelectTone = (id: number) => {
    setTimbreId(id);
  };

  return (
    <Tabs
      defaultActiveKey="1"
      tabBarGutter={0}
      className={styles.digital_human_tabs}
      onChange={onChange}
      items={[
        {
          key: "digitalHumanPane",
          label: `数字人`,
          children: <DigitalPane />,
        },
        {
          key: "tonePane",
          label: `音色`,
          children: <TonePane onSelectTone={onSelectTone} />,
        },
        {
          key: "contentPane",
          label: `内容`,
          children: <ContentPane timbreId={timbreId} />,
        },
      ]}
    />
  );
};

export default DigitalHuman;
