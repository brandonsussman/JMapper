/**
 * JML (JSON Markup Language) schema types for JMapper.
 */

import type { ComponentType } from 'react';

export interface JMLProps {
  [key: string]: string | number | boolean | undefined;
}

export interface JMLNode {
  type?: string;
  props?: JMLProps;
  text?: string;
  children?: JMLNode[];
  if?: string;
  repeat?: string;
  [key: string]: unknown;
}

export type JMLSchema = JMLNode | JMLNode[];

export type JMapperScope = Record<string, unknown>;

export type JMapperComponents = Record<string, ComponentType<Record<string, unknown>>>;
