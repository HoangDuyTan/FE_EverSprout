const { spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");

const appDir = path.resolve(__dirname, "..");
const isWindows = process.platform === "win32";
const venvDir = path.join(appDir, "ai", ".venv");
const venvPython = path.join(venvDir, isWindows ? "Scripts/python.exe" : "bin/python");
const requirementsFile = path.join(appDir, "ai", "requirements.txt");
const requirementsStamp = path.join(venvDir, ".requirements.sha1");

function log(message) {
    console.log(`[setup] ${message}`);
}

function warn(message) {
    console.warn(`[setup] ⚠ ${message}`);
}

function run(command, args) {
    const result = spawnSync(command, args, { cwd: appDir, stdio: "inherit" });
    return result.status === 0;
}

function runNpmInstall() {
    const result = spawnSync("npm install", { cwd: appDir, stdio: "inherit", shell: true });
    return result.status === 0;
}

function canRun(command, args) {
    const result = spawnSync(command, args, { stdio: "ignore" });
    return result.status === 0;
}

function checkNodeVersion() {
    const [major, minor] = process.versions.node.split(".").map(Number);
    const supported = (major === 20 && minor >= 19) || (major === 22 && minor >= 12) || major > 22;
    if (!supported) {
        console.error(`[setup] Node ${process.versions.node} quá cũ. Cần Node 20.19+ hoặc 22.12+.`);
        process.exit(1);
    }
}

function needsNpmInstall() {
    const pkg = JSON.parse(fs.readFileSync(path.join(appDir, "package.json"), "utf8"));
    const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    const missing = names.some((name) => !fs.existsSync(path.join(appDir, "node_modules", name, "package.json")));
    if (missing) return true;

    const installedLock = path.join(appDir, "node_modules", ".package-lock.json");
    const projectLock = path.join(appDir, "package-lock.json");
    if (!fs.existsSync(installedLock)) return true;
    if (!fs.existsSync(projectLock)) return false;
    return fs.statSync(projectLock).mtimeMs > fs.statSync(installedLock).mtimeMs + 1000;
}

function setupNodeModules() {
    if (!needsNpmInstall()) return;
    log("Thư viện chưa đủ hoặc vừa thay đổi, đang chạy npm install...");
    if (!runNpmInstall()) {
        console.error("[setup] npm install thất bại. Kiểm tra mạng rồi chạy lại npm start.");
        process.exit(1);
    }
}

function setupEnvFile() {
    const envFile = path.join(appDir, ".env");
    const exampleFile = path.join(appDir, ".env.example");
    if (!fs.existsSync(envFile) && fs.existsSync(exampleFile)) {
        fs.copyFileSync(exampleFile, envFile);
        log("Đã tạo .env từ .env.example");
    }

    const env = fs.existsSync(envFile) ? fs.readFileSync(envFile, "utf8") : "";
    if (!/^\s*GROQ_API_KEY\s*=\s*\S+/m.test(env)) {
        warn("Chưa có GROQ_API_KEY trong .env, chatbot AI chỉ trả lời câu chào.");
    }
}

function createVenv() {
    fs.rmSync(venvDir, { recursive: true, force: true });
    if (canRun("uv", ["--version"])) {
        return run("uv", ["venv", "--python", "3.12", venvDir]);
    }

    const candidates = isWindows
        ? [["py", ["-3.12"]], ["py", ["-3"]], ["python", []]]
        : [["python3.12", []], ["python3", []]];
    for (const [command, prefix] of candidates) {
        if (canRun(command, [...prefix, "--version"])) {
            return run(command, [...prefix, "-m", "venv", venvDir]);
        }
    }
    return false;
}

function installRequirements() {
    if (canRun("uv", ["--version"])) {
        return run("uv", ["pip", "install", "--python", venvPython, "-r", requirementsFile]);
    }
    if (!canRun(venvPython, ["-m", "pip", "--version"]) && !run(venvPython, ["-m", "ensurepip", "--upgrade"])) {
        return false;
    }
    return run(venvPython, ["-m", "pip", "install", "-r", requirementsFile]);
}

function setupPython() {
    if (!fs.existsSync(requirementsFile)) return;

    if (!fs.existsSync(venvPython)) {
        log("Chưa có môi trường Python cho AI, đang tạo ai/.venv...");
        if (!createVenv()) {
            warn("Không tìm thấy Python 3.12 hoặc uv. Web và DB vẫn chạy, chatbot AI sẽ tạm tắt.");
            return;
        }
    }

    const hash = crypto.createHash("sha1").update(fs.readFileSync(requirementsFile)).digest("hex");
    const stamp = fs.existsSync(requirementsStamp) ? fs.readFileSync(requirementsStamp, "utf8").trim() : "";
    if (stamp === hash) return;

    log("Đang cài thư viện Python cho AI (lần đầu có thể mất vài phút)...");
    if (installRequirements()) {
        fs.writeFileSync(requirementsStamp, hash);
    } else {
        warn("Cài thư viện Python thất bại. Web và DB vẫn chạy, chatbot AI có thể lỗi.");
    }
}

function isPortBusy(port) {
    return new Promise((resolve) => {
        const server = net.createServer();
        server.once("error", () => resolve(true));
        server.once("listening", () => server.close(() => resolve(false)));
        server.listen(port, "127.0.0.1");
    });
}

async function checkPorts() {
    for (const [port, name] of [[3001, "JSON Server"], [8000, "AI"]]) {
        if (await isPortBusy(port)) {
            warn(`Cổng ${port} (${name}) đang bị chiếm, có thể lần chạy trước chưa tắt hẳn.`);
            warn("Tắt cửa sổ terminal cũ hoặc tắt tiến trình node/python đang giữ cổng rồi chạy lại.");
        }
    }
}

async function main() {
    checkNodeVersion();
    setupNodeModules();
    setupEnvFile();
    setupPython();
    await checkPorts();
    log("Sẵn sàng.");
}

main();
