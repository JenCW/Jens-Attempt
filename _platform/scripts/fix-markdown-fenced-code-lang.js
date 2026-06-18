#!/usr/bin/env node
/**
 * Fix MD040: add language to every fenced code block that has none.
 * Run from repo root: node scripts/fix-markdown-fenced-code-lang.js
 */

const fs = require("fs");
const path = require("path");

const repoRoot = path.resolve(__dirname, "..");

function findMdFiles(dir, list = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.name === "node_modules" || e.name === ".git") continue;
    if (e.isDirectory()) findMdFiles(full, list);
    else if (e.name.endsWith(".md")) list.push(path.relative(repoRoot, full));
  }
  return list;
}

function inferLanguage(firstLine, nextLines) {
  if (!firstLine) return "text";
  const s = firstLine.trim();
  const sample = (firstLine + "\n" + (nextLines || []).slice(0, 3).join("\n")).toLowerCase();

  if (/^\s*[{\[]/.test(s) || /\bjson\b/.test(sample)) return "json";
  if (/^<\s*!?\[?[a-z]|<\s*[a-z][a-z0-9]*\s|<\//.test(s)) return "html";
  if (/^\s*<\?xml/.test(s)) return "xml";
  if (
    /\b(npm|node|curl|git\s|cd\s|\.\/|^\s*#\s*[a-z]|export\s|PATH=)/.test(s) ||
    (/^\s*(sudo\s)?[a-z_-]+(\s|$)/.test(s) && !/^(function|const|let|var|import|export|=>)\b/.test(s))
  )
    return "bash";
  if (
    /\b(function|const|let|var|import\s|export\s|=>|require\s*\(|\.then\s*\(|async\s)/.test(s) ||
    /^\s*\/\*\*/.test(s)
  )
    return "javascript";
  if (/\b(def\s|import\s|from\s|#\s*(Good|Avoid|Note)|tasks\s*=\s*search_)/.test(sample)) return "python";
  if (/^\s*[┌└│╔╚║═║]|^[\s\-*]*\d+\.\s/.test(s) || s.length > 80 && !/[{};]/.test(s)) return "text";
  return "text";
}

function fixFile(filePath) {
  const fullPath = path.join(repoRoot, filePath);
  let content = fs.readFileSync(fullPath, "utf8");
  const lines = content.split("\n");
  let inBlock = false;
  let blockStartLang = null;
  let changed = false;
  const newLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const fenceMatch = trimmed.match(/^(`{3,})\s*(\S.*)?\s*$/);
    const isFence = trimmed === "```" || fenceMatch;

    if (trimmed === "```") {
      if (!inBlock) {
        const contentLines = [];
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].trim() === "```") break;
          contentLines.push(lines[j]);
        }
        const lang = inferLanguage(contentLines[0], contentLines.slice(1, 4));
        newLines.push("```" + lang);
        changed = true;
        inBlock = true;
        blockStartLang = lang;
      } else {
        newLines.push(line);
        inBlock = false;
        blockStartLang = null;
      }
      continue;
    }

    if (fenceMatch) {
      const lang = fenceMatch[2] ? fenceMatch[2].trim().split(/\s/)[0] : null;
      if (lang) {
        inBlock = true;
        blockStartLang = lang;
      }
      newLines.push(line);
      continue;
    }

    newLines.push(line);
    if (inBlock && trimmed === "```") inBlock = false;
  }

  if (changed) {
    fs.writeFileSync(fullPath, newLines.join("\n"), "utf8");
    return true;
  }
  return false;
}

const mdFiles = findMdFiles(repoRoot);

let fixed = 0;
for (const f of mdFiles) {
  if (fixFile(f)) {
    fixed++;
    console.log("Fixed:", f);
  }
}
console.log("Done. Fixed", fixed, "files.");
