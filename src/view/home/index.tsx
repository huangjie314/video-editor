import React from 'react'
import './index.less'
import { NavLink } from 'react-router-dom'
import { Button } from 'antd'
// import Header from "src/components/header"
import Side from "src/components/side";
import { useOutlet, useNavigate  } from 'react-router-dom'; 
import { Layout, Menu } from 'antd';
import type { MenuProps } from 'antd';

const { Header, Sider, Content } = Layout;

const headerStyle: React.CSSProperties = {
  textAlign: 'center',
  color: '#fff',
  height: 64,
  paddingInline: 50,
  lineHeight: '64px',
  backgroundColor: '#7dbcea',
};

const contentStyle: React.CSSProperties = {
  color: '#fff',
};

const siderStyle: React.CSSProperties = {
  textAlign: 'center',
  lineHeight: '120px',
  color: '#fff',
  backgroundColor: '#3ba0e9',
};

type MenuItem = Required<MenuProps>['items'][number];

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[],
  type?: 'group',
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
    type,
  }
}

const items: MenuProps['items'] = [
  getItem('Group', 'grp', null, [getItem('login', 'login'), getItem('register', 'register')], 'group'),
];

const Component: React.FC = () => {
  const outlet = useOutlet();
  const navigate = useNavigate(); 
  const onClick: MenuProps['onClick'] = (e) => {
    console.log('click ', e);
    navigate(`/${e.key}`);
  };

	return (
		<Layout>
      <Header style={headerStyle}>Header</Header>
      <Layout hasSider>
        <Sider style={siderStyle}>
          <Menu mode="inline"
            defaultSelectedKeys={['1']}
            defaultOpenKeys={['sub1']}
            style={{ height: '100%', borderRight: 0 }}
            items={items} 
            onClick={onClick}
            />
        </Sider>
        <Content style={contentStyle}>
          {outlet}
        </Content>
      </Layout>
    </Layout>
	)
}

export default Component
