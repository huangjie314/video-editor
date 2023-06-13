import React from "react";
import { Button, Form, Input } from "antd";
import useVerifyCode from "src/hooks/useVerifyCode";
import {useLogin} from "src/hooks/useLogin";

export default function Login() {
  const [form] = Form.useForm();
  const { countdown, graphCode, sendVerifyCode, refreshGraphCode } = useVerifyCode(60);
  const doLogin = useLogin();

  const onFinish = (values: any) => {
    console.log("Success:", form, values);
    doLogin({
      phone: values.phone,
      code: values.code,
    }, {
      url: '/editor',
      replace: true
    })
  };

  const onFinishFailed = (errorInfo: any) => {
    console.log("Failed:", form, errorInfo);
  };

  const onVerifyPhone = () => {
    const nameList = ["phone"];
    if (graphCode.img) {
      nameList.push("graphCode");
    }
    return form
      .validateFields(nameList)
      .then(value => {
        return value;
      })
      .catch(() => {});
  };

  const onClickVerifyCode = () => {
    onVerifyPhone().then(values => {
      if (values) {
        sendVerifyCode({
          phone: values.phone,
          imgCode: values.graphCode,
        });
      }
    });
  };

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
      <Form.Item name="phone" rules={[{ required: true, message: "请输入手机号！" }]}>
        <Input placeholder="手机号" type="number" maxLength={11} className="input-item" />
      </Form.Item>

      {graphCode.img ? (
        <Form.Item name="graphCode" rules={[{ required: true, message: "请输入图形验证码！" }]}>
          <Input
            placeholder="请输入图形验证码"
            className="input-item"
            suffix={<img onClick={refreshGraphCode} src={graphCode.img} />}
          />
        </Form.Item>
      ) : null}

      <Form.Item name="code" rules={[{ required: true, message: "请输入验证码！" }]}>
        <Input
          placeholder="请输入验证码"
          className="input-item"
          suffix={<VerifyCode countdown={countdown} onClick={onClickVerifyCode} />}
        />
      </Form.Item>

      <Form.Item>
        <Button className="login-btn" block type="primary" htmlType="submit">
          登录
        </Button>
      </Form.Item>
    </Form>
  );
}

type TVerifyCodeProps = {
  countdown: number;
  onClick(): void;
};

const VerifyCode: React.FC<TVerifyCodeProps> = props => {
  const { countdown, onClick } = props;
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick();
  };

  return countdown !== 0 ? (
    <div className="counter-text">{Math.round(countdown / 1000)}S后重发</div>
  ) : (
    <div className="verify-code-text" onClick={handleClick}>
      发送验证码
    </div>
  );
};
