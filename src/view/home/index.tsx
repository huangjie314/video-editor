import React from "react";
import "./index.less";
import { Outlet } from "react-router-dom";
import { Layout } from "antd";
import Header from "./header/index";
import Slider from "./slider/index";

const headerStyle: React.CSSProperties = {
  textAlign: "center",
  color: "#fff",
  height: 64,
  paddingInline: 50,
  lineHeight: "64px",
  backgroundColor: "#7dbcea",
};

const contentStyle: React.CSSProperties = {};

const siderStyle: React.CSSProperties = {
  textAlign: "center",
  lineHeight: "120px",
  color: "#fff",
  backgroundColor: "#3ba0e9",
};

const Component: React.FC = () => {
  return (
    <Layout>
      <Layout.Header style={headerStyle}>
        <Header />
      </Layout.Header>
      <Layout hasSider>
        <Layout.Sider style={siderStyle}>
          <Slider />
        </Layout.Sider>
        <Layout.Content style={contentStyle}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  );
};

export default Component;
