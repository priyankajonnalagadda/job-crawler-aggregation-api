import "./worker";
import { app } from "./app";
import { config } from "./config";
import { prisma } from "./db";

const PORT = Number(process.env.PORT) || config.PORT || 4000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`API listening on port ${PORT}`);
});

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
