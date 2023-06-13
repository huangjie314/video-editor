import styles from "./style.module.less";
import DigitalHuman from "../digital-human";
import BgEdit from "../bg-edit";
import React from "react";
import {useState} from 'react';
import { classNames } from 'utils/utils';

export type TMenuItem = {
  key: string;
  icon: string;
  label: string;
  element: React.ReactNode;
};

const items: TMenuItem[] = [
  {
    key: "digital-human",
    icon: new URL("src/assets/image/icon-digital-man.png", import.meta.url).href,
    label: "数字人编辑",
    element: <DigitalHuman />,
  },
  {
    key: "bg",
    icon: new URL("src/assets/image/icon-bg.png", import.meta.url).href,
    label: "背景编辑",
    element: <BgEdit />,
  },
  {
    key: "music",
    icon: new URL("src/assets/image/icon-music.png", import.meta.url).href,
    label: "音乐编辑",
    element: <BgEdit />,
  },
  {
    key: "my",
    icon: new URL("src/assets/image/icon-my.png", import.meta.url).href,
    label: "我的",
    element: <BgEdit />,
  },
];

type TSliderProps = {
  onClickSliderItem(p: TMenuItem): void;
};

const Slider: React.FC<TSliderProps> = props => {
  const [activeKey, setActiveKey] = useState<string>()

  const onClick = (item: TMenuItem) => {
    setActiveKey(item.key)
    props.onClickSliderItem(item);
  };

  return (
    <div className={styles.menu}>
      <ul>
        {items.map(item => {
          return (
            <li
              className={classNames([styles.menu__item, activeKey === item.key ? styles["is--active"] : null])}
              key={item.key}
              onClick={() => onClick(item)}
            >
              <div
                className={styles.menu__sprite}
                style={{ backgroundImage: `url(${item.icon}` }}
              ></div>
              <span className={styles.menu__text}>{item.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Slider;
