import { fileURLToPath, URL } from "url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import externalGlobals from "rollup-plugin-external-globals";
import { createHtmlPlugin } from "vite-plugin-html";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const injectScript =
    mode === "production"
      ? [
          '<script defer src="https://static.to8to.com/gb_js/react/18.2.0/react.production.min.js"></script>',
          '<script defer src="https://static.to8to.com/gb_js/react/18.2.0/react-dom.production.min.js"></script>',
        ]
      : [];

  return {
    server: {
      host: true,
      port: 8888,
      open: false,
    },
    plugins: [
      react(),
      createHtmlPlugin({
        inject: {
          data: {
            title: "云影视频编辑器",
            injectScript: injectScript.join(""),
          },
        },
        minify: true,
      }),
    ],
    resolve: {
      alias: {
        src: fileURLToPath(new URL("./src", import.meta.url)),
        utils: fileURLToPath(new URL("./src/utils", import.meta.url)),
        config: fileURLToPath(new URL("./src/config", import.meta.url)),
      },
    },
    css: {
      preprocessorOptions: {
        less: {
          javascriptEnabled: true,
          modifyVars: {
            hack: `true; @import (reference) "${path.resolve("src/styles/theme.less")}";`,
          },
        },
      },
    },
    define: {
      "import.meta.env.BOSS_ENV": JSON.stringify(process.env.BOSS_ENV || "dev"),
    },
    build: {
      cssTarget: "chrome58",
      rollupOptions: {
        external: ["react", "react-dom"],
        plugins: [
          externalGlobals({
            react: "React",
            "react-dom": "ReactDOM",
          }),
        ],
        output: {},
      },
    },
  };
});
