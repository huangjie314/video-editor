/*
 * @Author: duiying
 * @CreateDate: Do not edit
 * @LastEditors: hexy.he
 * @LastEditTime: 2022-10-18 20:16:21
 * @Description: ...
 */
import './index.less'
import React, { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import cookie from 'js-cookie'
import { AuthMenu } from 'src/router/interface'
import { getMenuList } from "src/router/index"
import * as Icons from '@ant-design/icons'
import type { MenuProps } from 'antd';
import { Menu } from 'antd';
const customIcons: { [key: string]: any } = Icons

type MenuItem = Required<MenuProps>['items'][number];

function getItem(
  label: React.ReactNode,
  key: React.Key,
  children?: MenuItem[],
  icon?: React.ReactNode,
  type?: 'group',
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
    type,
  } as MenuItem;
}
const rootSubmenuKeys: string[] = [];

function setMuneItem() {
  const menuItemData: AuthMenu[] = getMenuList()
  const menuItems: MenuItem[] = [];
  menuItemData.map(item => {
    rootSubmenuKeys.push(item.key)
    const children: MenuItem[] = []
    item.children?.map(child => {
      children.push(getItem(
        item.title,
        item.key,
        [],
        React.createElement(customIcons[item.icon || 'CodeOutlined']),
      ))
    })
    menuItems.push(getItem(item.title, item.key, children))
  })
  return menuItems
}

const Side: React.FC = () => {
  const [openKeys, setOpenKeys] = useState([rootSubmenuKeys[0]]);

  const onOpenChange: MenuProps['onOpenChange'] = keys => {
    const latestOpenKey = keys.find(key => openKeys.indexOf(key) === -1);
    if (rootSubmenuKeys.indexOf(latestOpenKey!) === -1) {
      setOpenKeys(keys);
    } else {
      setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
    }
  };

  return (
    <div className='video-home-side'>
      Slide
      <Menu
        mode="inline"
        openKeys={openKeys}
        onOpenChange={onOpenChange}
        style={{ width: 256 }}
        items={setMuneItem()}
      />
    </div>

  );
};

export default Side;
