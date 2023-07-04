import React from "react";
import { Link } from "react-router-dom";
import { Button, Result } from "antd";

const Component: React.FC = () => {
  return (
    <Result
      status="403"
      title="403"
      subTitle="Sorry, you are not authorized to access this page."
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
