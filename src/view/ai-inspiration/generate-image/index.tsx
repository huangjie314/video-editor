import { useNavigate } from "react-router";
import { Flex } from "antd";
import ImageGenerateArea from "./components/GenerateArea";
import Panel from "./components/Panel";
import { useState } from "react";
import Layout from "../layout";
import aiChatPng from "../assets/ai-chat.png";
import imageToImagePng from "../assets/image-to-image.png";
import textToImagePng from "../assets/text-to-image.png";

interface IMenuItem {
  key: string;
  name: string;
  icon: string;
  path?: string;
}

const menus: IMenuItem[] = [
  {
    key: "chat",
    name: "Ai聊天",
    icon: aiChatPng,
    path: "/ai-inspiration/chat",
  },
  {
    key: "imageToimage",
    name: "图生图",
    icon: imageToImagePng,
  },
  {
    key: "textToImage",
    name: "文生图",
    icon: textToImagePng,
  },
];

export default function () {
  const [activeKey, setActiveKey] = useState<string>("imageToimage");
  const navigate = useNavigate();

  const handleClick = (item: IMenuItem) => {
    if (item.key === activeKey) return;
    if (item.path) {
      navigate(item.path);
      return;
    }
    setActiveKey(item.key);
  };

  const type = activeKey === "imageToimage" ? "image" : "text";

  return (
    <Layout>
      <div className="bg-[#F7F9FB] rounded-l-xl basis-[120px] shrink-0 -mr-[10px]">
        {menus.map(item => (
          <div
            onClick={() => handleClick(item)}
            key={item.key}
            className={`cursor-pointer w-full h-[134px] text-[#333] flex items-center justify-center flex-col ${
              activeKey === item.key ? "bg-white rounded-l-xl" : ""
            }`}
          >
            <img className="w-[50px] h-[50px]" src={item.icon} alt="icon" />
            <div className="mt-3">{item.name}</div>
          </div>
        ))}
      </div>
      <div className="flex-1 box-border overflow-hidden">
        <Flex className="size-full">
          <Flex className="basis-[450px] bg-white rounded-xl px-[20px] py-[30px]" vertical gap={30}>
            <Panel type={type} />
          </Flex>
          <ImageGenerateArea />
        </Flex>
      </div>
    </Layout>
  );
}
