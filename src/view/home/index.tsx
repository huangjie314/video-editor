import React from "react";
import styles from "./index.module.less";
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

const siderStyle: React.CSSProperties = {
  textAlign: "center",
  lineHeight: "120px",
  color: "#fff",
  backgroundColor: "#3ba0e9",
};

const Component: React.FC = () => {
  return (
    <Layout style={{ height: "100vh" }}>
      <Layout.Header style={headerStyle}>
        <Header />
      </Layout.Header>
      <Layout hasSider style={{ height: "100%" }}>
        <Layout.Sider style={siderStyle}>
          <Slider />
        </Layout.Sider>
        <Layout.Content className={styles.layoutContent}>
          <div className={styles.materialSection}>
            <Outlet />
          </div>
          <div className={styles.previewSection}>
            <div className={styles.bottomSection}></div>
          </div>
        </Layout.Content>
      </Layout>
    </Layout>
  );
};

export default Component;
