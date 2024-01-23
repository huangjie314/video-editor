import React from "react";
import { Button, Form, Input } from "antd";
import useVerifyCode from "src/hooks/useVerifyCode";
import { useLogin } from "src/hooks/useLogin";
import { useLocation } from "react-router";

function getRedirectUrlFromSearch(search: string): string | null {
  if (!search) return null
  const params = new URLSearchParams(search)
  return params.get("redirect")
}

export default function Login() {
  const [form] = Form.useForm();
  const { countdown, graphCode, sendVerifyCode, refreshGraphCode } = useVerifyCode(60);
  const doLogin = useLogin();
  const location = useLocation();

  const onFinish = (values: any) => {
    const redirectUrl = getRedirectUrlFromSearch(location.search)
    doLogin(
      {
        phone: values.phone,
        code: values.code,
      },
      {
        url: redirectUrl || "/editor",
        replace: true,
      },
    );
  };

  const onSendVerifyCode = () => {
    const nameList = ["phone"];
    if (graphCode.img) {
      nameList.push("graphCode");
    }
    form
      .validateFields(nameList)
      .then(values => {
        sendVerifyCode({
          phone: values.phone,
          imgCode: values.graphCode,
        });
      })
      .catch(() => { });
  };

  return (
    <Form
      form={form}
      initialValues={{ remember: true }}
      onFinish={onFinish}
      autoComplete="off"
      layout="vertical"
      size="large"
      style={{ marginTop: "32px" }}
    >
      <Form.Item
        name="phone"
        rules={[
          {
            required: true,
            message: "请输入正确手机号！",
            whitespace: true,
            pattern: /^1[3-9]\d{9}$/,
          },
        ]}
      >
        <Input placeholder="手机号" maxLength={11} className="input-item" />
      </Form.Item>

      {graphCode.img ? (
        <Form.Item
          name="graphCode"
          rules={[
            {
              required: true,
              message: "请输入图形验证码！",
            },
          ]}
        >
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
          suffix={<VerifyCode countdown={countdown} onClick={onSendVerifyCode} />}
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

const VerifyCode: React.FC<TVerifyCodeProps> = ({ countdown, onClick }) => {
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
