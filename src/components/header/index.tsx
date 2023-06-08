/*
 * @Author: duiying
 * @CreateDate: Do not edit
 * @LastEditors: hexy.he
 * @LastEditTime: 2022-10-18 20:16:21
 * @Description: ...
 */
import './index.less'
import React from 'react'
import { NavLink } from 'react-router-dom'

const Header: React.FC = () => {
	return (
		<div className='video-home-header'>
      <NavLink to="/">
			  <div className='video-home-logo'><span className='video-home-name'>hello</span></div>
      </NavLink>
		</div>
	)
}

export default Header
