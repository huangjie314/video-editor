import React from "react";
import styles from "./style.module.less";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Modal } from "antd";
import { fetchAuxiliaryData } from "src/api/video";
import { useMount } from "ahooks";
import { CloseCircleOutlined } from "@ant-design/icons";
import Customize from "src/components/customize";

const Home: React.FC = () => {
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [videoUrl, setVideoUrl] = useState<string>();

  useMount(() => {
    fetchAuxiliaryData().then(res => {
      res && setVideoUrl(res);
    });
  });

  return (
    <>
      <div className={styles.home}>
        <div className={styles.home__bg}></div>
        <div className={styles.home__stage}>
          <header className={styles.header}>
            <img className={styles.logo__img} src="/logo_50.png" />
            <Link to="/login">
              <button className={styles.login__btn}>
                <span>登录</span>
              </button>
            </Link>
          </header>
          <section className={styles.section}>
            <img className={styles.section__txt} src="/home-txt.png" />
            <Customize>
              <button className={styles.use__btn}>
                <span>立即咨询</span>
              </button>
            </Customize>
            <img className={styles.section__bottom} src="/home-bottom.png" />
            <div className={styles.play__icon} onClick={() => setModalOpen(true)}></div>
          </section>
        </div>
      </div>

      <Modal
        className={styles.video__modal}
        width={1200}
        centered
        footer={null}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        closeIcon={
          <CloseCircleOutlined style={{ color: "rgba(245, 245, 245, 0.5)", fontSize: "24px" }} />
        }
      >
        <video
          width="100%"
          height="675"
          src={videoUrl}
          preload="metadata"
          controls
          style={{ objectFit: "cover" }}
        />
      </Modal>
    </>
  );
};

export default Home;
