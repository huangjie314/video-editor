import type React from "react";
import { useState, useEffect } from "react";
import { Collapse, Input, Select, Row, Col, ColorPicker } from "antd";
import type { Color } from "antd/es/color-picker";
import styles from "./style.module.less";
import CInputNumber from "../components/c-input-number";
import CMaterialPanel from "../components/c-material-panel";
import AnimationPane from "./animation-pane";
import { useInstance } from "../../../hooks/useMaterialMap";
import TextMaterial from "src/view/video/mateiral/text";
import CSlider from "../components/c-slider";
import { cloneObj } from "src/utils/utils";
import { fontStyleIconList } from "./config";
import { TFontPkg, getFontPackage } from "src/utils/loadFont";
import { useMount } from "ahooks";
import { THRESHOLD, textConfig } from "src/config/material";
import PubSub from "pubsub-js";

const { TextArea } = Input;

const Content: React.FC = () => {
  const [instance] = useInstance();
  const [content, setContent] = useState<string>();

  useEffect(() => {
    if (instance?.value instanceof TextMaterial) {
      const initial = instance.value.sendData();
      setContent(initial?.textContent);
    }
  }, [instance]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (instance?.value instanceof TextMaterial) {
      instance.value.setContent(e.target.value);
    }
  };

  return (
    <div>
      <TextArea
        className={styles.textarea}
        style={{ resize: "none", borderColor: "rgba(76,78,76,1)", backgroundColor: "#1A1C1A" }}
        placeholder="输入文本"
        value={content}
        onChange={handleChange}
      />
    </div>
  );
};

const FontAttr: React.FC = () => {
  const [instance] = useInstance();
  const [fontPkgList, setFontPkgList] = useState<TFontPkg[]>([]);
  const [state, setState] = useState<{
    customFontId: number;
    fontSize: number;
    color: string;
    lineSpacing: number;
  }>({
    customFontId: textConfig.customFontId,
    fontSize: textConfig.fontSize,
    color: textConfig.color,
    lineSpacing: textConfig.lineSpacing,
  });

  useMount(() => {
    getFontPackage().then(res => {
      setFontPkgList(res);
    });
  });

  useEffect(() => {
    PubSub.subscribe("fontProperyChange", (_, payload) => {
      setState(prev => ({
        ...prev,
        fontSize: payload.fontSize,
      }));
    });
    return () => {
      PubSub.unsubscribe("fontProperyChange");
    };
  }, []);

  useEffect(() => {
    if (instance?.value instanceof TextMaterial) {
      const initital = instance.value.sendData();
      // 首次加载，需要加载字体库
      instance.value.setCustomFontId(initital.customFontId!);
      setState(prev => cloneObj(prev, initital));
    }
  }, [instance]);

  const handleChange = (value: string | number | Color | null, type: string) => {
    if (value instanceof Object && value.toHexString) {
      value = value.toHexString();
    }

    setState(prev => ({
      ...prev,
      [type]: value,
    }));
    if (instance?.value instanceof TextMaterial) {
      const setFunName = "set" + type[0].toUpperCase() + type.slice(1);
      // @ts-ignore
      instance.value[setFunName](value);
    }
  };

  return (
    <div className={styles.font__attr}>
      <Select
        className={styles.select}
        popupClassName={styles.select__popup}
        value={state.customFontId}
        style={{ width: "100%" }}
        onChange={value => handleChange(value, "customFontId")}
        options={fontPkgList}
      />
      <Row gutter={10}>
        <Col span={8}>
          <CInputNumber
            style={{ width: "100%" }}
            min={THRESHOLD.FONTSIZE[0]}
            value={state.fontSize!}
            onChange={value => handleChange(value, "fontSize")}
          />
          <div className={styles.label}>字号</div>
        </Col>
        <Col span={8}>
          <ColorPicker
            className={styles.color__picker}
            defaultValue="#ffffff"
            value={state.color}
            onChange={value => handleChange(value, "color")}
          />
          <div className={styles.label}>颜色</div>
        </Col>
        <Col span={8}>
          <CInputNumber
            style={{ width: "100%" }}
            min={0}
            value={state.lineSpacing}
            onChange={value => handleChange(value, "lineSpacing")}
          />
          <div className={styles.label}>行距</div>
        </Col>
      </Row>
      <div className={styles.font__style__list}>
        {fontStyleIconList.map((item, index) => (
          <div key={index} className={styles.icon__item} title={item.name}>
            {item.icon}
          </div>
        ))}
      </div>
    </div>
  );
};

const PositionAndTransform: React.FC = () => {
  const [instance] = useInstance();
  const [state, setState] = useState({
    x: 0,
    y: 0,
    scale: 1,
    opacity: 0,
  });

  useEffect(() => {
    if (instance?.value instanceof TextMaterial) {
      const initital = instance.value.sendData();
      setState(prev => cloneObj(prev, initital));
    }
  }, [instance]);

  const handleChange = (value: number | null, type: string) => {
    setState(prev => ({
      ...prev,
      [type]: value,
    }));

    if (instance?.value instanceof TextMaterial) {
      const setFunName = "set" + type[0].toUpperCase() + type.slice(1);
      // @ts-ignore
      instance.value[setFunName](value);
    }
  };

  return (
    <div>
      <div className={styles.edit__item}>
        <label className={styles.label}>不透明</label>
        <CSlider
          min={0}
          max={1}
          value={state.opacity}
          step={0.1}
          onChange={value => handleChange(value, "opacity")}
        />
      </div>
      <div className={styles.edit__item}>
        <label className={styles.label}>坐标</label>
        <CInputNumber
          className="mr-10"
          suffix="X"
          value={state.x}
          onChange={value => handleChange(value, "x")}
        />
        <CInputNumber suffix="Y" value={state.y} onChange={value => handleChange(value, "y")} />
      </div>
    </div>
  );
};

export default () => (
  <CMaterialPanel
    defaultActiveKey="editpane"
    items={[
      {
        key: "editpane",
        label: `编辑`,
        children: (
          <Collapse
            items={[
              {
                key: "1",
                label: "内容",
                children: <Content />,
              },
              {
                key: "2",
                label: "字符",
                children: <FontAttr />,
              },
              {
                key: "3",
                label: "位置与变化",
                children: <PositionAndTransform />,
              },
            ]}
            defaultActiveKey={["1", "2", "3"]}
            expandIconPosition="end"
            bordered={false}
            ghost={true}
            style={{ fontSize: 12 }}
          />
        ),
      },
      {
        key: "animationpane",
        label: `动画`,
        children: <AnimationPane />,
      },
    ]}
  />
);
