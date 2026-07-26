import { create } from 'zustand';

export interface CanvasElement {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  zIndex: number;
  locked: boolean;
  hidden: boolean;
  properties: any;
}

interface EditorState {
  elements: CanvasElement[];
  selectedId: string | null;
  history: CanvasElement[][];
  historyStep: number;
  isDirty: boolean;
  
  // Actions
  setElements: (elements: CanvasElement[]) => void;
  addElement: (el: CanvasElement) => void;
  updateElement: (id: string, attrs: Partial<CanvasElement>) => void;
  deleteElement: (id: string) => void;
  selectElement: (id: string | null) => void;
  
  // History
  undo: () => void;
  redo: () => void;
  
  // Sync
  markClean: () => void;
}

// Ensure strict bounds/floats truncation
const round = (val: number) => Math.round(val * 1000) / 1000;

export const useCanvasStore = create<EditorState>((set) => ({
  elements: [],
  selectedId: null,
  history: [[]],
  historyStep: 0,
  isDirty: false,
  
  setElements: (elements) => set({ 
    elements, 
    history: [elements], 
    historyStep: 0,
    isDirty: false
  }),

  addElement: (el) => set((state) => {
    // Sanitize values
    el.x = round(el.x);
    el.y = round(el.y);
    
    const newElements = [...state.elements, el];
    const newHistory = state.history.slice(0, state.historyStep + 1);
    newHistory.push(newElements);
    return { elements: newElements, history: newHistory, historyStep: newHistory.length - 1, isDirty: true };
  }),

  updateElement: (id, attrs) => set((state) => {
    if (attrs.x !== undefined) attrs.x = round(attrs.x);
    if (attrs.y !== undefined) attrs.y = round(attrs.y);
    if (attrs.width !== undefined) attrs.width = round(attrs.width);
    if (attrs.height !== undefined) attrs.height = round(attrs.height);
    if (attrs.rotation !== undefined) attrs.rotation = round(attrs.rotation);

    const newElements = state.elements.map(el => (el.id === id ? { ...el, ...attrs } : el));
    const newHistory = state.history.slice(0, state.historyStep + 1);
    newHistory.push(newElements);
    return { elements: newElements, history: newHistory, historyStep: newHistory.length - 1, isDirty: true };
  }),

  deleteElement: (id) => set((state) => {
    const newElements = state.elements.filter(el => el.id !== id);
    const newHistory = state.history.slice(0, state.historyStep + 1);
    newHistory.push(newElements);
    return { elements: newElements, history: newHistory, historyStep: newHistory.length - 1, selectedId: state.selectedId === id ? null : state.selectedId, isDirty: true };
  }),

  selectElement: (id) => set({ selectedId: id }),

  undo: () => set((state) => {
    if (state.historyStep === 0) return state;
    const prevStep = state.historyStep - 1;
    return { elements: state.history[prevStep], historyStep: prevStep, selectedId: null, isDirty: true };
  }),

  redo: () => set((state) => {
    if (state.historyStep === state.history.length - 1) return state;
    const nextStep = state.historyStep + 1;
    return { elements: state.history[nextStep], historyStep: nextStep, selectedId: null, isDirty: true };
  }),

  markClean: () => set({ isDirty: false })
}));
