# Architecture

The system utilizes an enterprise-scale monorepo design managed via NPM workspaces ensuring zero-coupling dependency isolation while granting global type mapping.

### Desktop App (Electron)
The presentation layer is rendered dynamically via `react-konva`. `useCanvasStore.ts` establishes a central source of truth wrapping pure reducers facilitating exact history tracking parameters (Undo/Redo) seamlessly over all transformations avoiding React lifecycle blocking using precise state triggers.

### The Backend Context (Fastify Core)
Electron bypasses its own runtime constraints querying a background instantiated `services/core` Node container orchestrating heavy DB lifting. This decouples hardware intensive disk reads out from the main browser pipeline securely. Zod parsing secures endpoint traffic dynamically verifying types recursively globally mapped onto Prisma JSON constraints avoiding distortion leaks.

### AI Engine (Python FastAPI)
A native uvicorn instance executing purely headless openCV (`4.9.0.80`), rembg (`2.0.55`), and Imagehash runs adjacently on port 8000 handling perceptual duplication culling natively alongside facial metrics mappings feeding right back into Node's AI smart layouts dynamically resolving overlapping PSD templates locally.

### Database (Prisma)
An offline-first `SQLite` database binds relationships universally. 
Assets, Templates, TemplatePages, and Layers map hierarchically down generating secure JSON caching properties preserving unmodified files inherently providing complete non-destructive environments natively.
