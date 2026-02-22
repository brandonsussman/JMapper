import { useState } from 'react';
import { JMapper } from '../lib/JMapper';
import schemaData from './dashboard.json';
import type { JMLSchema } from '../lib/types';

const schema: JMLSchema = schemaData;

interface DashboardProps {
  user: { name: string };
}

export default function Dashboard({ user }: DashboardProps) {
  const [items, setItems] = useState([{ id: 1, text: 'Task A' }]);
  const [active, setActive] = useState(true);

  const toggle = () => setActive(!active);
  const remove = (id: number) =>
    setItems((prev: { id: number; text: string }[]) => prev.filter((i: { id: number }) => i.id !== id));
  const addItem = () =>
    setItems((prev) => [...prev, { id: Math.max(0, ...prev.map((i) => i.id)) + 1, text: 'New task' }]);

  // Bindings above are harvested by the Babel plugin and injected as JMapper(schema, scope).

  // The Babel Plugin must inject: { items, setItems, active, setActive, toggle, remove, addItem, user }
  return JMapper(schema);
}
