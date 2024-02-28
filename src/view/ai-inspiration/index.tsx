import { Outlet, useLocation } from "react-router";
import { Link } from "react-router-dom";
import Layout from "./layout";
import aiChatPng from "./assets/ai-chat.png";
import imageToImagePng from "./assets/image-to-image.png";
import textToImagePng from "./assets/text-to-image.png";

const menus = [
  {
    name: "Ai聊天",
    icon: aiChatPng,
    path: "chat",
  },
  {
    name: "图生图",
    icon: imageToImagePng,
    path: "generate-image",
  },
  {
    name: "文生图",
    icon: textToImagePng,
    path: "generate-image",
  },
];

export default function () {
  const location = useLocation();
  const currentPath = location.pathname.split("/")[2];
  return (
    <Layout>
      <div className="bg-[#F5F7FA] rounded-l-xl basis-[120px] shrink-0 -mr-[10px]">
        {menus.map((item, index) => (
          <Link
            to={item.path}
            key={index}
            className={`w-full h-[134px] text-[#333] flex items-center justify-center flex-col ${
              currentPath === item.path ? "bg-white rounded-l-xl" : ""
            }`}
          >
            <img className="w-[50px] h-[50px]" src={item.icon} alt="icon" />
            <div className="mt-3">{item.name}</div>
          </Link>
        ))}
      </div>
      <div className="flex-1 box-border overflow-hidden">
        <Outlet />
      </div>
    </Layout>
  );
}
