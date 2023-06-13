import React from "react";
import { BrowserRouter } from "react-router-dom";
import { ConfigProvider } from "antd";
import locale from "antd/lib/locale/zh_CN";
import Router from "src/router/index";
import { store } from "src/store/index";
import { Provider } from "react-redux";

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <ConfigProvider locale={locale}>
        <BrowserRouter>
          <Router />
        </BrowserRouter>
      </ConfigProvider>
    </Provider>
  );
};

export default App;
