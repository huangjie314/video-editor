import React, { Suspense, useRef } from "react";
import { BrowserRouter, useNavigate, useLocation } from "react-router-dom";
import { ConfigProvider, Spin } from "antd";
import locale from "antd/lib/locale/zh_CN";
import { StyleProvider, legacyLogicalPropertiesTransformer } from "@ant-design/cssinjs";
import Routes from "src/router/index";
import { store } from "src/store/index";
import { Provider } from "react-redux";
import { useEffect } from "react";
import { onRouterBefore } from "src/router/index";
import { registerInterceptors } from "utils/http";

const WithGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const called = useRef(false);
  if (!called.current) {
    registerInterceptors(navigate);
    called.current = true;
  }

  useEffect(() => {
    onRouterBefore(location, navigate);
  }, [pathname, navigate]);

  return (
    <Suspense
      fallback={
        <Spin
          size="large"
          style={{ position: "absolute", top: "40%", left: "50%", transform: "translate(-50%)" }}
        />
      }
    >
      {children}
    </Suspense>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <StyleProvider hashPriority="high" transformers={[legacyLogicalPropertiesTransformer]}>
        <ConfigProvider
          locale={locale}
          theme={{
            token: {
              colorPrimary: "#3A8EF0",
              colorBgContainer: "rgba(0,0,0, 1)",
              colorTextPlaceholder: "#5e5d5d",
              controlOutline: "transparnt",
              colorBorder: "rgba(217, 217, 217, 0.5)",
              borderRadius: 4,
              borderRadiusLG: 6,
              colorText: "#979997",
              colorFillSecondary: "rgba(30, 30, 30, 1)",
            },
          }}
        >
          <BrowserRouter>
            <WithGuard>
              <Routes />
            </WithGuard>
          </BrowserRouter>
        </ConfigProvider>
      </StyleProvider>
    </Provider>
  );
};

export default App;
