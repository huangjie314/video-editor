import { Avatar } from "antd";
import { UserOutlined, DownOutlined, UpOutlined } from "@ant-design/icons";
import React, { useMemo } from "react";
import { useToggle } from "ahooks";
import styles from "./style.module.less";
import { useLogout } from "src/hooks/useLogin";
import type { TMyInfoDetail } from "src/types/api";

type TMyInfoCard = {
  userDetail?: TMyInfoDetail;
};

const MyInfoCard: React.FC<TMyInfoCard> = ({
  userDetail = {
    userInformation: {},
    equityInformation: {},
  },
}) => {
  const [isUnfold, { toggle }] = useToggle();
  const visibleTodos = useMemo(() => {
    const { userEquityList = [] } =
      userDetail.equityInformation as TMyInfoDetail["equityInformation"];
    return isUnfold ? userEquityList : userEquityList.slice(0, 2);
  }, [isUnfold, userDetail]);
  const doLogout = useLogout();

  const onLogout = () => {
    doLogout({
      url: "/",
    });
  };
  const userInformation = userDetail.userInformation as TMyInfoDetail["userInformation"];

  return (
    <div className={styles.myinfo__card}>
      <div className={styles.card__top}>
        {userInformation ? (
          <>
            <Avatar size={50} icon={<UserOutlined />} src={userInformation.headImgUrl} />
            <span className={styles.phone}>{userInformation.phone}</span>
          </>
        ) : null}
      </div>
      <div className={styles.card__middle}>
        <div className={styles.title}>
          <span className={styles.title__txt}>会员权益详情</span>
          <span className={styles.unfold__txt} onClick={toggle}>
            {isUnfold ? (
              <>
                收起
                <UpOutlined size={8} />
              </>
            ) : (
              <>
                展开
                <DownOutlined size={8} />
              </>
            )}
          </span>
        </div>
        <ul className={styles.rights}>
          {visibleTodos.map(equity => (
            <li className={styles.rights__item} key={equity.equityId}>
              <i className={styles.rights__icon}></i>
              <div>
                <div className={styles.item__title}>{equity.equityName}</div>
                <p className={styles.item__time}>{equity.failureTimeStr}</p>
                <ul className={styles.item__intro__ul}>
                  {equity.equityDetailList.map((detail: any, index: number) => (
                    <li className={styles.item__intro} key={index}>
                      <i className={styles[`intro__icon${detail.equityType}`]}></i>
                      <div>
                        <div className={styles.intro__title}>{detail.equityDesc}</div>
                        <p className={styles.intro__desc}>{detail.residualDesc}</p>
                      </div>
                    </li>
                  ))}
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
