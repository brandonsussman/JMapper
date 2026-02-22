# TRACKING.md — Babel Visitor Logic & Test Log

## Babel Visitor Logic

| Step | Description | Implementation |
|------|-------------|----------------|
| 1 | **Target** | `CallExpression` where `callee.name === 'JMapper'` and exactly one argument (the schema). |
| 2 | **Harvest** | `path.scope.getAllBindings()` to collect all identifiers bound in the current function scope. |
| 3 | **Filter** | Exclude globals and built-ins (e.g. `React`, `console`, `undefined`, `Array`, `Object`, `JMapper`). |
| 4 | **Injection** | Build an `ObjectExpression` with one property per binding (key: identifier name, value: identifier reference). Append as second argument: `JMapper(schema, { ... })`. |

## Visitor Code Path
- **File**: `plugins/vite-plugin-jmapper.js`
- **Babel**: Uses `@babel/core` + `@babel/traverse`; plugin returns a visitor that runs on `CallExpression`.

## Test Pass Log

| Date | Test Suite | Result |
|------|------------|--------|
| 2026-02-22 | JMapper.test.jsx | 9 passed (nested JML, repeat 0/1/N, onClick, if) |

### Test Cases
1. Nested JML renders to correct React DOM nodes.
2. `repeat` directive handles array lengths (0, 1, N).
3. `onClick` string expressions trigger React state setters (e.g. `set(1)`, `toggle()`).
