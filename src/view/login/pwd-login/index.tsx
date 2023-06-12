import { Button, Form, Input } from "antd";

export default function Login() {
  const [form] = Form.useForm();

  const onFinish = (values: any) => {
    console.log("Success:", form, values);
  };

  const onFinishFailed = (errorInfo: any) => {
    console.log("Failed:", form, errorInfo);
  };

  return (
    <Form
      form={form}
      initialValues={{}}
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
      autoComplete="off"
      layout="vertical"
      size="large"
      style={{ marginTop: "32px" }}
    >
      <Form.Item
        name="username"
        rules={[{ required: true, message: "请输入账号！" }]}
      >
        <Input placeholder="账号" className="input-item" />
      </Form.Item>

      <Form.Item
        name="password"
        rules={[{ required: true, message: "请输入密码！" }]}
      >
        <Input.Password className="input-item" placeholder="密码" />
      </Form.Item>

      <Form.Item>
        <Button type="primary" block htmlType="submit" className="login-btn">
          登录
        </Button>
      </Form.Item>
    </Form>
  );
}
