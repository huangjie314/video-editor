import { Menu } from "antd";
import type { MenuProps } from "antd";
import { useNavigate } from "react-router-dom";
import React from "react";

type MenuItem = Required<MenuProps>["items"][number];

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[],
  type?: "group",
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
    type,
  };
}

const items: MenuProps["items"] = [
  getItem(
    "Group",
    "grp",
    null,
    [getItem("login", "login"), getItem("register", "register"), getItem("video", "video")],
    "group",
  ),
];

export default function Slider() {
  const navigate = useNavigate();
  const onClick: MenuProps["onClick"] = e => {
    console.log("click ", e);
    navigate(`/${e.key}`);
  };
  return (
    <Menu
      mode="inline"
      defaultSelectedKeys={["1"]}
      defaultOpenKeys={["sub1"]}
      style={{ height: "100%", borderRight: 0 }}
      items={items}
      onClick={onClick}
    />
  );
}
