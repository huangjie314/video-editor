import React, { useEffect } from "react";
import styles from "./style.module.less";
import { Layout } from "antd";
import Header from "./header/index";
import Slider from "./slider/index";
import type { TMenuItem } from "./slider";
import { useState } from "react";
import Video from "../video";
import SynthesisPop from "./synthesis";
import Attribute from "./attribute";
import { TDraftData } from "src/types";
import { Context } from "src/hooks/useDraft";
import { useMount } from "ahooks";
import { fetchDefaultconfig } from "src/api/draft";
import { useMaterialMapByDraft } from "src/hooks/useMaterialMap";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
// import KeepAlive from 'react-activation'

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
  const [TabElement, setTabElement] = useState<React.ReactNode>(null);
  const [isSynthesisPopShow, setIsSynthesisPopShow] = useState(false);
  const [draftData, setDraftData] = useState<TDraftData | any>({});
  const [, setMaterialMapByDraft] = useMaterialMapByDraft();
  const selectInstance = useAppSelector((state: RootState) => state.player.selectInstance);
  const [isAttributeVidible, setAtrributeVidible] = useState(false);
  useMount(() => {
    fetchDefaultconfig().then(res => {
      if (res) {
        setDraftData(res);
        setMaterialMapByDraft(res);
      }
    });
  });

  useEffect(() => {
    if (selectInstance) {
      setAtrributeVidible(true);
    } else {
      setAtrributeVidible(false);
    }
  }, [selectInstance]);

  const onClickSliderItem = (payload: TMenuItem) => {
    setTabElement(payload.element);
  };
  const handleSynthesisClick = (isShow: boolean) => {
    setIsSynthesisPopShow(isShow);
  };

  console.log(TabElement);

  return (
    <>
      <Layout style={{ height: "100vh", background: "#191919" }}>
        <Layout.Header style={headerStyle}>
          <Header onShowSynthesisPop={handleSynthesisClick} />
        </Layout.Header>
        <Layout hasSider style={{ height: "100%", background: "transparent" }}>
          <Layout.Sider style={siderStyle} width={108}>
            <Slider onClickSliderItem={onClickSliderItem} />
          </Layout.Sider>
          <Layout.Content className={styles.content__layout}>
            <Context.Provider value={{ draftData, setDraftData }}>
              <div className={styles.material__area}>
                {/* <KeepAlive> */}
                {TabElement}
                {/* </KeepAlive> */}
              </div>
            </Context.Provider>
            <div className={styles.preview__area}>
              <Video />
            </div>
            <div className={styles.bottom__area}>{isAttributeVidible && <Attribute />}</div>
          </Layout.Content>
        </Layout>
      </Layout>
      <SynthesisPop
        isShowSynthesisPop={isSynthesisPopShow}
        onShowSynthesisPop={handleSynthesisClick}
      ></SynthesisPop>
    </>
  );
};

export default Component;
