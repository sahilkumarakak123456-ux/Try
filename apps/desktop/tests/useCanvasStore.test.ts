import { describe, it, expect, beforeEach } from 'vitest';
import { useCanvasStore } from '../src/stores/useCanvasStore';

describe('useCanvasStore History Stack', () => {
  beforeEach(() => {
    useCanvasStore.setState({ elements: [], history: [[]], historyStep: 0, selectedId: null, isDirty: false });
  });

  it('adds elements and steps history', () => {
    const store = useCanvasStore.getState();
    store.addElement({
      id: '1', type: 'rect', x: 10, y: 10, width: 100, height: 100, rotation: 0,
      opacity: 1, zIndex: 0, locked: false, hidden: false, properties: {}
    });

    const state = useCanvasStore.getState();
    expect(state.elements.length).toBe(1);
    expect(state.history.length).toBe(2);
    expect(state.historyStep).toBe(1);
    expect(state.isDirty).toBe(true);
  });

  it('undos and redos correctly', () => {
    const store = useCanvasStore.getState();
    store.addElement({
      id: '1', type: 'rect', x: 10, y: 10, width: 100, height: 100, rotation: 0,
      opacity: 1, zIndex: 0, locked: false, hidden: false, properties: {}
    });

    let state = useCanvasStore.getState();
    expect(state.elements.length).toBe(1);

    state.undo();
    state = useCanvasStore.getState();
    expect(state.elements.length).toBe(0);
    expect(state.historyStep).toBe(0);

    state.redo();
    state = useCanvasStore.getState();
    expect(state.elements.length).toBe(1);
    expect(state.historyStep).toBe(1);
  });
});
