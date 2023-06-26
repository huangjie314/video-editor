import { useRoutes } from "react-router-dom";
import type { NavigateFunction } from "react-router/lib/hooks.d.ts";
import { AuthMenu } from "./types";
import routes from "./routes";
import { fetchUserDetail } from "src/api/user";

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

const Routes = () => {
  const element = useRoutes(routes);
  return element;
};

export const onRouterBefore = (location: Location, next: NavigateFunction) => {
  const { pathname } = location;
  if (pathname === "/editor") {
    fetchUserDetail().then(res => {
      if (!res) {
        next("/login", { replace: true });
      }
    });
  }
};

export default Routes;
