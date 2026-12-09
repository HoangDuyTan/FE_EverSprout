const { spawn } = require("node:child_process");
const { existsSync } = require("node:fs");
const path = require("node:path");

const appDir = path.resolve(__dirname, "..");
const python = path.join(
  appDir, "ai", ".venv",
  process.platform === "win32" ? "Scripts/python.exe" : "bin/python"
);

if (!existsSync(python)) {
  console.error("[AI] Chưa có môi trường Python tại ai/.venv");
  console.error("[AI] Tạo một lần: py -3.12 -m venv ai/.venv");
  console.error("[AI] Sau đó: ai/.venv/Scripts/python.exe -m pip install -r ai/requirements.txt");
  process.exit(1);
}

const args = ["-m", "uvicorn", "main:app", "--app-dir", "ai", "--host", "127.0.0.1", "--port", "8000"];
const child = spawn(python, args, { cwd: appDir, stdio: "inherit" });
child.on("error", (error) => {
  console.error("[AI] Không khởi động được Python:", error.message);
  process.exitCode = 1;
});
child.on("exit", (code, signal) => {
  if (signal) process.exitCode = 1;
  else process.exitCode = code ?? 1;
});
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));
