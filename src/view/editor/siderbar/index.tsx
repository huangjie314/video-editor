import React, { useCallback } from "react";
import { useState, useEffect } from "react";
import styles from "./style.module.less";
import { classNames } from "utils/utils";
import { useMount } from "ahooks";
import { Tooltip } from "antd";
import MyInfoCard from "../my/my-info-card";
import { fetchUserDetail } from "src/api/user";
import { FONTEFFECT_EDIT, STICKER_EDIT, TMenuItem } from "./config";
import { menuItems, defaultMenuItem, propertyMenuItemsMap } from "./config";
import PubSub from "pubsub-js";
import { parseQuery } from "utils/utils";

const { version } = parseQuery(window.location.search);

type TSiderBarProps = {
  onClickItem(p: TMenuItem): void;
};

const SiderBar: React.FC<TSiderBarProps> = ({ onClickItem }) => {
  const [activeKey, setActiveKey] = useState<string | null>(defaultMenuItem.key);
  const [propertyMenuItem, setPropertyMenuItem] = useState<TMenuItem | null>(null);
  const [userDetail, setUserDetail] = useState();

  useMount(() => {
    getUserDetail();
  });

  // effect event
  const handlePropertyPanel = useCallback(
    (payload: any, operate: "show" | "hide") => {
      const { key } = payload || {};
      const element = propertyMenuItemsMap[key as keyof typeof propertyMenuItemsMap];
      if (operate === "show" && element) {
        setPropertyMenuItem(element);
        setActiveKey(key);
        onClickItem(element);
      } else if (operate === "hide") {
        setPropertyMenuItem(null);
        const nextMenuKey = [STICKER_EDIT, FONTEFFECT_EDIT].includes(activeKey!)
          ? "digitalHuman"
          : null;
        if (nextMenuKey) {
          setActiveKey(nextMenuKey);
          onClickItem(menuItems.find(item => item.key === nextMenuKey)!);
        }
      }
    },
    [onClickItem, activeKey],
  );

  useEffect(() => {
    PubSub.subscribe("showPropertyPanel", (_, payload) => {
      handlePropertyPanel(payload, "show");
    });
    PubSub.subscribe("hidePropertyPanel", (_, payload) => {
      handlePropertyPanel(payload, "hide");
    });
    return () => {
      PubSub.unsubscribe("showPropertyPanel");
      PubSub.unsubscribe("hidePropertyPanel");
    };
  }, [handlePropertyPanel]);

  const handleClick = (item: TMenuItem) => {
    if (item.key === activeKey) return;
    setActiveKey(item.key);
    onClickItem(item);
  };

  const getUserDetail = () => {
    fetchUserDetail().then(res => {
      res && setUserDetail(res);
    });
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      getUserDetail();
    }
  };

  const renderItem = (item: TMenuItem) => (
    <li
      className={classNames(styles.menu__item, {
        [styles.my_menu]: "my" === item.key,
        [styles.active]: activeKey === item.key,
      })}
      onClick={() => handleClick(item)}
    >
      <div className={classNames(styles.menu__sprite, styles[item.key])}></div>
      <span className={styles.menu__text}>{item.label}</span>
    </li>
  );

  return (
    <div className={styles.menu}>
      <ul>
        {menuItems.map(item => {
          if (
            ["templateLib", "fonteffectLib", "stickerLib"].includes(item.key) &&
            version !== "3"
          ) {
            return null;
          }
          return (
            <div key={item.key}>
              {item.key === "my" ? (
                <Tooltip
                  onOpenChange={handleOpenChange}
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
          );
        })}
        {propertyMenuItem ? (
          <div key={propertyMenuItem.key}>{renderItem(propertyMenuItem)}</div>
        ) : null}
      </ul>
    </div>
  );
};

export default SiderBar;
