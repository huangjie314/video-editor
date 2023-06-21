import React from "react";
import { NavLink } from "react-router-dom";
import { Button } from "antd";

const Component: React.FC = () => {
  return (
    <div className="video-403-404">
      <img src="/404.svg" className="video-403-404-left" />
      <div className="video-403-404-right">
        <div className="video-403-404-title">Orz... 404 页面飞了！！！</div>
        <NavLink to="/">
          <Button type="primary">回首页</Button>
        </NavLink>
      </div>
    </div>
  );
};

export default Component;
