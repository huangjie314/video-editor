import styles from "./style.module.less";
import React from "react";
import { useState } from "react";
import { classNames } from "utils/utils";
import { useMount } from "ahooks";
import lazyLoad from "src/router/lazyLoad";
import { Tooltip } from "antd";
import MyInfoCard from "../my/my-info-card";
import { fetchUserDetail } from "src/api/user";
import { useUserEquityList } from "src/hooks/useMyStore";

export type TMenuItem = {
  key: string;
  icon: string;
  activeIcon: string;
  label: string;
  element: React.ReactNode;
};

const items: TMenuItem[] = [
  {
    key: "digitalHuman",
    icon: new URL("src/assets/image/icon-digitalman.png", import.meta.url).href,
    activeIcon: new URL("src/assets/image/icon-digitalman-active.png", import.meta.url).href,
    label: "数字人编辑",
    element: lazyLoad(() => import("../digital-human")),
  },
  {
    key: "bgEdit",
    icon: new URL("src/assets/image/icon-bg.png", import.meta.url).href,
    activeIcon: new URL("src/assets/image/icon-bg-active.png", import.meta.url).href,
    label: "背景编辑",
    element: lazyLoad(() => import("../bg-edit")),
  },
  {
    key: "musicEdit",
    icon: new URL("src/assets/image/icon-music.png", import.meta.url).href,
    activeIcon: new URL("src/assets/image/icon-music-active.png", import.meta.url).href,
    label: "配乐编辑",
    element: lazyLoad(() => import("../music-edit")),
  },
  {
    key: "my",
    icon: new URL("src/assets/image/icon-my.png", import.meta.url).href,
    activeIcon: new URL("src/assets/image/icon-my-active.png", import.meta.url).href,
    label: "我的",
    element: lazyLoad(() => import("../my")),
  },
];

type TSliderProps = {
  onClickSliderItem(p: TMenuItem): void;
};

const Slider: React.FC<TSliderProps> = props => {
  const [activeKey, setActiveKey] = useState<string>(items[0].key);
  const [userDetail, setUserDetail] = useState();
  const [, setUserEquityList] = useUserEquityList();

  useMount(() => {
    props.onClickSliderItem(items.find(item => item.key === activeKey)!);
    getUserDetail();
  });

  const onClick = (item: TMenuItem) => {
    setActiveKey(item.key);
    props.onClickSliderItem(item);
  };

  const getUserDetail = () => {
    fetchUserDetail().then(res => {
      if (res) {
        setUserDetail(res);
        setUserEquityList(res.userEquityList);
      }
    });
  };

  const onOpenChange = (open: boolean) => {
    if (open) {
      getUserDetail();
    }
  };

  const renderItem = (item: TMenuItem) => (
    <li
      className={classNames([
        styles.menu__item,
        styles[item.key],
        activeKey === item.key ? styles["is--active"] : null,
      ])}
      onClick={() => onClick(item)}
    >
      <div
        className={styles.menu__sprite}
        style={{
          backgroundImage: `url(${item[activeKey === item.key ? "activeIcon" : "icon"]}`,
        }}
      ></div>
      <span className={styles.menu__text}>{item.label}</span>
    </li>
  );

  return (
    <div className={styles.menu}>
      <ul>
        {items.map(item => (
          <div key={item.key}>
            {item.key === "my" ? (
              <Tooltip
                onOpenChange={onOpenChange}
                title={<MyInfoCard userDetail={userDetail} />}
                color="transparent"
                placement="leftTop"
              >
                {renderItem(item)}
              </Tooltip>
            ) : (
              renderItem(item)
            )}
          </div>
        ))}
      </ul>
    </div>
  );
};

export default Slider;
