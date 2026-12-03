import react from "@vitejs/plugin-react";
import { minify } from "html-minifier-next";
import { defineConfig, lazyPlugins, loadEnv, type Plugin } from "vite-plus";

const htmlMinifier: Plugin = {
  name: "html-minifier-next",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html) {
      return minify(html, {
        removeComments: true,
        collapseWhitespace: true,
        collapseBooleanAttributes: true,
        removeAttributeQuotes: false,
        removeEmptyAttributes: true,
        minifyCSS: true,
        minifyJS: true,
        minifyURLs: true,
      });
    },
  },
};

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
    plugins: lazyPlugins(() => [react(), htmlMinifier]),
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
          codeSplitting: {
            groups: [
              {
                name: "d",
                test: /node_modules[\\/](react-dom|react-router-dom)([\\/]|$)/,
                priority: 30,
              },
              {
                name: "r",
                test: /node_modules[\\/]react([\\/]|$)/,
                priority: 20,
              },
              {
                name: "e",
                test: /node_modules[\\/]@emotion[\\/]/,
                priority: 10,
              },
              {
                name: "m",
                test: /node_modules[\\/]@mui[\\/]material([\\/]|$)/,
                priority: 5,
              },
            ],
          },
        },
      },
    },
  };
});
