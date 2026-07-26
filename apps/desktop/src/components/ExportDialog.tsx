import { useState } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import { useCanvasStore } from '../stores/useCanvasStore';

export const ExportDialog = ({ stageRef }: { stageRef: any }) => {
  const [format, setFormat] = useState('JPEG');
  const [dpi, setDpi] = useState(300);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleExport = async () => {
    const electron = (window as any).electronAPI;
    if (!electron) return alert('Must run in Electron');

    const outputDir = await electron.selectDirectory();
    if (!outputDir) return;

    setExporting(true);
    setProgress(10);
    
    // Create DB export record
    let exportRecordId = null;
    try {
      const res = await axios.post('http://localhost:3003/api/core/export', {
        format, dpi, outputPath: outputDir, pageRange: 'all'
      });
      exportRecordId = res.data.id;
    } catch (e) {
      console.warn('Failed tracking export to backend');
    }

    try {
      // De-select anything prior to generating output
      useCanvasStore.getState().selectElement(null);

      // Wait a tick for UI update (removing transformer)
      await new Promise(r => setTimeout(r, 100));

      const pixelRatio = dpi / 72; // Assuming base canvas is 72dpi
      const dataUrl = stageRef.current.toDataURL({
        pixelRatio,
        mimeType: format === 'PNG' ? 'image/png' : 'image/jpeg',
        quality: 1.0
      });

      setProgress(50);

      if (format === 'PDF') {
        const width = stageRef.current.width();
        const height = stageRef.current.height();
        const pdf = new jsPDF({
          orientation: width > height ? 'landscape' : 'portrait',
          unit: 'px',
          format: [width, height]
        });
        pdf.addImage(dataUrl, 'JPEG', 0, 0, width, height);
        // We'll output pdf to base64, then save
        const pdfBase64 = pdf.output('datauristring');
        await electron.saveExportFile(`${outputDir}/album_page_1.pdf`, pdfBase64);
      } else {
        const ext = format.toLowerCase();
        await electron.saveExportFile(`${outputDir}/album_page_1.${ext}`, dataUrl);
      }

      setProgress(100);

      if (exportRecordId) {
        await axios.patch(`http://localhost:3003/api/core/export/${exportRecordId}`, { status: 'SUCCESS' });
      }

      alert('Export complete');

    } catch (e) {
      console.error(e);
      if (exportRecordId) {
        await axios.patch(`http://localhost:3003/api/core/export/${exportRecordId}`, { status: 'FAILED' });
      }
      alert('Export failed');
    } finally {
      setExporting(false);
      setProgress(0);
    }
  };

  return (
    <div className="p-4 border-b border-gray-700">
      <h3 className="text-sm font-semibold mb-2 text-gray-400 uppercase tracking-wider">Export Album</h3>
      
      <div className="flex gap-2 mb-2">
        <select value={format} onChange={e => setFormat(e.target.value)} className="bg-gray-700 text-white p-1 rounded text-xs flex-1">
          <option value="JPEG">JPEG</option>
          <option value="PNG">PNG</option>
          <option value="TIFF">TIFF (via JPG)</option>
          <option value="PDF">PDF</option>
        </select>
        <select value={dpi} onChange={e => setDpi(parseInt(e.target.value))} className="bg-gray-700 text-white p-1 rounded text-xs flex-1">
          <option value="72">72 DPI</option>
          <option value="150">150 DPI</option>
          <option value="300">300 DPI</option>
          <option value="600">600 DPI</option>
        </select>
      </div>

      <button 
        onClick={handleExport}
        disabled={exporting}
        className="w-full bg-green-600 hover:bg-green-500 text-white text-sm font-bold py-2 px-4 rounded shadow-lg disabled:opacity-50"
      >
        {exporting ? `Exporting... ${progress}%` : 'Export Pages'}
      </button>
    </div>
  );
};
