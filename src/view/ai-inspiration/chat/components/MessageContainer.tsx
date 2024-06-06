import React, { useEffect, useRef, useState } from "react";
import AiChatBigIcon from "../../assets/ai-chat-big.png";
import { Button, Flex, Image, Input, Spin, UploadFile, Checkbox } from "antd";
import T8tUplod from "src/components/t8t-upload";
import { produce } from "immer";
import { uuid } from "src/utils/utils";
import AiAvatarIcon from "../../assets/ai-avatar.png";
import DefaultAvatarIcon from "../../assets/default-avatar.png";
import { Markdown } from "./Markdown";
import { useScroll } from "src/hooks";
import { Message } from "src/api/chat";
import ToolBar from "./ToolBar";
import styles from "../style.module.less";
import type { CheckboxProps } from "antd/lib";

const { TextArea } = Input;

interface ChatTipsProps {
  messages: Message[];
  tipList: string[];
  onAddTip: (tip: string) => void;
}

const ChatTips: React.FC<ChatTipsProps> = ({ messages, tipList, onAddTip }) => {
  return (
    <>
      {messages.length ? null : (
        <Flex justify="space-between" wrap="wrap" className="mb-[10px]">
          {tipList.map((item, index) => {
            return (
              <div
                className="w-[49.5%] h-[60px] bg-[#F6F8FA] rounded-lg flex items-center justify-center mb-[20px] cursor-pointer"
                key={index}
                onClick={() => onAddTip(item)}
              >
                {item}
              </div>
            );
          })}
        </Flex>
      )}
    </>
  );
};

interface FileListProps {
  fileList: UploadFile[];
  setFileList: (fileList: UploadFile[]) => void;
}

const FileList: React.FC<FileListProps> = ({ fileList, setFileList }) => {
  return (
    <Flex className="w-full overflow-auto mb-[10px]">
      {fileList.map((item, index) => {
        return (
          <Flex
            vertical
            key={index}
            className="w-[315px] h-[162px] bg-white rounded-lg border-[#ECECEC] border-solid shrink-0 box-border p-[20px] mr-3"
            gap={20}
          >
            <div className="font-semibold text-[14px] text-[#333]">添加图片</div>
            <Input
              placeholder="粘贴图片链接"
              value={item.url}
              onChange={e =>
                setFileList(
                  produce(fileList, draft => {
                    draft[index].url = e.target.value;
                  }),
                )
              }
            ></Input>
            <T8tUplod
              placeholder
              onUploadSuccess={data => {
                setFileList(
                  produce(fileList, draft => {
                    draft[index].name = data.name;
                    draft[index].url = data.originalurl;
                  }),
                );
              }}
            >
              <div className="text-[#357ADD] cursor-pointer">
                <i className="iconfont icon-a-shangchuantupian2x mr-1 !text-[12px]" />
                本地上传图片
              </div>
            </T8tUplod>
          </Flex>
        );
      })}
    </Flex>
  );
};

const MAX_LENGTH = 5000;

export type onSendFunction = (question: string, images: UploadFile[], model: string, jsonMode: boolean) => void;

interface ChatInputProps {
  inputValue: string;
  setInputValue: (value: string) => void;
  onAddFileList: () => void;
  fileList: UploadFile[];
  setFileList: (fileList: UploadFile[]) => void;
  onSend: (question: string, images: UploadFile[]) => void;
  chatLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ inputValue, setInputValue, onAddFileList, fileList, setFileList, onSend, chatLoading }) => {
  function handleClick() {
    onSend(inputValue, fileList);
    setInputValue("");
    setFileList([]);
  }

  return (
    <>
      <div className="w-full relative bg-white border-solid rounded-lg border-[#ECECEC]">
        <TextArea
          className="caret-[#3A7AF0]"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          maxLength={MAX_LENGTH}
          placeholder="有问题尽管问我"
          bordered={false}
          style={{ resize: "none", padding: "10px" }}
          onPressEnter={handleClick}
        />
        <Flex className="p-[20px] h-[70px]" align="center">
          <i onClick={onAddFileList} className="iconfont icon-a-tianjiatupian22x cursor-pointer text-[16px]" />
          <Flex className="ml-3">
            {fileList.map((item, index) => {
              return (
                <div key={item.uid} className={`mr-2 relative ${item.error ? "hidden" : ""}`}>
                  <Image
                    className="rounded"
                    src={item.url}
                    width={52}
                    height={52}
                    onLoad={() => {
                      setFileList(
                        produce(fileList, draft => {
                          draft[index].error = null;
                        }),
                      );
                    }}
                    onError={() => {
                      setFileList(
                        produce(fileList, draft => {
                          draft[index].error = true;
                        }),
                      );
                    }}
                  />
                  <i
                    className="iconfont icon-a-shanchutupian162x1 absolute right-[-5px] top-[-5px] cursor-pointer text-[16px] opacity-60"
                    onClick={() => {
                      setFileList(
                        produce(fileList, draft => {
                          draft.splice(index, 1);
                        }),
                      );
                    }}
                  />
                </div>
              );
            })}
          </Flex>
          <Flex className="ml-auto" align="center">
            <div className="mr-3">
              {inputValue.length}/{MAX_LENGTH}
            </div>
            <Button type="primary" disabled={inputValue.length === 0 || chatLoading} onClick={handleClick}>
              发送 <i className="iconfont icon-a-fasong2x ml-1 !text-[14px]" />
            </Button>
          </Flex>
        </Flex>
      </div>
    </>
  );
};

interface ChatContentProps {
  messages: Message[];
}

const ChatContent: React.FC<ChatContentProps> = ({ messages }) => {
  const { scrollRef, scrollBottom } = useScroll();

  useEffect(() => {
    scrollBottom();
  });

  return (
    <Flex ref={scrollRef} vertical gap={20} className="w-full mb-[200px] pt-[18px] pb-[18px] pl-[150px] pr-[150px] overflow-auto">
      {messages.map((item, index) => {
        return (
          <Flex key={index} vertical gap={20}>
            <Flex className="w-full">
              <div className="shrink-0">
                <Image preview={false} width={36} height={36} src={DefaultAvatarIcon} />
              </div>
              <div className="ml-5 flex-1 text-[14px]">
                {item.questionImageUrls?.length ? (
                  <Flex gap={10} className="">
                    {item.questionImageUrls.map((url, index) => (
                      <Image key={index} src={url} width={100} height={100} />
                    ))}
                  </Flex>
                ) : null}
                <div className="text-[#333] p-2">{item.question}</div>
              </div>
            </Flex>
            <Flex className="w-full">
              <div className="shrink-0">
                <Image preview={false} width={36} height={36} src={AiAvatarIcon} />
              </div>
              <div className="ml-5 flex-1 text-[14px]">
                <div className="w-full p-4 bg-[#F6F8FA] rounded-lg">
                  <Markdown content={item.reply} />
                </div>
              </div>
            </Flex>
          </Flex>
        );
      })}
    </Flex>
  );
};

interface MessageContainerProps {
  chatId: number | null;
  messages: Message[];
  loading: boolean;
  onSend: onSendFunction;
  tipList: string[];
  chatLoading: boolean;
}

const MessageContainer: React.FC<MessageContainerProps> = ({ chatId, messages, loading, onSend, tipList, chatLoading }) => {
  const [inputValue, setInputValue] = useState<string>("");
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [model, setModel] = useState<string>("gpt-4-1106-preview");
  const jsonModeRef = useRef(false);

  useEffect(() => {
    const model = messages[0]?.nlpModel;
    if (model) {
      setModel(model);
    }
  }, [messages]);

  useEffect(() => {
    jsonModeRef.current = false;
  }, [chatId]);

  const handleChangeModel = ({ label }: { label: string; value: number }) => {
    setModel(label);
  };

  const handleChangeJSONMode: CheckboxProps["onChange"] = e => {
    jsonModeRef.current = e.target.checked;
  };

  const handleSendMessage = (question: string, images: UploadFile[]) => {
    onSend(question, images, model, jsonModeRef.current);
  };

  return (
    <div className="flex-1 relative bg-white ml-3 rounded-xl flex flex-col overflow-auto">
      {loading ? (
        <Flex className="w-full h-full" align="center" justify="center">
          <Spin />
        </Flex>
      ) : (
        <>
          <ToolBar disabled={messages.length > 0} model={model} onChange={handleChangeModel} />

          {messages.length ? (
            <ChatContent messages={messages} />
          ) : (
            <Flex vertical align="center" className="w-full">
              <img src={AiChatBigIcon} alt="icon" className="w-[100px] h-[100px] mt-[203px]" />
              <div className="text-[#666] font-semibold text-[24px] mt-[30px]">欢迎使用素材家AI聊天</div>
            </Flex>
          )}
          <div className="w-full pl-[205px] pr-[150px] absolute bottom-[30px] left-1/2 translate-x-[-50%] box-border">
            <ChatTips messages={messages} tipList={tipList} onAddTip={tip => setInputValue(tip)} />
            <FileList fileList={fileList} setFileList={setFileList} />
            <Checkbox className={styles.checkbox} onChange={handleChangeJSONMode} style={{ marginBottom: "4px" }}>
              开启json模式
            </Checkbox>
            <ChatInput
              fileList={fileList}
              setFileList={setFileList}
              chatLoading={chatLoading}
              inputValue={inputValue}
              setInputValue={setInputValue}
              onSend={handleSendMessage}
              onAddFileList={() =>
                setFileList(
                  produce(fileList, draft => {
                    draft.push({
                      name: "",
                      uid: uuid(20, 16),
                      url: "",
                    });
                  }),
                )
              }
            />
          </div>
        </>
      )}
    </div>
  );
};

export default MessageContainer;
