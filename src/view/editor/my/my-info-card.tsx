import { Avatar } from "antd";
import { UserOutlined, DownOutlined } from "@ant-design/icons";
import { fetchUserDetail } from "src/api/user";
import React, { useState } from "react";
import { useMount } from "ahooks";
import styles from "./style.module.less";
import { useLogout } from "src/hooks/useLogin";

const MyInfoCard: React.FC = () => {
  const doLogout = useLogout();
  const [userDetail, setUserDetail] = useState<{
    userInformation: Record<string, any>;
    userEquityList: Record<string, any>[];
  }>({
    userInformation: {},
    userEquityList: [],
  });
  const onLogout = () => {
    doLogout({
      url: "/",
    });
  };

  useMount(() => {
    fetchUserDetail().then(res => {
      console.log("use detail", res);
      if (res) {
        setUserDetail(res);
      }
    });
  });

  return (
    <div className={styles.myinfo__card}>
      <div className={styles.card__top}>
        {userDetail.userInformation ? (
          <>
            <Avatar size={50} icon={<UserOutlined />} />
            <span className={styles.phone}>{userDetail.userInformation.phone}</span>
          </>
        ) : null}
      </div>
      <div className={styles.card__middle}>
        <div className={styles.title}>
          <span className={styles.title__txt}>会员权益详情</span>
          <span className={styles.unfold__txt}>
            展开
            <DownOutlined size={8} />
          </span>
        </div>
        <ul className={styles.rights}>
          {userDetail.userEquityList.map(equity => (
            <li className={styles.rights__item} key={equity.equityId}>
              <i className={styles.rights__icon}></i>
              <div>
                <div className={styles.item__title}>{equity.equityName}</div>
                <p className={styles.item__time}>{equity.failureTimeStr}</p>
                <ul>
                  <li className={styles.item__intro}>
                    <i className={styles.rights__icon}></i>
                    <div>
                      <div className={styles.intro__title}>{equity.equityName}</div>
                      <p className={styles.intro__desc}>数字人本月额度（额度于2023年6月刷新）</p>
                    </div>
                  </li>
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.card__bottom}>
        <span onClick={onLogout}>退出登录</span>
      </div>
    </div>
  );
};

export default MyInfoCard;
