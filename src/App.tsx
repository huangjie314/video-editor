import React, { Suspense } from "react";
import { BrowserRouter, useNavigate, useLocation } from "react-router-dom";
import { ConfigProvider, Spin } from "antd";
import locale from "antd/lib/locale/zh_CN";
import Routes from "src/router/index";
import { store } from "src/store/index";
import { Provider } from "react-redux";
import { useEffect } from "react";
import { onRouterBefore } from "src/router/index";

const WithGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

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
      <ConfigProvider locale={locale}>
        <BrowserRouter>
          <WithGuard>
            <Routes />
          </WithGuard>
        </BrowserRouter>
      </ConfigProvider>
    </Provider>
  );
};

export default App;
