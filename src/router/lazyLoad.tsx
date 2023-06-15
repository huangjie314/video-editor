import React, { Suspense } from "react";
import { Spin } from "antd";
import { ComponentType } from "react";

const lazyLoad = (callback: () => Promise<{ default: ComponentType<any> }>): React.ReactNode => {
  const Component = React.lazy(callback);

  return (
    <Suspense
      fallback={
        <Spin
          tip="Loading"
          size="large"
          style={{ position: "absolute", top: "40%", left: "50%", transform: "translate(-50%)" }}
        />
      }
    >
      <Component />
    </Suspense>
  );
};

export default lazyLoad;
