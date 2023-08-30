import "./index.less";
import { Button, message, Modal, Form, Input } from "antd";
import { Link } from "react-router-dom";
import { useCheckSynthesis } from "src/hooks/useMaterialMap";
import { useSaveDraft } from "src/hooks/useSaveDraft";
import { useSaveTemplate } from "src/hooks/useSaveTemplate";
import { useRef, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { useEditState } from "src/hooks/useEditState";
import { EEditState } from "src/types/enum";
import { useForm } from "antd/es/form/Form";

interface IHeaderProp {
  onShowSynthesisPop: (isShow: boolean) => void;
}

export interface ITemplateFormData {
  templateName: string;
}
export default function Header({ onShowSynthesisPop }: IHeaderProp) {
  const [form] = useForm<ITemplateFormData>();
  const [editState, setEditState] = useEditState();
  const isChecked = useCheckSynthesis();
  const [isShowTip, setIsShowTip] = useState<boolean>(false);
  const [, saveDraft] = useSaveDraft();
  const [, saveTemplate] = useSaveTemplate();
  const [isShowTemplatePop, setIsShowTemplatePop] = useState(false);
  const [loading, setLoading] = useState(false);
  const optRef = useRef<string>();

  useHotkeys("ctrl+s", e => cutImageByCanvas(e));

  const cutImageByCanvas = async (event: Event) => {
    event.stopPropagation();
    event.preventDefault();
    saveDraft();
  };

  const handleQuit = () => {
    setIsShowTip(true);
    optRef.current = "quit";
  };

  const handleCancel = () => {
    setIsShowTip(false);
    setIsShowTemplatePop(false);
    setEditState(EEditState.EDIT);
  };

  const handleTipModalOk = () => {
    setIsShowTip(false);
    setIsShowTemplatePop(true);
  };

  const handleSaveDraft = async () => {
    setLoading(true);
    await saveDraft();
    setLoading(false);
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    await saveTemplate(values.videoName);
    setLoading(false);
    setIsShowTip(false);
    setIsShowTemplatePop(false);
    if (optRef.current === "quit") {
      // 点过退出
      setEditState(EEditState.EDIT);
      optRef.current = "";
    }
  };

  return (
    <>
      <Link to="/">
        <div className="logo"></div>
      </Link>
      <div className="header-frame">
        {editState === EEditState.TEMPLATE && (
          <div className="header-frame-template">
            <Button
              className="header-opt-btn"
              style={{ backgroundColor: "#3A8EF0" }}
              onClick={() => {
                setIsShowTemplatePop(true);
              }}
            >
              保存模板
            </Button>
            <Button className="header-opt-btn" onClick={handleQuit}>
              退出
            </Button>
          </div>
        )}
        {editState === EEditState.EDIT && (
          <div className="header-frame-editor">
            <Button className="header-opt-btn" onClick={handleSaveDraft} loading={loading}>
              保存草稿
            </Button>
            <Button
              className="header-opt-btn"
              style={{ backgroundColor: "#3A8EF0" }}
              onClick={() => {
                const isCanSynthesis = isChecked();
                if (isCanSynthesis) {
                  return message.error(isCanSynthesis);
                }
                onShowSynthesisPop(true);
              }}
            >
              合成
            </Button>
          </div>
        )}
      </div>
      <Modal
        className="header-synthesis-pop"
        width={426}
        title="模板设置"
        open={isShowTemplatePop}
        footer={null}
      >
        <div className="header-line"></div>
        <Form
          name="basic"
          form={form}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 18, offset: 1 }}
          style={{ maxWidth: 600 }}
          onFinish={onFinish}
          autoComplete="off"
        >
          <Form.Item
            label="名称"
            name="videoName"
            rules={[{ required: true, message: "请输入名称" }]}
          >
            <Input placeholder="请输入名称" maxLength={32} />
          </Form.Item>
          <div className="header-line"></div>
          <Form.Item wrapperCol={{ offset: 12, span: 16 }} className="header-floor">
            <Button type="primary" className="header-floor-cancel" onClick={handleCancel}>
              取消
            </Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              保存
            </Button>
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        className="header-expend-tip"
        width={426}
        title="提示"
        open={isShowTip}
        onOk={handleTipModalOk}
        onCancel={handleCancel}
        confirmLoading={loading}
      >
        <div className="header-expend-content">是否保存当前模板</div>
      </Modal>
    </>
  );
}
