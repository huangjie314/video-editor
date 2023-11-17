import React, { useState } from "react";
import { Input, Select, Checkbox, Button, message } from "antd";
import styles from "./style.module.less";
import type { CheckboxChangeEvent } from "antd/es/checkbox";
import { generateAudio, fetchAudioResult } from "src/api/digitalHuman";
import { useDigitalManVoice } from "src/hooks/useMaterialMap";
import { EDriveMode, ESubtitlesMode } from "src/types/enum";
import T8tUplod from "src/components/t8t-upload";
import type { UploadResponse } from "src/components/t8t-upload/api";
import { CloudUploadOutlined } from "@ant-design/icons";
import type { TToneItem } from "src/types/api";
import { useIsOpenEnableSubtitle } from "src/hooks/useMaterialMap";
import { useWatchDraftData } from "src/hooks/useDraft";
import { useRequest } from "ahooks";
import { useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import { getAnswer, getQuestion, putQuestion } from "src/api/gpt";

const { TextArea } = Input;

const driveList = [
  { value: EDriveMode.TEXT, label: "文本驱动" },
  { value: EDriveMode.AUDIO, label: "音频驱动" },
];

enum EAiCreationState {
  DISABLE = 0,
  ENABLE = 1,
  PENDING = 2,
  DONE = 3,
  FAIL = -1,
}

type TContentPane = {
  tone?: Partial<TToneItem>;
};

// 音频驱动
const AudioDrivePane: React.FC<{
  onUploadSuccesss: (url: string) => void;
}> = ({ onUploadSuccesss }) => {
  const [audioDriveData, setAudioDriveData] = useState({
    hasAudioDriveFile: false,
    filename: "",
  });

  const onUploadSuccess = (result: UploadResponse["result"], rawFile: File) => {
    setAudioDriveData({
      hasAudioDriveFile: true,
      filename: rawFile.name,
    });
    onUploadSuccesss(result.url);
  };

  return (
    <div className={styles.audio__drive__box}>
      {audioDriveData.hasAudioDriveFile ? (
        <div className={styles.disc}>
          <div className={styles.disc__img}></div>
          <div className={styles.disc__name}>{audioDriveData.filename}</div>
          <T8tUplod
            format={["mp3"]}
            accept="audio/*"
            onUploadSuccess={onUploadSuccess}
            placeholder={<div className={styles.replace__btn}>替换音频</div>}
          />
        </div>
      ) : (
        <T8tUplod
          format={["mp3"]}
          accept="audio/*"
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
  );
};

let configQuestion = "";

getQuestion().then(res => {
  configQuestion = res?.question || "";
});

// AI是生成文本内容
const AICreationBox: React.FC<{
  onAnswer: (text: string) => void;
}> = ({ onAnswer }) => {
  const [aiData, setAiData] = useState({
    question: configQuestion,
    state: configQuestion.length > 0 ? EAiCreationState.ENABLE : EAiCreationState.DISABLE,
  });

  const { run, cancel } = useRequest(getAnswer, {
    pollingInterval: 3000,
    manual: true,
    onSuccess({ queryStatus, text }) {
      if (queryStatus === 1) {
        // 成功
        cancel();
        setAiData(prev => ({
          ...prev,
          state: EAiCreationState.DONE,
        }));
        onAnswer(text);
      } else if (queryStatus === 2) {
        // 失败
        onPutQuestion();
        cancel();
      }
    },
  });

  const onPutQuestion = () => {
    setAiData(prev => ({
      ...prev,
      state: EAiCreationState.PENDING,
    }));

    putQuestion(aiData.question).then(res => {
      res && run(res?.businessId);
    });
  };

  const onChangeQuestion = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    const { value } = e.target;
    setAiData({
      question: value,
      state: value.length > 0 ? EAiCreationState.ENABLE : EAiCreationState.DISABLE,
    });
  };

  return (
    <div className={styles.ai__creation__box}>
      <TextArea
        className={styles.textarea}
        showCount
        rows={5}
        disabled={aiData.state === EAiCreationState.PENDING}
        style={{ resize: "none" }}
        bordered={false}
        placeholder="描述关键词，让AI帮您智能生成文章"
        value={aiData.question}
        onChange={onChangeQuestion}
      />
      <Button
        className={styles.creation__btn}
        type="primary"
        shape="round"
        disabled={aiData.state === EAiCreationState.DISABLE}
        loading={aiData.state === EAiCreationState.PENDING}
        style={{ float: "right" }}
        onClick={onPutQuestion}
      >
        创作文章
      </Button>
    </div>
  );
};

const ContentPane: React.FC<TContentPane> = ({ tone }) => {
  const currentSpeedObj = useAppSelector((state: RootState) => state.player.speed);
  const [contentData, setContentData] = useState({
    showSubtitles: false,
    genLoading: false,
    driveMode: EDriveMode.TEXT,
    textarea: "",
  });
  const [, setDigitalManVoice] = useDigitalManVoice();
  const IsOpenEnableSubtitle = useIsOpenEnableSubtitle();

  const updateContentData = (state: Partial<typeof contentData>) => {
    setContentData(prev => ({
      ...prev,
      ...state,
    }));
  };

  useWatchDraftData(newVal => {
    if (newVal) {
      updateContentData({
        showSubtitles: newVal.enableSubtitle === ESubtitlesMode.OPENTEXTD,
        textarea: newVal.drivingInput,
      });
    }
  });

  const onTextareaChange = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    updateContentData({
      textarea: e.target.value,
    });
  };

  const onShowSubtitles = (e: CheckboxChangeEvent) => {
    IsOpenEnableSubtitle(e.target.checked);
    updateContentData({
      showSubtitles: e.target.checked,
    });
  };

  const onChangeDriveMode = (val: EDriveMode) => {
    updateContentData({
      driveMode: val,
    });
  };

  const { run, cancel } = useRequest(fetchAudioResult, {
    pollingInterval: 3000,
    manual: true,
    onSuccess(data) {
      if (data?.userMaterialId) {
        cancel();
        setDigitalManVoice({
          drivingMode: contentData.driveMode,
          drivingInput: contentData.textarea,
          textAudioUrl: data.audioUrl,
          timbreId: tone?.timbreId,
          toneId: tone?.toneId,
        });
        updateContentData({
          genLoading: false,
        });
      }
    },
    onError() {
      updateContentData({
        genLoading: false,
      });
    },
  });

  const onGenAudio = () => {
    if (!tone?.timbreId) {
      return message.info("请先选好一种音色！");
    }
    const textContent = contentData.textarea;
    if (!textContent) {
      return message.info("请输入一段文本！");
    }
    updateContentData({
      genLoading: true,
    });
    generateAudio(textContent, tone.timbreId, currentSpeedObj.value).then(res => {
      res && run(res.userMaterialId);
    });
  };

  const onUploadAudio = (url: string) => {
    setDigitalManVoice({
      drivingMode: contentData.driveMode,
      drivingInput: url,
      timbreId: tone?.timbreId,
      toneId: tone?.toneId,
    });
  };

  const onAnswer = (text: string) => {
    updateContentData({
      textarea: text,
    });
  };

  return (
    <div className={styles.content__pane}>
      <div className={styles.content__pane__top}>
        <Select
          className={styles.select}
          popupClassName={styles.select__popup}
          defaultValue={driveList[0].value}
          onChange={onChangeDriveMode}
          options={driveList}
        />
        {contentData.driveMode === EDriveMode.TEXT ? (
          <>
            <Checkbox
              onChange={onShowSubtitles}
              className={styles.checkbox}
              checked={contentData.showSubtitles}
            >
              显示字幕
            </Checkbox>
            <Button
              className={styles.save__btn}
              type="primary"
              shape="round"
              loading={contentData.genLoading}
              onClick={onGenAudio}
            >
              保存并生成音频
            </Button>
          </>
        ) : null}
      </div>
      {contentData.driveMode === EDriveMode.TEXT ? (
        <div className={styles.text__drive__box}>
          <AICreationBox onAnswer={onAnswer} />
          <TextArea
            showCount
            maxLength={3000}
            className={styles.textarea}
            style={{ resize: "none", flex: 1 }}
            bordered={false}
            placeholder="输入文本"
            value={contentData.textarea}
            onChange={onTextareaChange}
          />
        </div>
      ) : (
        <AudioDrivePane onUploadSuccesss={onUploadAudio} />
      )}
    </div>
  );
};

export default ContentPane;
