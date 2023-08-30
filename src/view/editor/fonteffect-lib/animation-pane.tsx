import type React from "react";
import { useState, useMemo, useEffect } from "react";
import styles from "./style.module.less";
import { useFetchList } from "src/hooks/useFetchList";
import { fetchCommonMaterialList } from "src/api/material";
import { EContentType } from "src/types/enum";
import type { ETextEnterAnimationType, ETextOutAnimationType } from "src/types/enum";
import CInputNumber from "../components/c-input-number";
import CSlider from "../components/c-slider";
import { useInstance } from "src/hooks/useMaterialMap";
import TextMaterial from "src/view/video/mateiral/text";
import { StopOutlined } from "@ant-design/icons";
import { classNames } from "src/utils/utils";
import { THRESHOLD } from "src/config/material";

const ENTER_TYPE = 0;
const LEAVE_TYPE = 1;

type TAnimation = {
  nodeType: number;
  beginTime: number;
  duration: number;
  effectType: string | null;
};

const createInitialState = (nodeType: number) => ({
  nodeType: nodeType,
  beginTime: 0,
  duration: 0,
  effectType: null,
});

const createInitialCollection = () =>
  [ENTER_TYPE, LEAVE_TYPE].map(item => createInitialState(item));

const AnimationPane: React.FC = () => {
  const [instance] = useInstance();
  const [collection, setCollection] = useState<TAnimation[]>(createInitialCollection);

  const { rows } = useFetchList(fetchCommonMaterialList, {
    page: 1,
    contentType: EContentType.FONT_ANIMATION,
  });

  const enterAnimationList = useMemo(() => {
    return rows.filter(item => item.timePointType === ENTER_TYPE);
  }, [rows]);

  const leaveAnimationList = useMemo(() => {
    return rows.filter(item => item.timePointType === LEAVE_TYPE);
  }, [rows]);

  useEffect(() => {
    if (instance?.value instanceof TextMaterial) {
      const initial = [
        instance.value.getEnterAnimationInfo(),
        instance.value.getOutAnimationInfo(),
      ].map((item, index) => {
        const initialState = createInitialState(index);
        return {
          nodeType: initialState.nodeType,
          beginTime: item?.beginTime || initialState.beginTime,
          duration: item?.duration || initialState.duration,
          effectType: item?.type || initialState.effectType,
        };
      });
      setCollection(initial);
    }
  }, [instance]);

  const handleChange = (
    value: number | string | null,
    prop: keyof TAnimation,
    raw: Record<keyof TAnimation, any>,
  ) => {
    const { nodeType } = raw;
    const [enter, leave] = collection;
    raw[prop] = value;
    /**
     * 调整出场时间及动画
     * @规则：入场时间 + 入场动画时长 <= 出场时间
     */
    if (nodeType === ENTER_TYPE && (prop === "beginTime" || prop === "duration")) {
      leave.beginTime = (enter.beginTime * 10 + enter.duration * 10) / 10;
    } else if (nodeType === LEAVE_TYPE && prop === "beginTime") {
      const diff = enter.beginTime * 10 + enter.duration * 10 - (value as number) * 10;
      if (diff > 0) {
        const delta = (enter.duration * 10 - diff) / 10;
        if (delta >= 0) {
          // 先调减进场动画时长，如果进场动画时长够减，直接把delta赋值
          enter.duration = delta;
        } else {
          // 进场动画时长不够减
          enter.duration = 0;
          enter.beginTime = (enter.beginTime * 10 + delta * 10) / 10;
        }
      }
    }

    setCollection([enter, leave]);
    if (instance?.value instanceof TextMaterial) {
      instance.value.setEnterAnimationInfo({
        type: enter.effectType as ETextEnterAnimationType,
        beginTime: enter.beginTime,
        duration: enter.duration,
      });
      instance.value.setOutAnimationInfo({
        type: leave.effectType as ETextOutAnimationType,
        beginTime: leave.beginTime,
        duration: leave.duration,
      });
    }
  };
  return (
    <div className={styles.animation__edit}>
      <div className={styles.animation__stage}>
        {collection.map(item => {
          const stage = item.nodeType === ENTER_TYPE ? "入场" : "出场";
          const animationList =
            item.nodeType === ENTER_TYPE ? enterAnimationList : leaveAnimationList;
          const { FONT_ANIMATION_BEGINTIME, FONT_ANIMATION_DURATION } = THRESHOLD;
          return (
            <div key={item.nodeType}>
              <div className={styles.stage__name}>{stage}</div>
              <div className={styles.edit__item}>
                <label className={styles.label}>{stage}时间</label>
                <CInputNumber
                  onChange={value => handleChange(value, "beginTime", item)}
                  min={FONT_ANIMATION_BEGINTIME[0]}
                  max={FONT_ANIMATION_BEGINTIME[1]}
                  suffix="S"
                  step={0.1}
                  value={item.beginTime}
                />
              </div>
              <div className={styles.edit__item}>
                <label className={styles.label}>动画时长</label>
                <CSlider
                  min={FONT_ANIMATION_DURATION[0]}
                  max={FONT_ANIMATION_DURATION[1]}
                  suffix="S"
                  step={0.1}
                  value={item.duration}
                  onChange={value => handleChange(value, "duration", item)}
                />
              </div>
              <div className={styles.animation__list}>
                <div className={styles.animation__item}>
                  <div
                    className={styles.thumb}
                    onClick={() => handleChange(null, "effectType", item)}
                    style={{ background: "#1E1E1E" }}
                  >
                    <StopOutlined style={{ fontSize: 28 }} rotate={90} />
                  </div>
                  <span className={styles.animation__name}>无动画</span>
                </div>
                {animationList.map(row => (
                  <div className={styles.animation__item} key={row.id}>
                    <div
                      className={classNames(styles.thumb, {
                        [styles.active]: item.effectType === row.effectStyle,
                      })}
                      onClick={() => handleChange(row.effectStyle, "effectType", item)}
                    >
                      <img src={row.contentUrl} />
                    </div>
                    <span className={styles.animation__name}>{row.contentName}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AnimationPane;
