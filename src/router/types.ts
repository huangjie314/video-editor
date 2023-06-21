import React from "react";

export interface MetaProps {
  title: string;
  key?: string;
  path?: string;
  auth: string[];
  icon?: string;
}

export interface RouteObject {
  children?: RouteObject[];
  element: React.ReactNode;
  path: string;
  meta?: MetaProps;
}

export interface AuthMenu {
  title: string;
  key: string;
  path: string;
  icon?: string; // icon 获取 https://ant.design/components/icon-cn/
  children?: AuthMenu[];
}
