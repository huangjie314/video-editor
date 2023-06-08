# README

## video-edit - 视频编辑器


### src 目录结构
```shell
src
├─ api                  # api接口统一封装
├─ assets               # 静态资源
├─ components           # 公共组件封装
├─ config               # 全局配置信息
├─ router               # 全局路由配置
├─ utils                # 全局公共方法封装
├─ view                 # 页面
├─ main.tsx             # 项目入口
├─ vite-env.d.ts        # ts type
```

### 开发规范

#### 开发启动
1. yarn dev 命令启动

#### CSS
1. 采用BEM（Block-Element-Modifier）方式来取class名称
2. 项目没有类似vue的scoped功能，一定要严格按照BEM方式来取class名称，防止样式冲突

#### api 传参
1. cookieTicket cookieUid cookieUserName cookieUserId 四个是公共字段，每个get、post接口都会有，业务传参请勿使用这四个参数