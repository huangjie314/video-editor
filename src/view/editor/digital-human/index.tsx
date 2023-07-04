import React, { useState } from "react";
import { Tabs } from "antd";
import styles from "./style.module.less";
import DigitalPane from "./digital-pane";
import TonePane from "./tone-pane";
import ContentPane from "./content-pane";
import type { TToneItem } from "src/types/api";

const DigitalHuman: React.FC = () => {
  const [tone, setTone] = useState<Partial<TToneItem>>();

  return (
    <Tabs
      defaultActiveKey="1"
      tabBarGutter={0}
      className={styles.digital_human_tabs}
      items={[
        {
          key: "digitalHumanPane",
          label: `数字人`,
          children: <DigitalPane />,
        },
        {
          key: "tonePane",
          label: `音色`,
          children: <TonePane onSelectTone={setTone} />,
        },
        {
          key: "contentPane",
          label: `内容`,
          children: <ContentPane tone={tone} />,
        },
      ]}
    />
  );
};

export default DigitalHuman;
