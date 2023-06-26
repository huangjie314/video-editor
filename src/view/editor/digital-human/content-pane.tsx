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
import type { TToneItem } from "src/types/api";
import { useIsOpenEnableSubtitle } from "src/hooks/useMaterialMap";

const { TextArea } = Input;

const driveList = [
  { value: EDriveMode.TEXT, label: "文本驱动" },
  { value: EDriveMode.AUDIO, label: "音频驱动" },
];

type TContentPane = {
  tone?: TToneItem;
};

const ContentPane: React.FC<TContentPane> = ({ tone }) => {
  const [driveMode, setDriveMode] = useState(EDriveMode.TEXT);
  const [genLoading, setGenLoading] = useState(false);
  const [audioDriveData, setAudioDriveData] = useState({
    hasAudioDriveFile: false,
    filename: "",
  });
  const textAreaRef = useRef<TextAreaRef>(null);
  const [, setDigitalManVoice] = useDigitalManVoice();
  const IsOpenEnableSubtitle = useIsOpenEnableSubtitle();

  const onShowSubtitles = (e: CheckboxChangeEvent) => {
    IsOpenEnableSubtitle(e.target.checked);
  };

  const onGenAudio = () => {
    if (!tone?.timbreId) {
      return message.info("请先选好一种音色！");
    }
    const textContent = textAreaRef.current!.resizableTextArea!.textArea.value;
    if (!textContent) {
      return message.info("请输入一段文本！");
    }
    setGenLoading(true);
    generateAudio(textContent, tone.timbreId).then(res => {
      if (res) {
        setDigitalManVoice({
          drivingMode: driveMode,
          drivingInput: textContent,
          textAudioUrl: res.audioUrl,
          timbreId: tone.timbreId,
          toneId: tone.toneId,
        });
      }
      setGenLoading(false);
    });
  };

  const onUploadSuccess = (result: UploadResponse["result"], filename: string) => {
    setAudioDriveData({
      hasAudioDriveFile: true,
      filename,
    });

    setDigitalManVoice({
      drivingMode: driveMode,
      drivingInput: result.url,
      timbreId: tone?.timbreId,
      toneId: tone?.toneId,
    });
  };

  return (
    <div className={styles.content__pane}>
      <div className={styles.content__pane__top}>
        <Select
          className={styles.select}
          defaultValue={driveList[0].value}
          onChange={setDriveMode}
          options={driveList}
        />
        {driveMode === EDriveMode.TEXT ? (
          <>
            <Checkbox onChange={onShowSubtitles} className={styles.checkbox}>
              显示字幕
            </Checkbox>
            <Button
              className={styles.save__btn}
              type="primary"
              shape="round"
              loading={genLoading}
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
          {audioDriveData.hasAudioDriveFile ? (
            <div className={styles.disc}>
              <div className={styles.disc__img}></div>
              <div className={styles.disc__name}>{audioDriveData.filename}</div>
              <T8tUplod
                format={["mp3"]}
                onUploadSuccess={onUploadSuccess}
                placeholder={<div className={styles.replace__btn}>替换音频</div>}
              />
            </div>
          ) : (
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
          )}
        </div>
      )}
    </div>
  );
};

export default ContentPane;
