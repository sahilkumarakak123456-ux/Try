# Installation

## Prerequisites
- Node.js >= 20.x
- Python >= 3.12.x
- NPM Workspace support enabled

## Getting Started

1. **Install Core Dependencies**
   Run the following from the root directory to build out the NPM workspaces globally:
   \`\`\`bash
   npm install
   \`\`\`

2. **Initialize Prisma Database**
   Initialize the local offline-first SQLite structures:
   \`\`\`bash
   cd packages/database
   npx prisma generate
   npx prisma db push
   \`\`\`

3. **Install Python AI Engines**
   The AI core leverages very specific version matrices. Install them from the `ai/` root natively.
   \`\`\`bash
   cd ai
   pip install -r requirements.txt
   # OR strictly: pip install numpy==1.26.4 scipy==1.12.0 opencv-python-headless==4.9.0.80 rembg==2.0.55
   \`\`\`

## Booting

**1. Launch the AI FastAPI Server**
\`\`\`bash
cd ai
python -m uvicorn main:app --port 8000 --host 0.0.0.0
\`\`\`

**2. Launch Node Microservices**
\`\`\`bash
cd services/core
npx ts-node server.ts
\`\`\`
*(Repeat for `auth` and `license` locally as necessary)*

**3. Launch Desktop Shell**
\`\`\`bash
cd apps/desktop
npm run dev
\`\`\`
