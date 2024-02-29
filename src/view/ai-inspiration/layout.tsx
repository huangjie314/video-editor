import React from "react";
import { ConfigProvider } from "antd";

const Layout: React.FC<{ children: React.ReactNode }> = props => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#3A8EF0",
          colorBgContainer: "rgba(0,0,0,1)",
          colorTextPlaceholder: "#999",
          controlOutline: "transparnt",
          colorBorder: "rgba(217, 217, 217, 0.5)",
          borderRadius: 4,
          borderRadiusLG: 6,
          colorText: "#333",
          colorFillSecondary: "rgba(30, 30, 30, 1)",
        },
      }}
    >
      <div className="w-full h-full p-5 bg-[#EDF2F6] min-w-[1400px] overflow-x-auto">
        <div className="flex w-full h-full">{props.children}</div>
      </div>
    </ConfigProvider>
  );
};

export default Layout;
