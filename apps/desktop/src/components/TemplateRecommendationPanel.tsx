import { useState } from 'react';
import axios from 'axios';
import { useCanvasStore } from '../stores/useCanvasStore';

export const TemplateRecommendationPanel = () => {
  const [loading, setLoading] = useState(false);
  const { setElements } = useCanvasStore();

  const handleGenerate = async () => {
    setLoading(true);
    try {
      // In production, fetch current album id from router context
      const albumId = 'current-album-id';
      
      const response = await axios.post('http://localhost:3003/api/core/ai/auto-layout', {
        albumId
      });
      
      const { templateId, pages } = response.data;
      if (pages && pages.length > 0) {
        // Load first page elements into canvas for preview
        const firstPageId = pages[0].id;
        const pageElementsReq = await axios.get(`http://localhost:3003/api/core/canvas/pages?albumId=${albumId}`);
        const pageElements = pageElementsReq.data.find((p: any) => p.id === firstPageId)?.elements || [];
        setElements(pageElements);
        alert(`Layout Generated via Template: ${templateId}`);
      }
    } catch (e) {
      console.error(e);
      alert('Failed to generate smart layout. Check photos or templates.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border-b border-gray-700">
      <h3 className="text-sm font-semibold mb-2 text-gray-400 uppercase tracking-wider">AI Designer</h3>
      <button 
        onClick={handleGenerate}
        disabled={loading}
        className="w-full bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold py-2 px-4 rounded shadow-lg transition-transform active:scale-95 disabled:opacity-50"
      >
        {loading ? 'Analyzing...' : 'Generate Smart Layout'}
      </button>
      <p className="text-xs text-gray-500 mt-2">
        Automatically crops, scales, and places your best photos into the optimal layout seamlessly.
      </p>
    </div>
  );
};
