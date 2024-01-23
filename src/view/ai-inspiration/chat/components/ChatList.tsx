import { MessageOutlined, PlusOutlined, DeleteOutlined, EditOutlined, CheckOutlined, CloseOutlined } from "@ant-design/icons";
import React from "react"
import { Flex, Input, Modal, Spin } from 'antd'
import type { Chat } from 'src/api/chat'
import { createChat, deleteChat, updateChat } from 'src/api/chat'
import { produce } from "immer";
import { MessageInstance } from "antd/es/message/interface";

const { confirm } = Modal

function stopPropagation(e: React.MouseEvent, callback: () => void) {
    e.stopPropagation();
    callback && callback();
}

const ChatItem: React.FC<{
    title: string
    isEdit: boolean
    active: boolean
    value: string
    onClick: () => void
    onDelete: () => void
    onEdit: (isEdit: boolean) => void
    onValueChange: (value: string) => void
    onCurrent: () => void
}> = ({ title, active, onClick, onDelete, isEdit, onEdit, value, onValueChange, onCurrent }) => {
    return (
        <>
            <div className={`flex items-center w-full h-[40px] rounded-md text-[#666] mb-2 cursor-pointer ${active && 'bg-[#F6F8FA]'}`} onClick={onClick}>
                <i className="iconfont icon-a-pinglun2x ml-2" />
                {isEdit ?
                    (
                        <div className="ml-3"><Input size="small" value={value} onChange={(e) => onValueChange(e.target.value)} /></div>
                    ) :
                    (
                        <div className="ml-3 w-[200px] text-ellipsis overflow-hidden whitespace-nowrap select-none">{title}</div>
                    )}

                <Flex gap={10} className="ml-auto mr-3 text-[#999]">
                    {isEdit ? (
                        <>
                            <i className="iconfont icon-a-zhongmingmingwancheng2x cursor-pointer" onClick={(e) => stopPropagation(e, () => {
                                onCurrent()
                            })} />
                            <i className="iconfont icon-a-quxiaoshuru2x cursor-pointer" onClick={(e) => stopPropagation(e, () => {
                                onEdit(false)
                            })} />
                        </>
                    ) : (
                        <>
                            <i className="iconfont icon-a-zhongmingming2x cursor-pointer" onClick={(e) => stopPropagation(e, () => {
                                onEdit(true)
                            })} />
                            <i className="iconfont icon-a-shanchu2x cursor-pointer" onClick={(e) => stopPropagation(e, () => {
                                confirm({
                                    title: '确认要删除吗？',
                                    content: '删除后将不可恢复',
                                    okText: '删除',
                                    cancelText: '取消',
                                    onOk() {
                                        onDelete();
                                    },
                                    onCancel() {

                                    }

                                })
                            })} />
                        </>
                    )}
                </Flex>
            </div>
        </>
    )
}

interface ChatListProps {
    list: Chat[],
    chatId: number | null,
    setChatId: (id: number | null) => void,
    setChatList: (list: Chat[]) => void,
    loading: boolean,
    onRefresh: () => void
    messageApi: MessageInstance
    controller: AbortController | null
    setChatLoading: (loading: boolean) => void
}

const ChatList: React.FC<ChatListProps> = ({ list, chatId, setChatId, loading, onRefresh, setChatList, messageApi, controller, setChatLoading }) => {
    function handleDelete(id: number) {
        if (chatId === id) {
            setChatId(null)
        }
        deleteChat({ id }).then(() => {
            onRefresh()
        })
    }

    function handleAdd() {
        setChatId(null)
        createChat({ name: '新建对话' }).then(() => {
            onRefresh()
        })
    }

    return (
        <Flex vertical className="w-[340px] h-full shrink-0 bg-white rounded-r-xl box-border p-5">
            <div className="mt-2 w-full h-[40px] shrink-0 bg-[#3a7af00d] flex justify-center items-center text-[#3A7AF0] text-[14px] font-medium cursor-pointer rounded-md" onClick={handleAdd}><PlusOutlined className="mr-1" />新建对话</div>
            <div className="mt-7 flex-1 overflow-y-auto">
                {
                    loading ? <Flex className="w-full h-full" align="center" justify="center"><Spin /></Flex> : list.map((item, index) => {
                        return (<ChatItem active={chatId === item.id} value={item.tempValue}
                            onValueChange={(value) => {
                                setChatList(
                                    produce(
                                        list, draft => {
                                            draft[index].tempValue = value
                                        }
                                    )
                                )
                            }}
                            onEdit={(isEdit) => setChatList(
                                produce(
                                    list, draft => {
                                        draft.forEach(item => {
                                            item.isEdit = false
                                        })
                                        draft[index].tempValue = item.name
                                        draft[index].isEdit = isEdit
                                    }
                                )
                            )}
                            onCurrent={async () => {
                                try {
                                    await updateChat({ id: item.id, name: item.tempValue })
                                    setChatList(
                                        produce(
                                            list, draft => {
                                                draft[index].name = item.tempValue
                                                draft[index].isEdit = false
                                            }
                                        )
                                    )
                                    messageApi.success('修改成功')
                                } catch (error) {
                                    setChatList(
                                        produce(
                                            list, draft => {
                                                draft[index].tempValue = item.name
                                                draft[index].isEdit = false
                                            }
                                        )
                                    )
                                    if (error instanceof Error) {
                                        messageApi.error(error.message)
                                    }
                                }
                            }}
                            title={item.name} isEdit={item.isEdit} key={index} onClick={() => {
                                if (controller) {
                                    setChatLoading(false)
                                    controller.abort()
                                }
                                setChatId(item.id)
                            }} onDelete={() => handleDelete(item.id)} />)
                    })
                }
            </div>

        </Flex>
    )
}

export default ChatList