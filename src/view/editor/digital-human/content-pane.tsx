import React, { useRef, useState } from "react";
import { Input, Select, Checkbox, Button, message } from "antd";
import styles from "./style.module.less";
import type { CheckboxChangeEvent } from "antd/es/checkbox";
import { generateAudio } from "src/api/digital-human";
import { TextAreaRef } from "antd/es/input/TextArea";
import { useDigitalManVoice } from "src/hooks/useMaterialMap";
import { EDriveMode } from "src/types/enum";
import T8tUplod from "src/components/t8t-upload";
import type { UploadResponse } from "src/components/t8t-upload/api";
import { CloudUploadOutlined } from "@ant-design/icons";

const { TextArea } = Input;

const onChange = (e: CheckboxChangeEvent) => {
  console.log(`checked = ${e.target.checked}`);
};

const driveList = [
  { value: EDriveMode.TEXT, label: "文本驱动" },
  { value: EDriveMode.AUDIO, label: "音频驱动" },
];

type TContentPane = {
  timbreId: number;
};

const ContentPane: React.FC<TContentPane> = ({ timbreId }) => {
  console.log("ContentPane render");
  const [driveMode, setDriveMode] = useState(EDriveMode.TEXT);
  const textAreaRef = useRef<TextAreaRef>(null);
  const [, setDigitalManVoice] = useDigitalManVoice();

  const onGenAudio = () => {
    if (!timbreId) {
      return message.info("请先选好一种音色！");
    }
    const textContent = textAreaRef.current!.resizableTextArea!.textArea.value;
    if (!textContent) {
      return message.info("请输入一段文本！");
    }
    generateAudio(textContent, timbreId).then(res => {
      if (res) {
        setDigitalManVoice({
          drivingMode: driveMode,
          drivingInput: textContent,
          textAudioUrl: res.audioUrl,
          timbreId: timbreId,
        });
      }
    });
  };

  const onUploadSuccess = (result: UploadResponse["result"]) => {
    if (!timbreId) {
      return message.info("请先选好一种音色！");
    }
    setDigitalManVoice({
      drivingMode: driveMode,
      drivingInput: result.url,
      timbreId: timbreId,
    });
  };

  const onChangeDrive = (value: EDriveMode) => {
    setDriveMode(value);
  };

  return (
    <div className={styles.content__pane}>
      <div className={styles.content__pane__top}>
        <Select
          className={styles.select}
          defaultValue={driveList[0].value}
          onChange={onChangeDrive}
          options={driveList}
        />
        {driveMode === EDriveMode.TEXT ? (
          <>
            <Checkbox onChange={onChange} className={styles.checkbox}>
              显示字幕
            </Checkbox>
            <Button
              className={styles.save__btn}
              type="primary"
              shape="round"
              loading={false}
              onClick={onGenAudio}
            >
              保存并生成音频
            </Button>
          </>
        ) : null}
      </div>
      {driveMode === EDriveMode.TEXT ? (
        <div className={styles.text__drive__box}>
          <TextArea
            ref={textAreaRef}
            showCount
            maxLength={5000}
            className={styles.textarea}
            style={{ resize: "none" }}
            bordered={false}
            placeholder="输入文本"
          />
        </div>
      ) : (
        <div className={styles.audio__drive__box}>
          <T8tUplod
            format={["mp3"]}
            onUploadSuccess={onUploadSuccess}
            placeholder={
              <div style={{ textAlign: "center", cursor: "pointer" }}>
                <CloudUploadOutlined style={{ fontSize: "80px", color: "#4c4e4c" }} />
                <div className={styles.upload__tip}>
                  <span>点击</span>或拖拽上传文件
                </div>
              </div>
            }
          />
        </div>
      )}
    </div>
  );
};

export default ContentPane;
