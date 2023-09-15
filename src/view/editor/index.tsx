import React, { memo, useCallback, useEffect, useMemo } from "react";
import styles from "./style.module.less";
import { Layout } from "antd";
import Header from "./header/index";
import SiderBar from "./siderbar/index";
import { defaultMenuItem } from "./siderbar/config";
import type { TMenuItem } from "./siderbar/config";
import { useState } from "react";
import Video from "../video";
import SynthesisPop from "./synthesis";
import Attribute from "./attribute";
import { TDraftData } from "src/types";
import { DraftContext } from "src/hooks/useDraft";
import { useMount } from "ahooks";
import { fetchDefaultconfig } from "src/api/draft";
import { useMaterialMapByDraft } from "src/hooks/useMaterialMap";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import KeepAlive, { AliveScope } from "react-activation";
import { EMaterialType } from "src/types/materialType";

const headerStyle: React.CSSProperties = {
  position: "relative",
  backgroundColor: "#333533",
  marginBottom: "4px",
  lineHeight: "50px",
  height: "50px",
};

const siderStyle: React.CSSProperties = {
  padding: "20px 12px",
  backgroundColor: "#333533",
  marginRight: "4px",
};

const Component: React.FC = () => {
  const [menuItem, setMenuItem] = useState<TMenuItem>(defaultMenuItem);
  const [isSynthesisPopShow, setIsSynthesisPopShow] = useState(false);
  const [draftData, setDraftData] = useState<TDraftData | any>({});
  const [, setMaterialMapByDraft] = useMaterialMapByDraft();
  const selectInstance = useAppSelector((state: RootState) => state.player.selectInstance);
  const [isAttributeVidible, setAtrributeVidible] = useState(false);
  useMount(() => {
    fetchDefaultconfig().then(res => {
      if (res) {
        // 默认配置了两张背景图，绘制一张即可
        if (res.pictureResourceList.length) {
          res.pictureResourceList = [res.pictureResourceList[0]];
        }
        setDraftData(res);
        setMaterialMapByDraft(res);
      }
    });
  });

  useEffect(() => {
    if (selectInstance && selectInstance.type === EMaterialType.DIGITALMAN) {
      setAtrributeVidible(true);
    } else {
      setAtrributeVidible(false);
    }
  }, [selectInstance]);

  const handleClickItem = (payload: TMenuItem) => {
    setMenuItem(payload);
  };

  const handleSynthesisClick = (isShow: boolean) => {
    setIsSynthesisPopShow(isShow);
  };

  const SynthesisPopMemo = memo(SynthesisPop);

  return (
    <>
      <Layout style={{ height: "100vh", background: "#191919" }}>
        <Layout.Header style={headerStyle}>
          <Header onShowSynthesisPop={handleSynthesisClick} />
        </Layout.Header>
        <Layout hasSider style={{ height: "100%", background: "transparent" }}>
          <Layout.Sider style={siderStyle} width={108}>
            <SiderBar onClickItem={handleClickItem} />
          </Layout.Sider>
          <Layout.Content className={styles.content__layout}>
            <DraftContext.Provider value={{ draftData, setDraftData }}>
              <div className={styles.material__area}>
                <AliveScope>
                  {menuItem?.cache ? (
                    <KeepAlive id={menuItem.key}>{menuItem.element}</KeepAlive>
                  ) : (
                    menuItem?.element
                  )}
                </AliveScope>
              </div>
            </DraftContext.Provider>
            <div className={styles.preview__area}>
              <Video />
            </div>
            <div className={styles.bottom__area}>{isAttributeVidible && <Attribute />}</div>
          </Layout.Content>
        </Layout>
      </Layout>
      <SynthesisPopMemo
        attribute={useMemo(
          () => ({
            isShowSynthesisPop: isSynthesisPopShow,
          }),
          [isSynthesisPopShow],
        )}
        onShowSynthesisPop={useCallback(handleSynthesisClick, [])}
      ></SynthesisPopMemo>
    </>
  );
};

export default Component;
