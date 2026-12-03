import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins, loadEnv } from "vite-plus";
import { minifyHtml2 } from "@heiwa4126/vite-plugin-minify-html";
import { manualChunks } from "./src/plugins/rolldown-manual-chunks";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load app-level env vars to node-level env vars.
  process.env = { ...process.env, ...loadEnv(mode, process.cwd()) };

  return {
    staged: {
      "*": "vp check --fix",
    },
    fmt: {},
    lint: {
      jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
      rules: { "vite-plus/prefer-vite-plus-imports": "error" },
      options: { typeAware: true, typeCheck: true },
    },
    plugins: lazyPlugins(() => [react(), minifyHtml2()]),
    // base: process.env.VITE_BASE_URL || "/",
    base: process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "./", // for GitHUb Actions
    build: {
      rolldownOptions: {
        output: {
          minify: {
            compress: {
              dropConsole: true,
              dropDebugger: true,
            },
          },
          codeSplitting: manualChunks({
            "react-packages": ["react", "react-dom", "react-router-dom"],
            emotion: ["@emotion/react", "@emotion/styled"],
            mui: ["@mui/material", "@mui/icons-material"],
          }),
        },
      },
    },
  };
});
