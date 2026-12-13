const { spawn } = require("node:child_process");
const { existsSync } = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const appDir = path.resolve(__dirname, "..");
const python = path.join(appDir, "ai", ".venv", process.platform === "win32" ? "Scripts/python.exe" : "bin/python");

if (!existsSync(python)) {
    console.warn("[AI] Chưa có môi trường Python tại ai/.venv nên chatbot AI tạm tắt.");
    console.warn("[AI] Chạy lại npm start để tự cài, hoặc cài Python 3.12 / uv trước.");
    process.exit(0);
}

const hfHome = process.env.HF_HOME || path.join(os.homedir(), ".cache", "huggingface");
const hubDir = process.env.HF_HUB_CACHE || path.join(hfHome, "hub");
const modelCached = existsSync(path.join(hubDir, "models--intfloat--multilingual-e5-small", "snapshots"));

const env = {
    ...process.env,
    PYTHONUTF8: "1",
    PYTHONUNBUFFERED: "1",
    HF_HUB_DISABLE_SYMLINKS_WARNING: "1"
};
if (modelCached) {
    env.HF_HUB_OFFLINE = "1";
}

const args = ["-m", "uvicorn", "main:app", "--app-dir", "ai", "--host", "127.0.0.1", "--port", "8000"];
const child = spawn(python, args, { cwd: appDir, stdio: "inherit", env });

child.on("error", (error) => {
    console.error("[AI] Không khởi động được Python:", error.message);
    process.exitCode = 1;
});

child.on("exit", (code, signal) => {
    process.exitCode = signal ? 1 : (code ?? 1);
});

process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));
