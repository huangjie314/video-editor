import React, { useState } from "react";
import { Empty, Modal, Spin } from "antd";
import styles from "./style.module.less";
import { useToggle, useMount } from "ahooks";
import { fetchAuxiliaryData } from "src/api/video";
import { LoadingOutlined } from "@ant-design/icons";

type TCustomize = {
  style?: React.CSSProperties;
  image?: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
};

export const Loading: React.FC = () => {
  return (
    <Spin
      size="large"
      indicator={<LoadingOutlined style={{ fontSize: 40 }} spin />}
      style={{ position: "absolute", top: "40%", left: "50%", transform: "translate(-50%)" }}
    />
  );
};

export const EndMessage: React.FC<{ len: number; customize?: boolean }> = ({ len, customize }) => {
  return len === 0 ? (
    customize ? (
      <Customize />
    ) : (
      <NoData />
    )
  ) : (
    <p style={{ textAlign: "center", color: "#636161", fontSize: "12px", padding: "10px 0" }}>
      没有更多数据了~~
    </p>
  );
};

export const NoData: React.FC<TCustomize> = ({
  image = new URL("src/assets/image/no-data.png", import.meta.url).href,
  description = "暂无数据",
}) => {
  return (
    <Empty style={{ marginBottom: 32, marginTop: 100 }} image={image} description={description} />
  );
};

const Customize: React.FC<TCustomize> = ({
  style,
  image,
  description = "您还没有数字人哦",
  children,
}) => {
  const [state, { toggle }] = useToggle();
  const [qrcode, setQrcode] = useState<string>();

  useMount(() => {
    fetchAuxiliaryData("ai_man_code").then(res => {
      res && setQrcode(res);
    });
  });

  return (
    <div style={style}>
      {children ? (
        <div onClick={toggle}>{children}</div>
      ) : (
        <NoData
          image={image}
          description={
            <span className={styles.empty__desc}>
              {description} <span onClick={toggle}>立即定制</span>
            </span>
          }
        />
      )}
      <Modal
        width={700}
        centered
        closable={false}
        open={state}
        onCancel={toggle}
        className={styles.modal}
        footer={null}
      >
        <div className={styles.content}>
          <div className={styles.title}>定制专属于你的数字人形象</div>
          <div className={styles.intro}>
            <p style={{ marginBottom: "30px" }}>
              让你拥有高性价比的AI数字人
              <br />
              快来联系我们
              <br />
              提前解锁数字人定制服务
            </p>
            <p>
              只需要录制一段视频，便可生成专属数字人；
              <br />
              输入文字随时随地为你生成真人口播视频。
            </p>
          </div>
          <div className={styles.qrcode}>
            <img src={qrcode} />
            <p>扫描二维码添加专属客服</p>
          </div>
          <div className={styles.close__btn} onClick={toggle}>
            关闭
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Customize;
