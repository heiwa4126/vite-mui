# Rolldown Manual Chunks Plugin

Vite+ プロジェクトで Rollup スタイルの `manualChunks` 設定を Rolldown の `codeSplitting` で使用できるようにするプラグインです。

## 概要

Rolldown の `codeSplitting` は `groups` ベースの設定を使用します。このプラグインは、より使いやすい Rollup スタイルの `manualChunks` オブジェクト形式をサポートし、自動的に `groups` 形式に変換します。

## 特徴

- ✅ Rollup スタイルのオブジェクトベース `manualChunks` をサポート
- ✅ 自動的に Rolldown の `groups` 形式に変換
- ✅ 優先度を自動設定
- ✅ スコープ付きパッケージ（`@babel/core` など）に対応
- ⚠️ 関数ベースの `manualChunks` には非対応（Rolldown の特性による制限）

## インストール

このプラグインはプロジェクト内に含まれています。`src/plugins/rolldown-manual-chunks.ts` から使用できます。

## 使用方法

### 基本的な使い方

`vite.config.ts` で `manualChunks` ヘルパーを使用します：

```typescript
import { manualChunks } from "./src/plugins/rolldown-manual-chunks";

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: manualChunks({
          vendor: ["react", "react-dom"],
          router: ["react-router-dom"],
          emotion: ["@emotion/react", "@emotion/styled"],
          mui: ["@mui/material", "@mui/icons-material"],
        }),
      },
    },
  },
});
```

### 従来の groups 形式との比較

**Before (groups 形式):**

```typescript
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
  ],
}
```

**After (manualChunks 形式):**

```typescript
codeSplitting: manualChunks({
  "react-dom": ["react-dom", "react-router-dom"],
  react: ["react"],
});
```

## 動作原理

プラグインは以下の処理を実行します：

1. **オブジェクト形式の解析**: 各チャンク名とそのモジュールリストを取得
2. **正規表現パターン生成**: モジュール名を正規表現パターンに変換
3. **優先度設定**: チャンクの定義順序から優先度を自動割り当て
4. **groups 形式への変換**: Rolldown の `groups` 形式に変換

### 変換例

```typescript
manualChunks({
  react: ["react", "react-dom"], // 優先度: 100
  vendor: ["axios", "lodash"], // 優先度: 99
});
```

は以下に変換されます：

```typescript
{
  groups: [
    {
      name: "react",
      test: /node_modules[\\/]((^|[\\/])react([\\/]|$)|(^|[\\/])react-dom([\\/]|$))/,
      priority: 100,
    },
    {
      name: "vendor",
      test: /node_modules[\\/]((^|[\\/])axios([\\/]|$)|(^|[\\/])lodash([\\/]|$))/,
      priority: 99,
    },
  ];
}
```

## 優先度について

変換時に優先度は次のように割り当てられます：

- 最初のチャンク: 優先度 100
- 次のチャンク: 優先度 99
- 以降: 1 ずつ減少

**重要**: より高い優先度のチャンクが優先的にマッチします。複数のパターンにマッチするモジュールの場合、最初に定義されたチャンクに割り当てられます。

## 制限事項

### 関数ベースの manualChunks はサポートされていません

Rollup の関数ベース形式は動的であり、Rolldown の静的 `groups` パターンに直接変換できません：

```typescript
// これはサポートされていません
manualChunks((id) => {
  if (id.includes("react")) return "react";
  return null;
});
```

代わりに、オブジェクト形式を使用してください。

### パッケージ名の正確性

プラグインは `node_modules` 内のパッケージ名に基づいてマッチングを行います。以下の点に注意してください：

- スコープなしのパッケージ: `react`, `lodash`
- スコープ付きパッケージ: `@babel/core`, `@mui/material`
- サブパスの指定は推奨されません

## テスト

プラグインのテストを実行：

```bash
vp test src/plugins/rolldown-manual-chunks.test.ts
```

## トラブルシューティング

### チャンクが期待通りに作成されない

1. **パッケージ名の確認**: `node_modules` のディレクトリ構造を確認
2. **優先度の確認**: より高い優先度のチャンクがマッチしていないか確認
3. **正規表現パターンの確認**: ブラウザの DevTools でバンドル結果を確認

### 警告メッセージが表示される

```
Function-based manualChunks cannot be fully converted to Rolldown groups.
```

この場合は、オブジェクト形式の `manualChunks` を使用してください。

## 型安全性

TypeScript の型定義が含まれており、IDEs では自動補完が機能します。

```typescript
// 型安全な使用方法
const chunks = manualChunks({
  vendor: ["react"], // ✅ 文字列配列
  invalid: 123, // ❌ エラー: 数値は許可されていません
});
```

## 参考資料

- [Rollup manualChunks ドキュメント](https://rollupjs.org/guide/en/#output-manualchunks)
- [Rolldown codeSplitting](https://rolldown.rs/)
- [Vite+ ガイド](https://viteplus.dev/)
