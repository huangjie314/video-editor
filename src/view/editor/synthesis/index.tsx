import "./index.less";
import { Button, Form, Input, Modal, Select } from "antd";
import { useCallback, useState } from "react";
import { fetchSynthesis } from "src/api/video";
import { useAppDispatch, useAppSelector } from "src/hooks/hooks";
import { RootState } from "src/store";
import { synthesisData } from "src/view/video/playerDataUtil";
import { fetchUserDetail } from "src/api/user";
import { dataURLtoFile, secondToTimeStr } from "src/utils/utils";
import { frameCount } from "src/config/playerInfo";
import { postObject } from "src/components/t8t-upload/api";
import { ACCESS_TYPE, BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { setSelectInstance } from "src/store/modules/player";

const { useForm } = Form;

interface ISynthesisPopProp {
  attribute: {
    isShowSynthesisPop: boolean;
  };
  onShowSynthesisPop: (isShow: boolean) => void;
}
export interface ISynthsisFormData {
  videoName: string;
  format: string;
  resolution: string;
}

export default function SynthesisPop({ attribute, onShowSynthesisPop }: ISynthesisPopProp) {
  const dispatch = useAppDispatch();
  const [form] = useForm<ISynthsisFormData>();
  const [isShowExpendTip, setIsShowExpendTip] = useState<boolean>(false);
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const instanceMap = useAppSelector((state: RootState) => state.player.instanceMap);
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeedObj = useAppSelector((state: RootState) => state.player.speed);
  const [remainingStr, setRemainingStr] = useState("");
  const [consumeTimeStr, setConsumeTimeStr] = useState("");
  const totleFrame = useAppSelector((state: RootState) => state.player.totleFrame);
  const [loading, setLoading] = useState<boolean>(false);
  const formInitData = {
    videoName: "",
    format: "mp4",
    resolution: "1080P",
  };

  const hideModal = () => {
    form.resetFields();
    onShowSynthesisPop(false);
  };
  const onFinish = async (values: any) => {
    const res = await fetchUserDetail();
    const timeStr = secondToTimeStr(totleFrame / frameCount);
    setConsumeTimeStr(timeStr);
    if (res) {
      const { durationTotalResidualNumStr, timesTotalResidualNumStr } = res.equityInformation;
      setRemainingStr(
        `当前数字人剩余可用${durationTotalResidualNumStr}，剩余音色使用次数${timesTotalResidualNumStr}`,
      );
      setIsShowExpendTip(true);
    }
    console.log("values:", values);
  };

  const onFinishFailed = () => {};

  const handleExpendTipOk = useCallback(async () => {
    // 合成视频，截图需要先去除选区效果，先这样处理吧，暂时没想到好的处理方式
    dispatch(setSelectInstance());
    await new Promise(resolve => {
      requestAnimationFrame(resolve);
    });
    if (loading) {
      return;
    }
    setLoading(true);
    const fieldValues = form.getFieldsValue();
    const second = totleFrame / frameCount;
    const canvas = document.getElementsByClassName("video-player-canvas")[0] as HTMLCanvasElement;
    const imgBase64 = canvas.toDataURL("image/jpg", 1);
    const uploadRes = await postObject({
      file: dataURLtoFile(imgBase64, "nihao.jpg"),
      accessType: ACCESS_TYPE.PUBLIC,
      customPath: "draft",
      bizId: BIZ_ID_TYPE.TC,
    });
    if (uploadRes && uploadRes.status === 200) {
      const url = uploadRes.result.url;
      const sendData = synthesisData(
        materialMap,
        instanceMap,
        currentRate,
        currentSpeedObj.value,
        fieldValues,
        second,
      );
      fetchSynthesis({ ...sendData, videoCover: url }).then(() => {
        setLoading(false);
        form.resetFields();
        onShowSynthesisPop(false);
        setIsShowExpendTip(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialMap, instanceMap, currentRate, currentSpeedObj.value, totleFrame, frameCount]);
  const handleExpendTipHide = () => {
    setIsShowExpendTip(false);
  };
  return (
    <>
      <Modal
        className="header-synthesis-pop"
        width={426}
        title="合成设置"
        open={attribute.isShowSynthesisPop}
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
              className="select"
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
              className="rate-select select"
              popupClassName="select__popup"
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
        confirmLoading={loading}
      >
        <div className="header-expend-content">
          本次合成预计使用数字人{consumeTimeStr}(按每15秒整数计算)
        </div>
        <div className="header-expend-content">{remainingStr}</div>
        <div className="header-line"></div>
      </Modal>
    </>
  );
}
