import { Empty, Modal } from "antd";
import React, { useState } from "react";
import styles from "./style.module.less";

const Customize: React.FC = () => {
  const [open, setOpen] = useState(false);

  const onCustomize = () => {
    setOpen(true);
  };

  const handleOk = () => {};

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <div>
      <Empty
        image="src/assets/image/no-data.png"
        description={
          <span className={styles.empty__desc}>
            您还没有数字人哦 <span onClick={onCustomize}>立即定制</span>
          </span>
        }
      />
      <Modal
        width={700}
        centered
        closable={false}
        open={open}
        onOk={handleOk}
        onCancel={handleCancel}
        className={styles.modal}
        footer={
          <div className={styles.close__btn} onClick={handleCancel}>
            关闭
          </div>
        }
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
        </div>
      </Modal>
    </div>
  );
};

export default Customize;
