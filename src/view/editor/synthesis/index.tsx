import "./index.less";
import { Button, Form, Input, Modal, Select } from "antd";
const { useForm } = Form;

interface ISynthesisPopProp {
  isShowSynthesisPop: boolean;
  onShowSynthesisPop: (isShow: boolean) => void;
}
export interface ISynthsisFormData {
  username: string;
  format: string;
  resolution: string;
}

export default function SynthesisPop({
  isShowSynthesisPop,
  onShowSynthesisPop,
}: ISynthesisPopProp) {
  const [form] = useForm<ISynthsisFormData>();
  const formInitData = {
    username: "",
    format: "mp4",
    resolution: null,
  };

  // const showModal = () => {
  //     onShowSynthesisPop(true);
  // };

  const handleOk = () => {
    onShowSynthesisPop(false);
  };

  const hideModal = () => {
    form.resetFields();
    onShowSynthesisPop(false);
  };
  const onFinish = (values: any) => {
    console.log("Success:", values);
  };

  const onFinishFailed = () => {
    onShowSynthesisPop(false);
  };
  return (
    <>
      <Modal
        className="header-synthesis-pop"
        width={426}
        title="合成设置"
        open={isShowSynthesisPop}
        onOk={handleOk}
        onCancel={hideModal}
        footer={null}
      >
        <div className="header-line"></div>
        <Form
          name="basic"
          form={form}
          labelCol={{ span: 4 }}
          wrapperCol={{ span: 18, offset: 1 }}
          style={{ maxWidth: 600 }}
          initialValues={formInitData}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
          autoComplete="off"
        >
          <Form.Item
            label="名称"
            name="username"
            rules={[{ required: true, message: "请输入名称" }]}
          >
            <Input placeholder="请输入名称" maxLength={32} />
          </Form.Item>
          <Form.Item name="format" label="格式" rules={[{ required: true, message: "请选择格式" }]}>
            <Select
              placeholder="请选择格式"
              disabled
              allowClear
              options={[{ value: "mp4", label: "MP4" }]}
            ></Select>
          </Form.Item>
          <Form.Item
            name="resolution"
            label="分辨率"
            rules={[{ required: true, message: "请选择分辨率" }]}
          >
            <Select
              placeholder="请选择分辨率"
              allowClear
              options={[
                { value: "720P", label: "720P高清（适合社交娱乐）" },
                { value: "1080P", label: "1080P超清（适合高品质追求）" },
              ]}
            ></Select>
          </Form.Item>
          <div className="header-line"></div>
          <Form.Item wrapperCol={{ offset: 12, span: 16 }} className="header-floor">
            <Button type="primary" className="header-floor-cancel" onClick={hideModal}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              合成
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
