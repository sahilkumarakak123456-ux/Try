import { useState, useEffect } from 'react';
import axios from 'axios';

export const TemplateBrowser = () => {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTemplates = async () => {
    try {
      const res = await axios.get('http://localhost:3003/api/core/templates');
      setTemplates(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleAutoDesign = async (templateId: string) => {
    // Note: In real app, `albumId` would be fetched from context/props
    const albumId = 'current-album-id';
    setLoading(true);
    try {
      await axios.post('http://localhost:3003/api/core/ai/auto-layout', { albumId, templateId });
      alert('Auto layout complete! Refresh canvas to view.');
    } catch (err) {
      console.error(err);
      alert('Failed auto-layout');
    } finally {
      setLoading(false);
    }
  };

  const handleImportPsd = async () => {
    const electron = (window as any).electronAPI;
    if (!electron) return alert('Must run in Electron');
    
    const filePaths = await electron.selectPsd();
    if (!filePaths || filePaths.length === 0) return;

    setLoading(true);
    try {
      await axios.post('http://localhost:3003/api/core/templates/import', { filePaths });
      await fetchTemplates();
    } catch (err) {
      console.error('Failed to import PSD', err);
      alert('Failed to import PSD template');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 p-4 border-l border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Templates</h3>
        <button 
          onClick={handleImportPsd}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-2 py-1 rounded disabled:opacity-50"
        >
          {loading ? 'Importing...' : 'Import PSD'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {templates.length === 0 && !loading && (
          <div className="text-gray-500 text-sm text-center mt-10">No templates imported.</div>
        )}
        <div className="grid grid-cols-2 gap-2">
          {templates.map(tpl => (
            <div key={tpl.id} className="bg-gray-700 rounded p-1 cursor-pointer hover:bg-gray-600 group relative">
              <img 
                src={`http://localhost:3003${tpl.previewUrl}`} 
                alt={tpl.name}
                className="w-full h-auto object-contain rounded"
                onClick={() => handleAutoDesign(tpl.id)}
                title="Click to auto-generate layout"
              />
              <div className="text-xs mt-1 truncate px-1" title={tpl.name}>{tpl.name}</div>
              <div className="absolute top-0 right-0 hidden group-hover:flex p-1 bg-black bg-opacity-50">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleAutoDesign(tpl.id); }}
                  className="text-white text-[10px] bg-purple-600 px-1 rounded"
                >
                  Auto Design
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
