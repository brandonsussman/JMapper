/**
 * JMapper runtime: renders JML (JSON Markup Language) with React.createElement.
 * Resolves if, repeat, {{...}} interpolation, and on* event strings against scope.
 */

import React from 'react';
import type { JMLNode, JMLSchema, JMapperScope, JMapperComponents } from './types';

export interface JMapperOptions {
  components?: JMapperComponents;
}

const INTERP_REGEX = /\{\{([^}]+)\}\}/g;

function interpolate(str: string, scope: JMapperScope): string {
  return str.replace(INTERP_REGEX, (_, expr: string) => {
    try {
      const fn = new Function(...Object.keys(scope), `return (${expr.trim()});`);
      const value = fn(...Object.values(scope));
      return value == null ? '' : String(value);
    } catch {
      return '';
    }
  });
}

function evalInScope(expr: string | null | undefined, scope: JMapperScope): unknown {
  if (expr == null || expr === '') return undefined;
  const s = typeof expr === 'string' ? expr.trim() : String(expr);
  if (!s) return undefined;
  try {
    const fn = new Function(...Object.keys(scope), `return (${s});`);
    return fn(...Object.values(scope));
  } catch {
    return undefined;
  }
}

const SINGLE_INTERP = /^\s*\{\{\s*(.+?)\s\}\}\s*$/;

function resolveProps(props: JMLNode['props'], scope: JMapperScope): Record<string, unknown> {
  if (!props || typeof props !== 'object') return {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on') && typeof v === 'string') {
      out[k] = () => evalInScope(v, scope);
    } else if (typeof v === 'string') {
      const single = v.match(SINGLE_INTERP);
      out[k] = single ? evalInScope(single[1], scope) : interpolate(v, scope);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function JMapper(
  data: JMLSchema | null | undefined,
  scope: JMapperScope = {},
  options: JMapperOptions = {}
): React.ReactNode {
  const { components = {} } = options;

  if (data == null) return null;
  if (Array.isArray(data)) {
    return data.map((child, i) => (
      <React.Fragment key={i}>{JMapper(child, scope, options)}</React.Fragment>
    ));
  }

  if (typeof data !== 'object') return data;

  const { if: ifExpr, repeat, type, props = {}, text, children } = data as JMLNode;

  if (ifExpr !== undefined && !evalInScope(ifExpr, scope)) return null;

  if (repeat !== undefined) {
    const arr = evalInScope(repeat, scope);
    if (!Array.isArray(arr)) return null;
    return arr.map((item: unknown, index: number) => {
      const iterScope = { ...scope, item, index };
      const node = { ...data } as JMLNode;
      delete node.repeat;
      return (
        <React.Fragment key={index}>
          {JMapper(node, iterScope, options)}
        </React.Fragment>
      );
    });
  }

  const resolvedProps = resolveProps(props, scope);
  const childContent = text !== undefined ? interpolate(text, scope) : null;
  const childNodes = children && children.length
    ? children.map((child, i) => (
        <React.Fragment key={i}>{JMapper(child, scope, options)}</React.Fragment>
      ))
    : [];

  const allChildren = childContent !== null && childContent !== ''
    ? [childContent, ...childNodes]
    : childNodes;

  if (!type) return allChildren.length === 1 ? allChildren[0] : allChildren;

  const Component = components[type] ?? type;
  return React.createElement(
    Component,
    resolvedProps,
    ...(allChildren.length ? allChildren : [])
  );
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class JMapperErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <pre>JMapper Error: {String(this.state.error?.message)}</pre>;
    }
    return this.props.children;
  }
}

export { JMapper };
