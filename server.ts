import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { handleChatRequest } from "./server/chatService.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "32kb" }));

  app.post("/api/chat", async (req, res) => {
    const result = await handleChatRequest(req.body);
    res.status(result.status).json(result.body);
  });

  app.get("/nutri-lesson-coach.zip", (_req, res) => {
    const zipPath = path.resolve(__dirname, "nutri-lesson-coach.zip");
    res.download(zipPath, "nutri-lesson-coach.zip", (err) => {
      if (err && !res.headersSent) {
        res.status(404).json({ error: "ZIP 파일을 찾을 수 없어요." });
      }
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
