/**
 * Vite plugin: harvests lexical scope and injects it as the second argument to JMapper(schema).
 * Target: return JMapper(schema) → return JMapper(schema, { user, items, show, set, ... })
 */

import { transformSync } from '@babel/core';
import * as t from '@babel/types';
import transformTypeScript from '@babel/plugin-transform-typescript';
import type { Plugin } from 'vite';

const GLOBALS = new Set([
  'React', 'useState', 'useEffect', 'useContext', 'useRef', 'useMemo', 'useCallback', 'useReducer',
  'console', 'undefined', 'null', 'true', 'false', 'NaN', 'Infinity',
  'Array', 'Object', 'Number', 'String', 'Boolean', 'Symbol', 'Promise', 'Map', 'Set', 'RegExp',
  'JSON', 'Math', 'Date', 'Error', 'parseInt', 'parseFloat', 'isNaN', 'isFinite',
  'decodeURI', 'decodeURIComponent', 'encodeURI', 'encodeURIComponent',
  'JMapper', 'require', 'module', 'exports', 'process', 'global', 'window', 'document',
  'fetch', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval',
]);

function jmapperBabelPlugin() {
  return {
    visitor: {
      CallExpression(path: { node: t.CallExpression; scope: { getFunctionParent: () => { getAllBindings: () => Record<string, unknown> } | null } }) {
        const { node } = path;
        const callee = node.callee;
        if (!t.isIdentifier(callee) || callee.name !== 'JMapper') return;
        if (node.arguments.length !== 1) return;

        const fnScope = path.scope.getFunctionParent();
        if (!fnScope) return;

        const bindings = fnScope.getAllBindings();
        const names = Object.keys(bindings).filter((name) => !GLOBALS.has(name));
        if (names.length === 0) return;

        const scopeObject = t.objectExpression(
          names.map((name) =>
            t.objectProperty(t.identifier(name), t.identifier(name), false, true)
          )
        );
        node.arguments.push(scopeObject);
      },
    },
  };
}

export default function vitePluginJMapper(): Plugin {
  return {
    name: 'vite-plugin-jmapper',
    enforce: 'pre',
    transform(code: string, id: string) {
      if (!/\.(jsx?|tsx?)$/.test(id)) return null;
      if (!code.includes('JMapper(')) return null;

      try {
        const result = transformSync(code, {
          filename: id,
          plugins: [[transformTypeScript, { isTSX: true }], jmapperBabelPlugin],
          parserOpts: { plugins: ['jsx', 'typescript'] },
          retainLines: true,
        });
        return result?.code ? { code: result.code, map: result.map } : null;
      } catch {
        return null;
      }
    },
  };
}
