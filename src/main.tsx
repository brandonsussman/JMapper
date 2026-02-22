import React from 'react';
import ReactDOM from 'react-dom/client';
import { JMapper, JMapperErrorBoundary } from './lib/JMapper';
import Dashboard from './examples/Dashboard';
import appData from './app.json';
import type { JMLSchema, JMapperComponents } from './lib/types';
import './style.css';

const schema: JMLSchema = appData;
const user = { name: 'JMapper User' };
const scope = { user };

const components: JMapperComponents = {
  StrictMode: React.StrictMode as React.ComponentType<Record<string, unknown>>,
  JMapperErrorBoundary: JMapperErrorBoundary as unknown as React.ComponentType<Record<string, unknown>>,
  Dashboard: Dashboard as unknown as React.ComponentType<Record<string, unknown>>,
};

ReactDOM.createRoot(document.getElementById('app')!).render(
  JMapper(schema, scope, { components }) as React.ReactElement
);
