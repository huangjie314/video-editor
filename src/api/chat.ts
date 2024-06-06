import http from "src/utils/http";
import config from "src/config/config";
import { AxiosRequestConfig } from "axios";
import cookie from "js-cookie";

type BaseResponse<T> = {
  code: number;
  message: string;
  data: T;
};

export interface Chat {
  id: number;
  appId: string;
  name: string;
  accountId: number;
  conversationStatus: number;
  updateTime: number;
  createTime: number;
  isEdit: boolean;
  tempValue: string;
}

export interface Message {
  id?: number;
  accountId?: number;
  conversationId?: number;
  sseEmitter?: string;
  nlpModel?: string;
  question: string;
  questionTokens?: number;
  reply: string;
  questionImageUrls?: string[];
  replyTokens?: number;
  replyStatus?: number;
  replyError?: string;
  replyTime?: number;
  messageStatus?: number;
  updateTime?: number;
  createTime?: number;
}

function fetchApi<T = any>(options: AxiosRequestConfig) {
  return http.fetch<BaseResponse<T>>({
    baseURL: import.meta.env.BOSS_ENV === "master" ? config.chatServiceUrl : config.localChatServiceUrl,
    params: {
      chatAppId: "to8to-ai-chat",
      appName: config.appName,
      ticket: cookie.get(config.ticketName),
      accountId: cookie.get(config.uidName),
      ...options.params,
    },
    ...options,
  });
}

// 创建会话
export const createChat = (data: { name: string }) => {
  return fetchApi({
    url: "/chat/conversation/create",
    method: "POST",
    data,
  });
};

// 会话列表查询
export const getChatList = () => {
  return fetchApi<Chat[]>({
    url: "/chat/account/conversation/query",
    method: "POST",
    data: {},
  });
};

// 会话删除
export const deleteChat = (data: { id: number }) => {
  return fetchApi<number>({
    url: "/chat/account/conversation/delete",
    method: "POST",
    data,
  });
};

// 会话更新
export const updateChat = (data: { id: number; name: string }) => {
  return fetchApi<number>({
    url: "/chat/account/conversation/update",
    method: "POST",
    data,
  });
};

// 会话历史想消息查询
export const getChatHistory = (data: { conversationId: number; size: number; nextCursor?: number }) => {
  return fetchApi<{ rows: Message[]; hasMore: number; nextCursor: number }>({
    url: "/chat/conversation/message/history",
    method: "POST",
    data,
  });
};

// 发送消息
export const sendMessage = (
  data: { question: string; conversationId: number; questionImageUrls: string[]; model: string; responseFormat: "text" | "json" },
  onDownloadProgress: AxiosRequestConfig["onDownloadProgress"],
  signal: AbortSignal,
) => {
  return fetchApi<number>({
    url: "/chat/ai/completion",
    method: "POST",
    data,
    onDownloadProgress,
    signal,
  });
};

// 获取提示话术列表
export const getTipsList = () => {
  return http.post("/mps/configuration/detail/byKey", {
    configKey: "ai_prompt_list",
    configModule: "common",
  });
};
