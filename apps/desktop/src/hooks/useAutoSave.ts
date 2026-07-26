import { useEffect } from 'react';
import { useCanvasStore } from '../stores/useCanvasStore';
import axios from 'axios';

export const useAutoSave = (pageId: string | null) => {
  const { elements, isDirty, markClean } = useCanvasStore();

  useEffect(() => {
    if (!isDirty || !pageId) return;

    const timer = setTimeout(async () => {
      try {
        await axios.post(`http://localhost:3003/api/core/canvas/pages/${pageId}/elements`, { elements });
        console.log('Auto-saved elements to DB:', elements.length);
        markClean();
      } catch (err) {
        console.error('Failed to auto-save', err);
      }
    }, 2000); // 2 second debounce

    return () => clearTimeout(timer);
  }, [elements, isDirty, pageId, markClean]);
};
