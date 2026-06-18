import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";

import type { Questionnaire } from "./types";

const QUESTIONNAIRES_DIR = path.join(process.cwd(), "lib", "questionnaires", "data");

export async function getQuestionnaireBySlug(slug: string): Promise<Questionnaire | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;

  try {
    const filePath = path.join(QUESTIONNAIRES_DIR, `${slug}.json`);
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as Questionnaire;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

export async function listQuestionnaireSlugs(): Promise<string[]> {
  try {
    const files = await fs.readdir(QUESTIONNAIRES_DIR);
    return files
      .filter((f) => f.endsWith(".json"))
      .map((f) => f.replace(/\.json$/, ""));
  } catch {
    return [];
  }
}
