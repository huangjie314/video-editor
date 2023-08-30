import React, { useState } from "react";
import DigitalPane from "./digital-pane";
import TonePane from "./tone-pane";
import ContentPane from "./content-pane";
import DigitalBgPane from "./digital-bg-pane";
import type { TToneItem } from "src/types/api";
import CMaterialPanel from "../components/c-material-panel";

const DigitalHuman: React.FC = () => {
  const [tone, setTone] = useState<Partial<TToneItem>>();

  return (
    <CMaterialPanel
      defaultActiveKey="1"
      items={[
        {
          key: "digitalHumanPane",
          label: `数字人`,
          children: <DigitalPane />,
        },
        {
          key: "digitalHumanBgPane",
          label: `画面`,
          children: <DigitalBgPane />,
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
