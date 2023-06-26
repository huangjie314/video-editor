import React from "react";
import styles from "./style.module.less";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Modal } from "antd";
import { fetchAuxiliaryData } from "src/api/video";
import { useMount } from "ahooks";

const Home: React.FC = () => {
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [videoUrl, setVideoUrl] = useState<string>();

  useMount(() => {
    fetchAuxiliaryData().then(res => {
      res && setVideoUrl(res);
    });
  });

  useMount(() => {
    fetchAuxiliaryData();
  });

  return (
    <>
      <div className={styles.home}>
        <div className={styles.home__bg}></div>
        <div className={styles.home__stage}>
          <header className={styles.header}>
            <img className={styles.logo__img} src="/logo_50.png" />
            <Link to="/login" replace>
              <button className={styles.login__btn}>
                <span>登录</span>
              </button>
            </Link>
          </header>
          <section className={styles.section}>
            <img className={styles.section__txt} src="/home-txt.png" />
            <Link to="/login" replace>
              <button className={styles.use__btn}>
                <span>开始使用</span>
              </button>
            </Link>
            <img className={styles.section__bottom} src="/home-bottom.png" />
            <div className={styles.play__icon} onClick={() => setModalOpen(true)}></div>
          </section>
        </div>
      </div>

      <Modal
        width={1200}
        centered
        footer={null}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
      >
        <video width="100%" height="675" src={videoUrl} preload="metadata" controls></video>
      </Modal>
    </>
  );
};

export default Home;
