
import { useContext, useEffect, useState } from "react";
import { getChatList, getChatHistory, sendMessage, Chat, Message, getTipsList, createChat, updateChat } from 'src/api/chat'
import ChatList from "./components/ChatList";
import { useRequest } from "ahooks";
import MessageContainer, { onSendFunction } from "./components/MessageContainer";
import { produce } from "immer";
import { MessageContext } from "src/context";

let controller: AbortController | null = null;

function parseText(str: string): {
    text: string;
    loading: boolean
} {
    const events = str.trim().split(/\n\n+/);  // 分割不同的事件
    const result = events.map((event) => {
        const arr = event.split(/\n/);  // 分割事件类型和数据
        return JSON.parse(arr[1].replace('data:', ''))
    });
    let text = '';
    let loading = true;
    for (let i = 0; i < result.length; i++) {
        const item = result[i];
        if (item.event === 'message' && item.content) {
            text += item.content;
        }
        if (item.event === 'error') {
            loading = false;
            text = item.content || '出错了，请重试';
        }
        if (item.event === 'done') {
            loading = false;
        }
    }
    return {
        text,
        loading
    }
}


function ChatPage() {
    const [chatId, setChatId] = useState<number | null>(null)
    const [chatList, setChatList] = useState<Chat[]>([])
    const [chatMessages, setChatMessage] = useState<Message[]>([])
    const [tipList, setTipList] = useState<string[]>(['商业设计中，如何考虑空间的可持续性？'])
    const [chatLoading, setChatLoading] = useState(false)

    const messageApi = useContext(MessageContext)!;

    const { loading: getChatListLoading, data: chatListData, refresh: refreshGetChatList } = useRequest(getChatList, {
        onError() {
            messageApi.error('获取聊天列表失败，请联系相关人员处理')
        },
        onSuccess(data) {
            if (data.data.length && chatId === null) {
                setChatId(data.data[0].id)
            }
            if (data.data.length === 0) {
                createChat({ name: '新建对话' }).then(() => {
                    refreshGetChatList()
                })
            }
        }
    })
    const { loading: getChatHistoryLoading, run: runGetChatHistory } = useRequest(getChatHistory, {
        manual: true,
        onSuccess: (data) => {
            setChatMessage(data.data.rows);
        }
    })

    useRequest(getTipsList, {
        onSuccess(data) {
            setTipList(data.result.prompts)
        }
    })

    useEffect(() => {
        if (chatListData && chatListData.data?.length) {
            setChatList(chatListData.data.map(item => ({ ...item, isEdit: false, tempValue: '' })))
        }
    }, [chatListData])

    useEffect(() => {
        if (chatId !== null) {
            runGetChatHistory({
                conversationId: chatId!,
                size: 100
            })
        }
    }, [chatId, runGetChatHistory])

    const handleSend: onSendFunction = (question, images) => {
        if (images.some(({ error }) => error)) {
            messageApi.open({
                type: 'error',
                content: '检测到图片链接为空或图片链接错误，请重新检查图片链接或重新上传',
            });
            return;
        }

        const realImages = images.map(({ url }) => url!)

        const newMessage: Message = {
            question,
            reply: '正在思考中...',
            questionImageUrls: realImages
        }
        const updatedChatMessages = [...chatMessages, newMessage];
        setChatMessage(updatedChatMessages)
        setChatLoading(true)

        if (chatList.find(item => item.id === chatId)?.name === '新建对话') {
            setChatList(
                produce(chatList, draft => {
                    draft.find(item => item.id === chatId)!.name = question
                })
            )
            updateChat({ id: chatId!, name: question }).catch(() => {
                messageApi.error('修改对话名称失败')
            })
        }

        controller = new AbortController();

        sendMessage({
            conversationId: chatId!,
            question,
            questionImageUrls: realImages
        }, ({ event }) => {
            try {
                const xhr = event.target
                const { responseText } = xhr
                const { text, loading } = parseText(responseText);
                if (!loading) {
                    setChatLoading(false)
                }
                setChatMessage(produce(
                    updatedChatMessages, (draft) => {
                        draft[draft.length - 1].reply = text
                    }
                ))
            } catch (error: unknown) {
                if (error instanceof Error) {
                    console.log(error.message);
                }
            }

        }, controller.signal)
    }

    return (
        <>
            <div className="flex w-full h-full relative">
                <ChatList chatId={chatId} list={chatList} setChatId={setChatId} setChatList={setChatList} loading={getChatListLoading} onRefresh={refreshGetChatList} messageApi={messageApi} controller={controller} setChatLoading={setChatLoading} />
                <MessageContainer messages={chatMessages} tipList={tipList} loading={getChatHistoryLoading} onSend={handleSend} chatLoading={chatLoading} />
            </div>
        </>
    )
}

export default ChatPage;