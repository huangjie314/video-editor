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
        <header className={styles.header}>
          <div className={styles.header__wrapper}>
            <img className={styles.logo__img} src="/logo_50.png" />
            <Link to="/login">
              <div className={styles.login__btn}>
                <div>登录</div>
              </div>
            </Link>
          </div>
        </header>
        <div className={styles.home__stage}>
          <section className={styles.section}>
            <img className={styles.section__txt} src="/home-txt.png" />
            <Customize>
              <div className={styles.use__btn}>立即咨询</div>
            </Customize>
            <img className={styles.person} src="/person.png" onClick={() => setModalOpen(true)} />
            <img className={styles.section__bottom} src="/home-bottom.png" />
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
