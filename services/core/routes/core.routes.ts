import { FastifyInstance } from 'fastify';
import { ProjectController } from '../controllers/project.controller';
import { AlbumController } from '../controllers/album.controller';
import { PhotoController } from '../controllers/photo.controller';
import { CanvasController } from '../controllers/canvas.controller';
import { TemplateController } from '../controllers/template.controller';
import { AssetController } from '../controllers/asset.controller';
import { AiController } from '../controllers/ai.controller';
import { ExportController } from '../controllers/export.controller';

const projectController = new ProjectController();
const albumController = new AlbumController();
const photoController = new PhotoController();
const canvasController = new CanvasController();
const templateController = new TemplateController();
const assetController = new AssetController();
const aiController = new AiController();
const exportController = new ExportController();

export async function coreRoutes(server: FastifyInstance) {
  server.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.send(err);
    }
  });

  server.post('/projects', projectController.create.bind(projectController));
  server.get('/projects', projectController.list.bind(projectController));
  server.get('/projects/:id', projectController.get.bind(projectController));
  server.patch('/projects/:id', projectController.update.bind(projectController));
  server.delete('/projects/:id', projectController.delete.bind(projectController));

  server.post('/albums', albumController.create.bind(albumController));
  server.get('/albums', albumController.list.bind(albumController));
  server.get('/albums/:id', albumController.get.bind(albumController));
  server.patch('/albums/:id', albumController.update.bind(albumController));
  server.delete('/albums/:id', albumController.delete.bind(albumController));

  server.post('/photos/import', photoController.importFiles.bind(photoController));
  server.get('/photos', photoController.list.bind(photoController));
  server.patch('/photos/:id/adjustments', photoController.updateAdjustments.bind(photoController));

  server.get('/canvas/pages', canvasController.getPages.bind(canvasController));
  server.post('/canvas/pages', canvasController.createPage.bind(canvasController));
  server.patch('/canvas/pages/:id', canvasController.updatePage.bind(canvasController));
  server.delete('/canvas/pages/:id', canvasController.deletePage.bind(canvasController));
  server.post('/canvas/pages/:id/elements', canvasController.saveElements.bind(canvasController));

  server.post('/templates/import', templateController.importPsd.bind(templateController));
  server.get('/templates', templateController.list.bind(templateController));
  server.get('/templates/:id', templateController.get.bind(templateController));

  server.post('/assets/import', assetController.importAssets.bind(assetController));
  server.get('/assets', assetController.list.bind(assetController));
  server.delete('/assets/:id', assetController.delete.bind(assetController));

  server.post('/ai/analyze', aiController.triggerAnalysis.bind(aiController));
  server.post('/ai/auto-layout', aiController.autoGenerateLayout.bind(aiController));

  server.post('/export', exportController.initiate.bind(exportController));
  server.patch('/export/:id', exportController.update.bind(exportController));
  server.get('/export/history', exportController.history.bind(exportController));
}
