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
import { TFontPkg, getFontPackage } from "src/utils/loadFont";
import { useMount } from "ahooks";
import { THRESHOLD, textConfig } from "src/config/material";
import { BoldOutlined, ItalicOutlined } from "@ant-design/icons";
import { classNames } from "src/utils/utils";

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

const fontStyleIconList: { name: string; style: string; icon: React.ReactNode }[] = [
  {
    name: "加粗",
    style: "bold",
    icon: <BoldOutlined />,
  },
  {
    name: "斜体",
    style: "italics",
    icon: <ItalicOutlined />,
  },
  // {
  //   name: "左对齐",
  //   icon: <AlignLeftOutlined />,
  // },
  // {
  //   name: "居中对齐",
  //   icon: <AlignCenterOutlined />,
  // },
  // {
  //   name: "右对齐",
  //   icon: <AlignRightOutlined />,
  // },
  // {
  //   name: "顶部对齐",
  //   icon: null,
  // },
];

const FontAttr: React.FC = () => {
  const [instance] = useInstance();
  const [fontPkgList, setFontPkgList] = useState<TFontPkg[]>([]);
  const [state, setState] = useState({
    customFontId: textConfig.customFontId,
    fontSize: textConfig.fontSize,
    color: textConfig.color,
    lineSpacing: textConfig.lineSpacing,
    bold: textConfig.bold,
    italics: textConfig.italics,
  });

  useMount(() => {
    getFontPackage().then(res => {
      setFontPkgList(res);
    });
  });

  useEffect(() => {
    if (instance?.value instanceof TextMaterial) {
      const initital = instance.value.sendData();
      // 首次加载，需要加载字体库
      instance.value.setCustomFontId(initital.customFontId!);
      setState(prev => cloneObj(prev, initital));
    }
  }, [instance]);

  const handleChange = (value: string | number | Color | boolean | null, prop: string) => {
    if (value instanceof Object && value.toHexString) {
      value = value.toHexString();
    }

    setState(prev => ({
      ...prev,
      [prop]: value,
    }));
    console.log("value", value, prop);
    if (instance?.value instanceof TextMaterial) {
      const setFunName = "set" + prop[0].toUpperCase() + prop.slice(1);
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
        {fontStyleIconList.map(item => {
          const active = state[item.style as "bold" | "italics"];
          return (
            <div
              key={item.style}
              title={item.name}
              className={classNames([
                styles.icon__item,
                {
                  [styles.active]: active,
                },
              ])}
              onClick={() => handleChange(!active, item.style)}
            >
              {item.icon}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PositionAndTransform: React.FC = () => {
  const [instance] = useInstance();
  const [state, setState] = useState({
    x: 0,
    y: 0,
    scale: textConfig.scale,
    opacity: textConfig.alpha,
    degree: textConfig.degree,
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
      <div className={styles.edit__item}>
        <label className={styles.label}>旋转</label>
        <CInputNumber
          suffix="deg"
          value={state.degree}
          onChange={value => handleChange(value, "degree")}
        />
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
