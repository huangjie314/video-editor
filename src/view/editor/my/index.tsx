import React from "react";
import WorksPane from "./works-pane";
import DraftPane from "./draft-pane";
import CMaterialPanel from "../components/c-material-panel";

const My: React.FC = () => (
  <CMaterialPanel
    defaultActiveKey="1"
    items={[
      {
        key: "works",
        label: `作品`,
        children: <WorksPane />,
      },
      {
        key: "draft",
        label: `草稿`,
        children: <DraftPane />,
      },
    ]}
  />
);

export default My;
