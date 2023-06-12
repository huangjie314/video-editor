import React from "react";
import { Button, Form, Input } from "antd";
import { useState } from "react";
import { useCountDown } from "ahooks";
import { sendVerifyCodeRequest, sendLoginRequest } from 'src/utils/login'

export default function Login() {
  const [form] = Form.useForm();

  const onFinish = (values: any) => {
    console.log("Success:", form, values);
    sendLoginRequest(values)
  };

  const onFinishFailed = (errorInfo: any) => {
    console.log("Failed:", form, errorInfo);
  };

  const onVerifyPhone = () => {
    return form.validateFields(['phone']).then(value => {
      return value.phone;
    }).catch(() => {
    })
  }

  return (
    <Form
      form={form}
      initialValues={{ remember: true }}
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
      autoComplete="off"
      layout="vertical"
      size="large"
      style={{ marginTop: "32px" }}
    >
      <Form.Item
        name="phone"
        rules={[{ required: true, message: "请输入手机号！" }]}
      >
        <Input placeholder="手机号" type="number" maxLength={11} className="input-item" />
      </Form.Item>

      <Form.Item
        name="graphCode"
        rules={[{ required: true, message: "请输入图形验证码！" }]}
      >
        <Input placeholder="请输入图形验证码" className="input-item" 
        suffix={<img src="data:image/jpg;base64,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" />} />
      </Form.Item>

      <Form.Item
        name="code"
        rules={[{ required: true, message: "请输入验证码！" }]}
      >
        <Input placeholder="请输入验证码" className="input-item" suffix={<VerifyCode onVerifyPhone={onVerifyPhone} />} />
      </Form.Item>

      <Form.Item>
        <Button className="login-btn" block type="primary" htmlType="submit">
          登录
        </Button>
      </Form.Item>
    </Form>
  );
}

type IVerifyCodeProps = {
  onVerifyPhone(): Promise<string | undefined>
}

const VerifyCode: React.FC<IVerifyCodeProps> = (props) => {
  const [countNum, setCountNum] = useState(0);

  const [countdown] = useCountDown({
    targetDate: countNum,
  });

  const sendVerifyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    props.onVerifyPhone().then(phone => {
      setCountNum(Date.now() + 60000);
      sendVerifyCodeRequest(phone!);
    })
  };

  return (countdown !== 0 ? (
    <div className="counter-text">{Math.round(countdown / 1000)}S后重发</div>
  ) : (
    <div className="verify-code-text" onClick={sendVerifyCode}>
      发送验证码
    </div>
  )
  )
}
