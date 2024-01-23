import { Outlet, useLocation } from "react-router";
import AiChatIcon from './assets/ai-chat.png'
import { Link } from "react-router-dom";
import { ConfigProvider } from "antd";

const menus = [
    {
        name: 'Ai聊天',
        icon: AiChatIcon,
        path: 'chat'
    }
]

export default function () {
    const location = useLocation();
    const currentPath = location.pathname.split('/')[2];
    return (
        <ConfigProvider theme={{
            token: {
                colorPrimary: "#3A8EF0",
                colorBgContainer: "rgba(0,0,0,1)",
                colorTextPlaceholder: "#999",
                controlOutline: "transparnt",
                colorBorder: "rgba(217, 217, 217, 0.5)",
                borderRadius: 4,
                borderRadiusLG: 6,
                colorText: "#333",
                colorFillSecondary: "rgba(30, 30, 30, 1)",
            }
        }}>
            <div className="w-full h-full p-5 bg-[#EDF2F6] min-w-[1400px] overflow-x-auto">
                <div className="flex w-full h-full">
                    <div className="bg-[#F7F9FB] rounded-l-xl basis-[120px] shrink-0">
                        {
                            menus.map((item, index) => (
                                <Link to={item.path} key={index} className={`w-full h-[134px] text-[#333] flex items-center justify-center flex-col ${currentPath === item.path ? 'bg-white rounded-l-xl' : ''}`}>
                                    <img className="w-[50px] h-[50px]" src={item.icon} alt="icon" />
                                    <div className="mt-3">{item.name}</div>
                                </Link>
                            ))
                        }
                    </div>
                    <div className="flex-1 box-border overflow-hidden">
                        <Outlet />
                    </div>
                </div>
            </div>
        </ConfigProvider>
    )
}