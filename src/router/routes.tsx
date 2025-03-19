import type { RouteObject } from "./types";
import lazyLoad from "./lazyLoad";
import Home from "src/view/home/index";
import Page404 from "src/view/404/index";
import Page403 from "src/view/403/index";
import AiInpiration from "src/view/ai-inspiration";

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
    path: "/ai-inspiration",
    element: <AiInpiration />,
    children: [
      {
        path: "chat",
        element: lazyLoad(() => import("src/view/ai-inspiration/chat")),
      },
    ],
  },
  {
    path: "/ai-inspiration/generate-image",
    element: lazyLoad(() => import("src/view/ai-inspiration/generate-image/index")),
  },
  {
    path: "/backend/tasks",
    element: lazyLoad(() => import("src/view/backend/tasks/index")),
    meta: {
      title: "任务列表",
      auth: ["admin"],
    },
  },
  {
    path: "/backend/mix-tmpl",
    element: lazyLoad(() => import("src/view/backend/mix-tmpl/index")),
    meta: {
      title: "混剪视频列表",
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
