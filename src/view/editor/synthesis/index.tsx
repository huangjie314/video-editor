import "./index.less";
import { Button, Form, Input, Modal, Select } from "antd";
import { useState } from "react";
import { fetchSynthesis } from "src/api/video";
import {
  ISynthesis,
  IVideoSynthesisParams,
  TPicResource,
  TSpeechSynthesisParams,
} from "src/types/api";
import { EDriveMode } from "src/types/enum";
const { useForm } = Form;

interface ISynthesisPopProp {
  isShowSynthesisPop: boolean;
  onShowSynthesisPop: (isShow: boolean) => void;
}
export interface ISynthsisFormData {
  videoName: string;
  format: string;
  resolution: string;
}

export default function SynthesisPop({
  isShowSynthesisPop,
  onShowSynthesisPop,
}: ISynthesisPopProp) {
  const [form] = useForm<ISynthsisFormData>();
  const [isShowExpendTip, setIsShowExpendTip] = useState<boolean>(false);
  const formInitData = {
    videoName: "",
    format: "mp4",
    resolution: "1080P",
  };

  const hideModal = () => {
    form.resetFields();
    onShowSynthesisPop(false);
  };
  const onFinish = (values: any) => {
    setIsShowExpendTip(true);
    console.log("values:", values);
  };

  const onFinishFailed = () => {};

  const handleExpendTipOk = () => {
    const { videoName } = form.getFieldsValue();
    const pictureResourceList: Array<TPicResource> = [
      {
        resourceId: 0,
        resourceUrl: "https://pic.to8to.com/te/shortlink/0b58972a073a4be088f5583d32dbc5d2.jpg",
        type: "BACKGROUND",
        resourceMetadata: {
          positionX: "0",
          positionY: "0",
          scaling: "1",
        },
      },
    ];
    const speechSynthesisParam: TSpeechSynthesisParams = {
      styleId: "1",
      styleType: "1",
      timbreId: 1,
      toneId: "yaxin-female",
    };
    const videoSynthesisParam: IVideoSynthesisParams = {
      anchorId: 1,
      apparelId: "red_suit",
      colorId: "#c03d35",
      digitalHumanId: "yidan",
      positionHorizontal: -0.25,
      positionVertical: 0.1,
      postureId: "stand",
      zoom: 1,
    };
    // 发送请求，关闭弹窗
    const params: ISynthesis = {
      drivingInput: "你好我是数字人大哥，别打我",
      drivingMode: EDriveMode.TEXT,
      enableSubtitle: false,
      pictureResourceList,
      speechSynthesisParam,
      videoCover: "",
      videoName,
      videoSynthesisParam,
    };
    fetchSynthesis(params).then(() => {
      form.resetFields();
      onShowSynthesisPop(false);
      setIsShowExpendTip(false);
    });
  };
  const handleExpendTipHide = () => {
    setIsShowExpendTip(false);
  };
  return (
    <>
      <Modal
        className="header-synthesis-pop"
        width={426}
        title="合成设置"
        open={isShowSynthesisPop}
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
            name="videoName"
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

      <Modal
        className="header-expend-tip"
        width={426}
        title="功能消耗提示"
        open={isShowExpendTip}
        onOk={handleExpendTipOk}
        onCancel={handleExpendTipHide}
      >
        <div className="header-expend-content">
          本次合成预计使用数字人 1分30秒(按每15秒整数计算)
        </div>
        <div className="header-expend-content">当前数字人剩象可用2小时1分45秒</div>
        <div className="header-line"></div>
      </Modal>
    </>
  );
}
