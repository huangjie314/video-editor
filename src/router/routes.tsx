import { RouteObject } from "./types";
import lazyLoad from "./lazyLoad";
import Home from "src/view/home/index";
import Page404 from "src/view/404/index";
import Page403 from "src/view/403/index";
import Login from "src/view/login";
import Editor from "src/view/editor";

const routes: RouteObject[] = [
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/editor",
    element: <Editor />,
  },
  {
    path: "/",
    element: <Home />,
    children: [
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
