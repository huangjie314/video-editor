import { useRoutes } from "react-router-dom";
import { AuthMenu } from "./types";
import routes from "./routes";

// 需要隐藏菜单等模块的页面
export const hideLayoutPaths: string[] = ["/403", "/404"];

export const getMenuList = (): AuthMenu[] => {
  const menuList: AuthMenu[] = [];
  for (let i = 0; i < routes.length; i++) {
    const routerItem = routes[i];
    if (routerItem.meta) {
      const { title, key = "", path = "", icon = "" } = routerItem.meta;
      const menuItem: AuthMenu = {
        title,
        key,
        path,
        icon,
      };

      routerItem?.children?.map(item => {
        const menuChild: AuthMenu = {
          title: item.meta?.title || "",
          key: item.meta?.key || "",
          path: item.meta?.path || "",
          icon: item.meta?.icon || "",
        };
        menuItem.children?.push(menuChild);
      });
    }
  }
  return menuList;
};

export default () => useRoutes(routes);
