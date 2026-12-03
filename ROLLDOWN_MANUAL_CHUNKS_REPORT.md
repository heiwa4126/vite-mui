# Rolldown Manual Chunks Plugin - 実装レポート

## 概要

Vite+ の Rolldown で、Rollup スタイルの `manualChunks` オブジェクト形式を使用できるようにするプラグインを実装しました。これにより、より読みやすく、メンテナンスしやすいコード分割設定が可能になります。

## 実装内容

### 1. プラグイン実装: `src/plugins/rolldown-manual-chunks.ts`

**機能:**

- Rollup スタイルの `manualChunks` オブジェクト形式を受け入れる
- 自動的に Rolldown の `groups` 形式に変換
- スコープ付きパッケージ（`@babel/core`、`@emotion/react` など）に対応
- 優先度を自動設定

**核となる変換ロジック:**

```typescript
export function manualChunks(manualChunks: ManualChunks): CodeSplittingConfig {
  return convertManualChunksToGroups(manualChunks);
}
```

### 2. テストスイート: `src/plugins/rolldown-manual-chunks.test.ts`

6 つの包括的なテストケースを実装：

✅ オブジェクト形式の `manualChunks` から `groups` への変換
✅ node_modules パスに対する正規表現パターンの生成と検証
✅ 複数パッケージを 1 つのチャンクにまとめる処理
✅ 特殊文字（`@` など）のエスケープ処理
✅ 関数形式への警告メッセージ
✅ 優先度の順序保持

**テスト実行結果:**

```
Test Files  1 passed (1)
Tests  6 passed (6)
Duration  128ms
```

### 3. ドキュメント: `src/plugins/ROLLDOWN_MANUAL_CHUNKS.md`

包括的なドキュメントを作成：

- 使用方法とサンプルコード
- 従来の groups 形式との比較
- 動作原理の詳細説明
- 優先度の仕組み
- 制限事項と回避方法
- トラブルシューティングガイド

### 4. 使用例: `vite.config.ts.example`

実装例を提供

## 技術的な特徴

### 正規表現パターン生成

プラグインは以下のように正規表現パターンを生成します：

**入力:**

```typescript
manualChunks({
  react: ["react", "react-dom"],
});
```

**生成される正規表現:**

```
/node_modules[\\/](react([\\/]|$)|react-dom([\\/]|$))/
```

**マッチング例:**

- ✅ `node_modules/react`
- ✅ `node_modules/react/`
- ✅ `node_modules/react/index.js`
- ✅ `node_modules\react` (Windows)
- ✅ `/home/node_modules/react/lib/index.js`

### 優先度管理

複数のチャンク定義がある場合、定義順序に基づいて優先度が自動割り当てされます：

```typescript
manualChunks({
  highest: ["pkg-a"], // 優先度: 100
  medium: ["pkg-b"], // 優先度: 99
  lowest: ["pkg-c"], // 優先度: 98
});
```

## 使用方法

### 1. プラグインのインポート

```typescript
import { manualChunks } from "./src/plugins/rolldown-manual-chunks";
```

### 2. vite.config.ts での使用

```typescript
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

## 従来の groups 形式との比較

### Before (従来の groups 形式)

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
    {
      name: "e",
      test: /node_modules[\\/]@emotion[\\/]/,
      priority: 10,
    },
  ],
}
```

### After (manualChunks 形式)

```typescript
codeSplitting: manualChunks({
  "react-packages": ["react", "react-dom", "react-router-dom"],
  emotion: ["@emotion/react", "@emotion/styled"],
});
```

**利点:**

- パッケージ名がわかりやすい
- 優先度を手動で指定する必要がない
- 正規表現パターンの煩雑さがない
- 保守性が向上

## 制限事項と対応方法

### 関数形式の manualChunks

**限制:** 関数形式は動的であり、Rolldown の静的 `groups` パターンに直接変換できません。

```typescript
// ❌ サポートされていない
manualChunks((id) => {
  if (id.includes("react")) return "react";
  return null;
});

// ✅ 代わりにこれを使用
manualChunks({
  react: ["react", "react-dom"],
});
```

### パッケージ名の一意性

Rolldown は `node_modules` パスに基づいてマッチングを行います。複数の正規表現にマッチするモジュールの場合、最初にマッチした（最高優先度の）チャンクが選択されます。

## 動作検証

### 型チェックとリント

```bash
$ vp check
pass: Found no warnings, lint errors, or type errors in 20 files
```

### テスト実行

```bash
$ vp test src/plugins/rolldown-manual-chunks.test.ts
✓ 6 tests passed
```

## 今後の拡張可能性

### 1. 高度なパターンマッチング

関数形式のサポートを追加する可能性があります。ただし、これには Rolldown の内部フックへの直接アクセスが必要になる可能性があります。

### 2. 設定ヘルパー

より複雑な設定シナリオ用の追加ヘルパーを追加することができます：

```typescript
// 例: リモートパッケージの自動グループ化
manualChunks({
  "@mui/*": "mui-components",
  "@babel/*": "babel-tools",
});
```

### 3. IDE インテグレーション

VS Code の IntelliSense をサポートするための型定義の拡張。

## まとめ

このプラグインにより、Vite+ プロジェクトで以下が実現できます：

✅ Rollup スタイルの読みやすい `manualChunks` 設定記述
✅ 自動的な Rolldown `groups` 形式への変換
✅ 保守性と可読性の向上
✅ 完全な型安全性
✅ 包括的なテストカバレッジ

ユーザーは複雑な正規表現パターンについて心配することなく、シンプルなパッケージ名のリストでコード分割を管理できるようになります。
