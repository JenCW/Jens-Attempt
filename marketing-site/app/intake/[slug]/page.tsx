import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getQuestionnaireBySlug } from "@/lib/questionnaires/loader";

import { QuestionnaireForm } from "./QuestionnaireForm";
import styles from "./intake.module.css";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const q = await getQuestionnaireBySlug(slug);
  if (!q) return { title: "Not found" };

  const firstName = q.recipient.name.split(" ")[0];
  return {
    title: `branded+flow — for ${firstName}`,
    description: q.intro.lede[0],
    robots: { index: false, follow: false },
  };
}

export default async function IntakePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const q = await getQuestionnaireBySlug(slug);
  if (!q) notFound();

  return (
    <main className={styles.shell}>
      <div className={styles.doc}>
        <header className={styles.cover}>
          <p className={styles.wordmark}>
            branded<span className={styles.plus}>+</span>flow
          </p>

          <p className={styles.coverEyebrow}>{q.intro.eyebrow}</p>
          <h1 className={styles.coverTitle}>
            {q.intro.title}{" "}
            {q.intro.titleHighlight && (
              <span className={styles.titleEm}>{q.intro.titleHighlight}</span>
            )}
          </h1>

          {q.intro.lede.map((line, i) => (
            <p key={i} className={styles.coverLede}>
              {line}
            </p>
          ))}

          <div className={styles.coverMeta}>
            <span>For {q.recipient.name}</span>
            <span>{q.intro.estimatedMinutes} min</span>
          </div>
        </header>

        <QuestionnaireForm questionnaire={q} />
      </div>
    </main>
  );
}
