import { ExportRepository } from '../repositories/export.repository';

const exportRepo = new ExportRepository();

export class ExportService {
  async initializeExport(userId: string, data: any) {
    return exportRepo.create({
      format: data.format,
      dpi: data.dpi,
      pageRange: data.pageRange,
      outputPath: data.outputPath,
      settings: JSON.stringify(data.settings || {}),
      status: 'PROCESSING',
      user: { connect: { id: userId } },
      ...(data.projectId ? { project: { connect: { id: data.projectId } } } : {})
    });
  }

  async completeExport(id: string, url?: string) {
    return exportRepo.updateStatus(id, 'SUCCESS', url);
  }

  async failExport(id: string) {
    return exportRepo.updateStatus(id, 'FAILED');
  }
}
