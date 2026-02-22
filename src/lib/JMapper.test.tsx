import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react';
import { JMapper } from './JMapper';
import Dashboard from '../examples/Dashboard';
import type { JMLNode, JMapperScope } from './types';

describe('JMapper', () => {
  describe('nested JML renders to correct React DOM nodes', () => {
    it('renders a simple nested structure', () => {
      const schema: JMLNode = {
        type: 'div',
        props: { className: 'root' },
        children: [
          { type: 'h1', text: 'Title' },
          { type: 'p', text: 'Hello {{name}}' },
        ],
      };
      const scope: JMapperScope = { name: 'World' };
      const { container } = render(JMapper(schema, scope));
      const div = container.querySelector('.root');
      expect(div).toBeTruthy();
      expect(div?.querySelector('h1')).toBeTruthy();
      expect(div?.querySelector('h1')?.textContent).toBe('Title');
      expect(div?.querySelector('p')).toBeTruthy();
      expect(div?.querySelector('p')?.textContent).toBe('Hello World');
    });

    it('renders interpolation in text', () => {
      const schema: JMLNode = { type: 'span', text: '{{a}} + {{b}}' };
      const scope: JMapperScope = { a: 1, b: 2 };
      const { container } = render(JMapper(schema, scope));
      expect(container.firstChild?.textContent).toBe('1 + 2');
    });
  });

  describe('repeat directive handles array lengths', () => {
    it('renders nothing for empty array', () => {
      const schema: JMLNode = {
        type: 'ul',
        children: [{ repeat: 'items', type: 'li', text: '{{item.x}}' }],
      };
      const scope: JMapperScope = { items: [] };
      const { container } = render(JMapper(schema, scope));
      const ul = container.querySelector('ul');
      expect(ul).toBeTruthy();
      expect(ul?.querySelectorAll('li').length).toBe(0);
    });

    it('renders one li for single-item array', () => {
      const schema: JMLNode = {
        type: 'ul',
        children: [{ repeat: 'items', type: 'li', text: '{{item.label}}' }],
      };
      const scope: JMapperScope = { items: [{ label: 'Only' }] };
      const { container } = render(JMapper(schema, scope));
      const lis = container.querySelectorAll('li');
      expect(lis.length).toBe(1);
      expect(lis[0].textContent).toBe('Only');
    });

    it('renders N lis for N-item array', () => {
      const schema: JMLNode = {
        type: 'ul',
        children: [{ repeat: 'items', type: 'li', text: '{{item}}' }],
      };
      const scope: JMapperScope = { items: ['A', 'B', 'C'] };
      const { container } = render(JMapper(schema, scope));
      const lis = container.querySelectorAll('li');
      expect(lis.length).toBe(3);
      expect(lis[0].textContent).toBe('A');
      expect(lis[1].textContent).toBe('B');
      expect(lis[2].textContent).toBe('C');
    });
  });

  describe('onClick strings trigger scope functions', () => {
    it('calls setter when button is clicked', () => {
      const setter = vi.fn();
      const schema: JMLNode = {
        type: 'button',
        props: { onClick: 'setter(1)' },
        text: 'Click',
      };
      const scope: JMapperScope = { setter };
      const { container } = render(JMapper(schema, scope));
      const btn = container.querySelector('button');
      expect(btn).toBeTruthy();
      fireEvent.click(btn!);
      expect(setter).toHaveBeenCalledWith(1);
    });

    it('calls toggle-like function on click', () => {
      const toggle = vi.fn();
      const schema: JMLNode = {
        type: 'button',
        props: { onClick: 'toggle()' },
        text: 'Toggle',
      };
      const scope: JMapperScope = { toggle };
      const { container } = render(JMapper(schema, scope));
      fireEvent.click(container.querySelector('button')!);
      expect(toggle).toHaveBeenCalledTimes(1);
    });
  });

  describe('if directive', () => {
    it('renders node when condition is truthy', () => {
      const schema: JMLNode = { if: 'show', type: 'span', text: 'Visible' };
      const { container } = render(JMapper(schema, { show: true }));
      expect(container.querySelector('span')).toBeTruthy();
      expect(container.querySelector('span')?.textContent).toBe('Visible');
    });

    it('returns null when condition is falsy', () => {
      const schema: JMLNode = { if: 'show', type: 'span', text: 'Hidden' };
      const { container } = render(JMapper(schema, { show: false }));
      expect(container.firstChild).toBeNull();
    });
  });

  describe('Dashboard (Babel scope injection)', () => {
    it('renders with injected scope: user name, items, toggle', () => {
      const user = { name: 'Test User' };
      const { container } = render(<Dashboard user={user} />);
      const dashboard = container.querySelector('.dashboard');
      expect(dashboard).toBeTruthy();
      const scope = within(dashboard as HTMLElement);
      expect(scope.getByText(/Hello Test User/)).toBeTruthy();
      expect(scope.getByText('Task A')).toBeTruthy();
      expect(scope.getByText('Toggle')).toBeTruthy();
    });

    it('onClick remove and toggle work', () => {
      const user = { name: 'U' };
      const { container } = render(<Dashboard user={user} />);
      const dashboard = container.querySelector('.dashboard');
      const scope = within(dashboard as HTMLElement);
      fireEvent.click(scope.getByText('Remove'));
      expect(scope.queryByText('Task A')).toBeNull();
      fireEvent.click(scope.getByText('Toggle'));
      expect(scope.queryByText('Status: active')).toBeNull();
    });
  });
});
