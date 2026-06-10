import { readFileSync, existsSync, watchFile } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROMPT_PATH = join(__dirname, "prompt.md");

let cachedPrompt = null;
let lastMtime = 0;

function loadPrompt() {
  if (!existsSync(PROMPT_PATH)) return null;
  try {
    return readFileSync(PROMPT_PATH, "utf-8").trim();
  } catch {
    return null;
  }
}

function getPrompt() {
  try {
    const { mtimeMs } = require("fs").statSync(PROMPT_PATH);
    if (mtimeMs !== lastMtime) {
      cachedPrompt = loadPrompt();
      lastMtime = mtimeMs;
    }
  } catch {
    if (cachedPrompt === null) cachedPrompt = loadPrompt();
  }
  return cachedPrompt;
}

export default async function plugin() {
  // initial load
  cachedPrompt = loadPrompt();

  return {
    "experimental.chat.system.transform": async (_input, output) => {
      const prompt = getPrompt();
      if (!prompt) return;

      // Clear the existing system messages and replace with our prompt first
      output.system.unshift(prompt);
    },
  };
}
