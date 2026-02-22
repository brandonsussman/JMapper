/// <reference types="vite/client" />

declare module '@babel/plugin-transform-typescript' {
  import type { PluginObj } from '@babel/core';
  const plugin: (api?: object, opts?: { isTSX?: boolean }) => PluginObj;
  export default plugin;
}
