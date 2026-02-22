# JMapper
test 2
**JMapper** is a framework that renders **JML (JSON Markup Language)** by harvesting local React lexical scope via a Babel-powered Vite plugin. UI is declared as data; component logic stays in React with a **zero-JSX return**: `return JMapper(schema)`.

## SDUI Architecture

- **Schema-driven UI (SDUI)**: The component returns a single call `JMapper(schema)`. The schema is JSON that describes the tree of components/nodes.
- **Scope injection**: A Vite plugin (Babel visitor) finds `JMapper(schema)` and injects the function’s lexical scope as the second argument: `JMapper(schema, { user, items, show, set, ... })`.
- **Runtime**: `JMapper(schema, scope)` recursively renders the schema with `React.createElement`, evaluating directives and interpolations against `scope`.

## JML Specification

| Feature | JML Example |
|--------|--------------|
| **Interpolation** | `"text": "Hello {{user.name}}"` |
| **Conditionals** | `"if": "show", "type": "Modal"` |
| **Loops** | `"repeat": "items", "type": "li", "props": {"key": "item.id"}, "text": "{{item.text}}"` |
| **Events** | `"onClick": "set(1)"` or `"onClick": "toggle()"` |

- **`type`**: React component or HTML tag name.
- **`props`**: Props object; values can use `{{...}}` interpolation.
- **`text`**: Text content; supports `{{...}}`.
- **`children`**: Array of child JML nodes.
- **`if`**: Optional; expression string. If falsy, render nothing.
- **`repeat`**: Optional; array name in scope. Renders once per item; `item` and `index` in scope for children.
- **`on*`**: Event handlers as string expressions (e.g. `onClick`, `onChange`), evaluated in scope.

## Project Layout

- `plugins/vite-plugin-jmapper.js` — Vite plugin (Babel visitor) that injects scope into `JMapper(schema)`.
- `src/lib/JMapper.jsx` — Runtime: recursive renderer, directives, interpolation, event evaluation.
- `src/examples/Dashboard.jsx` — Example component with `return JMapper(schema)`.
- `src/examples/dashboard.json` — JML schema for the dashboard.

## Commands

- `npm run dev` — Start Vite dev server.
- `npm run build` — Build for production.
- `npx vitest run` — Run tests.

## Zero-JSX Rule

Components using JMapper must return only `JMapper(schema)`. No JSX in the return path; the Babel plugin supplies the scope automatically.
