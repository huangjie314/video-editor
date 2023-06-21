import React from "react";
import { createRoot } from "react-dom/client";
import { Spin } from "antd";

const loading = {
  show: (text?: string | "加载中") => {
    const dom: HTMLElement = document.createElement("div");
    dom.setAttribute("id", "video-body-loading");
    document.body.appendChild(dom);
    const root = createRoot(dom);
    const node: React.ReactNode = <Spin tip={text} size="large" />;
    root.render(node);
  },
  hide: () => {
    document.body.removeChild(document.getElementById("video-body-loading") as HTMLElement);
  },
};

export default loading;
