import React from "react";
import { Link } from "react-router-dom";
import { Button, Result } from "antd";

const Component: React.FC = () => {
  return (
    <Result
      status="404"
      title="404"
      subTitle="Sorry, the page you visited does not exist."
      extra={
        <Button type="primary">
          <Link to="/" replace>
            回首页
          </Link>
        </Button>
      }
    />
  );
};

export default Component;
