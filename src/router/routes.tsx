import { RouteObject } from "./types";
import lazyLoad from "./lazyLoad";
import Home from "src/view/home/index";
import Page404 from "src/view/404/index";
import Page403 from "src/view/403/index";
import Login from 'src/view/login';

const routes: RouteObject[] = [
  {
    path: "/workSpace",
    element: lazyLoad(() => import("src/view/home/index")),
    meta: {
      key: "home",
      path: "/home",
      title: "",
      auth: ["root", "develop", "test", "read"],
    },
    children: [
      {
        path: "",
        element: lazyLoad(() => import("src/view/workSpace/index")),
        meta: {
          key: "workSpace",
          path: "/home/workSpace",
          title: "创作空间",
          auth: ["root", "develop", "test", "read"],
          icon: "CodeOutlined",
        },
      },
    ],
  },
  {
    path: '/login', 
    element: <Login />,
  },  
  {
    path: '/editor',
    element: <Home/>
  },
  {
    path: "/",
    element: <Home />,
    children: [
      {
        path: "register",
        element: lazyLoad(() => import("src/view/register/index")),
      },
      {
        path: "video",
        element: lazyLoad(() => import("src/view/video/index")),
      },
    ],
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
