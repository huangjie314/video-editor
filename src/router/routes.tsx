import type { RouteObject } from "./types";
import lazyLoad from "./lazyLoad";
import Home from "src/view/home/index";
import Page404 from "src/view/404/index";
import Page403 from "src/view/403/index";

const routes: RouteObject[] = [
  {
    path: "/login",
    element: lazyLoad(() => import("src/view/login")),
  },
  {
    path: "/editor",
    element: lazyLoad(() => import("src/view/editor")),
    meta: {
      title: "编辑",
      auth: ["admin"],
    },
  },
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/403",
    element: <Page403 />,
  },
  {
    path: "*",
    element: <Page404 />,
  },
];

export default routes;
