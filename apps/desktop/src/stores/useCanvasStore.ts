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

interface CanvasState {
  elements: CanvasElement[];
  selectedId: string | null;
  history: CanvasElement[][];
  historyStep: number;
  setElements: (elements: CanvasElement[]) => void;
  addElement: (el: CanvasElement) => void;
  updateElement: (id: string, attrs: Partial<CanvasElement>) => void;
  deleteElement: (id: string) => void;
  selectElement: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
}

export const useCanvasStore = create<CanvasState>((set, _get) => ({
  elements: [],
  selectedId: null,
  history: [[]],
  historyStep: 0,
  
  setElements: (elements) => set({ 
    elements, 
    history: [elements], 
    historyStep: 0 
  }),

  addElement: (el) => set((state) => {
    const newElements = [...state.elements, el];
    const newHistory = state.history.slice(0, state.historyStep + 1);
    newHistory.push(newElements);
    return { elements: newElements, history: newHistory, historyStep: newHistory.length - 1 };
  }),

  updateElement: (id, attrs) => set((state) => {
    const newElements = state.elements.map(el => (el.id === id ? { ...el, ...attrs } : el));
    const newHistory = state.history.slice(0, state.historyStep + 1);
    newHistory.push(newElements);
    return { elements: newElements, history: newHistory, historyStep: newHistory.length - 1 };
  }),

  deleteElement: (id) => set((state) => {
    const newElements = state.elements.filter(el => el.id !== id);
    const newHistory = state.history.slice(0, state.historyStep + 1);
    newHistory.push(newElements);
    return { elements: newElements, history: newHistory, historyStep: newHistory.length - 1, selectedId: state.selectedId === id ? null : state.selectedId };
  }),

  selectElement: (id) => set({ selectedId: id }),

  undo: () => set((state) => {
    if (state.historyStep === 0) return state;
    const prevStep = state.historyStep - 1;
    return { elements: state.history[prevStep], historyStep: prevStep, selectedId: null };
  }),

  redo: () => set((state) => {
    if (state.historyStep === state.history.length - 1) return state;
    const nextStep = state.historyStep + 1;
    return { elements: state.history[nextStep], historyStep: nextStep, selectedId: null };
  })
}));
