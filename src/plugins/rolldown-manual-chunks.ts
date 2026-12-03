/**
 * Vite+ plugin to support Rollup-style manualChunks in Rolldown's codeSplitting
 *
 * This plugin allows you to write codeSplitting configuration using Rollup's
 * manualChunks format (object-based) and automatically converts it
 * to Rolldown's groups format.
 *
 * Example usage:
 * ```typescript
 * import { manualChunks } from './plugins/rolldown-manual-chunks';
 *
 * rolldownOptions: {
 *   output: {
 *     codeSplitting: manualChunks({
 *       vendor: ['react', 'react-dom'],
 *       router: ['react-router-dom'],
 *     })
 *   }
 * }
 * ```
 */

import type { Plugin } from "vite";

type ModuleId = string;
type ChunkName = string;

/** Rollup-style manual chunks: object format */
interface ManualChunksObject {
  [chunkName: string]: string[];
}

/** Rollup-style manual chunks: function format */
type ManualChunksFunction = (id: ModuleId) => ChunkName | null;

type ManualChunks = ManualChunksObject | ManualChunksFunction;

/**
 * Rolldown group configuration format
 */
interface CodeSplittingGroup {
  name: string;
  test: RegExp;
  priority?: number;
}

interface CodeSplittingConfig {
  groups: CodeSplittingGroup[];
}

/**
 * Convert Rollup-style manualChunks to Rolldown-style groups
 */
function convertManualChunksToGroups(manualChunks: ManualChunks): CodeSplittingConfig {
  const groups: CodeSplittingGroup[] = [];
  let priority = 100;

  if (typeof manualChunks === "function") {
    console.warn(
      "Function-based manualChunks cannot be fully converted to Rolldown groups. " +
        "Consider using object-based manualChunks for better Rolldown compatibility.",
    );
    return { groups: [] };
  }

  // Object-based manualChunks conversion
  for (const [chunkName, moduleIds] of Object.entries(manualChunks)) {
    // Convert module IDs to a regex pattern that matches node_modules paths
    const patterns = moduleIds.map((id) => {
      // Escape special regex characters but keep the structure simple
      const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      // Match the package name in node_modules: node_modules/package or node_modules\package
      return `${escaped}([\\\\/]|$)`;
    });

    // Create a pattern that matches any of the packages
    const alternation = patterns.join("|");
    const pattern = new RegExp(`node_modules[\\\\/](${alternation})`);

    groups.push({
      name: chunkName,
      test: pattern,
      priority: priority--,
    });
  }

  return { groups };
}

/**
 * Vite+ helper function to transform manualChunks-style codeSplitting config
 *
 * @param manualChunks - Rollup-style manual chunks configuration
 * @returns Rolldown-style code splitting config
 */
export function manualChunks(manualChunks: ManualChunks): CodeSplittingConfig {
  return convertManualChunksToGroups(manualChunks);
}

/**
 * Optional: Vite+ plugin for future enhancements
 */
export function rolldownManualChunksPlugin(): Plugin {
  return {
    name: "rolldown-manual-chunks",
    apply: "build",
    enforce: "pre",

    config(config) {
      return config;
    },
  };
}

export default manualChunks;
