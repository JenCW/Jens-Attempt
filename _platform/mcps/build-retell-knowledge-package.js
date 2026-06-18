/**
 * Build Retell Knowledge Package
 *
 * Synthesizes source material (documents, transcript text, notes) into a
 * Retell-ready package:
 * 1) System prompt (.txt)
 * 2) Knowledge base (.md)
 * 3) FAQ bank (.json)
 *
 * Ops / audit: docs/ai-receptionist-production-audit.md (knowledge refresh + paths).
 */

const fs = require('fs').promises;
const path = require('path');

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_MODEL = 'claude-haiku-4-5-20251001';

function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text, maxChars) {
  const raw = String(text || '');
  if (raw.length <= maxChars) return raw;
  return `${raw.slice(0, maxChars)}\n\n[Truncated for processing length]`;
}

async function readFileSafe(absPath) {
  try {
    const data = await fs.readFile(absPath, 'utf8');
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

async function loadDefaultSources(projectRoot) {
  // Canonical live sources (2026-04-24). The old _archive/company/* paths were removed from the repo.
  const candidates = [
    {
      label: 'branded+Flow vision and offer',
      relPath: 'docs/bf-vision-final.md',
    },
    {
      label: 'Canonical pricing (tiers, add-ons, payment terms, FAQ)',
      relPath: 'marketing-site/lib/pricing.ts',
    },
    {
      label: 'Builder pain points research',
      relPath: 'business-os/sales/research/outputs/builder-pains.md',
    },
  ];

  const loaded = [];
  for (const item of candidates) {
    const absPath = path.join(projectRoot, item.relPath);
    const result = await readFileSafe(absPath);
    if (!result.ok) continue;
    loaded.push({
      label: item.label,
      source_type: 'file',
      source_ref: item.relPath,
      content: item.relPath.endsWith('.html') ? stripHtml(result.data) : result.data,
    });
  }
  return loaded;
}

async function loadExplicitSources({ source_files = [], source_texts = [] }, projectRoot) {
  const loaded = [];

  for (const file of source_files) {
    const relOrAbs = typeof file === 'string' ? file : file.path;
    if (!relOrAbs) continue;
    const absPath = path.isAbsolute(relOrAbs) ? relOrAbs : path.join(projectRoot, relOrAbs);
    const result = await readFileSafe(absPath);
    if (!result.ok) {
      loaded.push({
        label: `Unreadable source: ${relOrAbs}`,
        source_type: 'file',
        source_ref: relOrAbs,
        content: '',
        warning: result.error,
      });
      continue;
    }
    const label = typeof file === 'object' && file.label ? file.label : relOrAbs;
    const content = relOrAbs.endsWith('.html') ? stripHtml(result.data) : result.data;
    loaded.push({ label, source_type: 'file', source_ref: relOrAbs, content });
  }

  for (const textEntry of source_texts) {
    if (!textEntry) continue;
    if (typeof textEntry === 'string') {
      loaded.push({
        label: 'Inline source text',
        source_type: 'inline_text',
        source_ref: 'inline_text',
        content: textEntry,
      });
      continue;
    }
    loaded.push({
      label: textEntry.label || 'Inline source text',
      source_type: textEntry.source_type || 'inline_text',
      source_ref: textEntry.source_ref || 'inline_text',
      content: String(textEntry.content || ''),
    });
  }

  return loaded;
}

function buildSynthesisPrompt({
  companyName,
  agentName,
  transferContact,
  transcriptText,
  tools,
  strictMode,
  sourceBundleText,
}) {
  return `You are building a voice-agent knowledge package for Retell.

Return ONLY valid JSON matching this exact shape:
{
  "system_prompt": "string",
  "knowledge_base_markdown": "string",
  "faq": [{"question":"string","answer":"string"}],
  "tool_policies": [{"tool":"string","policy":"string"}],
  "qualification": {
    "fit_signals": ["string"],
    "non_fit_signals": ["string"]
  },
  "guardrails": ["string"]
}

Requirements:
- Company: ${companyName}
- Agent name: ${agentName}
- Transfer contact: ${transferContact}
- Include concrete pricing/timeline only if explicitly found in sources.
- Never invent guarantees or outcomes.
- Keep answers direct and phone-appropriate.
- FAQ should have 12 to 20 entries.
- tool_policies should cover exactly these tools: ${tools.join(', ')}.
- system_prompt must be concise, deterministic, and production-safe.
- If strict_mode is true, do not include any uncertain fact.

strict_mode: ${strictMode ? 'true' : 'false'}

TRANSCRIPT / VIDEO NOTES:
${truncate(transcriptText || 'No transcript provided.', 24000)}

SOURCES:
${truncate(sourceBundleText, 100000)}`;
}

function parseJsonResponse(text) {
  const raw = String(text || '').trim();
  const match = raw.match(/\{[\s\S]*\}$/);
  if (!match) throw new Error('Model response did not contain JSON object');
  return JSON.parse(match[0]);
}

async function synthesizeWithAnthropic(prompt, apiKey) {
  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API error (${response.status}): ${errorText.slice(0, 300)}`);
  }

  const body = await response.json();
  return body?.content?.[0]?.text || '';
}

function buildFallbackOutput({
  companyName,
  agentName,
  transferContact,
  tools,
  sources,
  transcriptText,
}) {
  const sourceList = sources
    .map(s => `- ${s.label}${s.source_ref ? ` (${s.source_ref})` : ''}`)
    .join('\n');

  const kb = `# ${companyName} Voice Agent Knowledge Base

## Agent Identity
- Name: ${agentName}
- Company: ${companyName}
- Escalation contact: ${transferContact}

## Source Coverage
${sourceList || '- No sources loaded'}

## Transcript Notes
${truncate(transcriptText || 'No transcript text supplied.', 4000)}

## Guardrails
- Do not invent pricing or guarantees.
- If uncertain, transfer to ${transferContact}.
- Keep responses concise and factual.
`;

  const faq = [
    {
      question: `What does ${companyName} do?`,
      answer: `${companyName} provides branding, website, and automation infrastructure. Share exact scope from the loaded sources and transfer if details are missing.`,
    },
    {
      question: 'Can you guarantee lead volume or revenue?',
      answer: 'No. Do not guarantee outcomes. Explain process and capabilities only.',
    },
  ];

  const systemPrompt = `You are ${agentName}, AI receptionist for ${companyName}. Answer using loaded knowledge only. If uncertain or caller requests a human, transfer to ${transferContact}. Never promise outcomes, guarantees, or unlisted pricing.`;

  const toolPolicies = tools.map(t => ({
    tool: t,
    policy: t === 'transfer_call'
      ? `Use ${t} when caller is frustrated, requests a person, or question is outside known scope.`
      : `Use ${t} only when context clearly requires it.`,
  }));

  return {
    system_prompt: systemPrompt,
    knowledge_base_markdown: kb,
    faq,
    tool_policies: toolPolicies,
    qualification: {
      fit_signals: ['Right industry and geography', 'Established business', 'Needs infrastructure, not quick fix'],
      non_fit_signals: ['Outside service scope', 'Wants only ads/funnel service', 'Requests guaranteed outcomes'],
    },
    guardrails: [
      'Do not speculate.',
      'Do not promise outcomes.',
      `Transfer to ${transferContact} when uncertain.`,
    ],
  };
}

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

module.exports = {
  description: 'Synthesize source docs/transcript into a Retell-ready knowledge package (system prompt, markdown KB, FAQ JSON).',

  params: {
    company_name: {
      type: 'string',
      required: false,
      description: 'Company name. Defaults to "Branded+Flow".',
    },
    agent_name: {
      type: 'string',
      required: false,
      description: 'Voice agent name. Defaults to "Marissa".',
    },
    transfer_contact: {
      type: 'string',
      required: false,
      description: 'Escalation contact name/title. Defaults to "Jen, founder".',
    },
    transcript_text: {
      type: 'string',
      required: false,
      description: 'Transcript text from uploaded video/audio.',
    },
    source_files: {
      type: 'array',
      required: false,
      description: 'Source file paths to ingest. Supports strings or objects: { path, label }.',
    },
    source_texts: {
      type: 'array',
      required: false,
      description: 'Inline source objects or strings. Object shape: { label, source_ref, content }.',
    },
    tools: {
      type: 'array',
      required: false,
      description: 'Tool names available to the voice agent.',
    },
    output_dir: {
      type: 'string',
      required: false,
      description:
        'Output directory relative to PROJECT_ROOT. Defaults to _archive/company/docs/outputs.',
    },
    output_basename: {
      type: 'string',
      required: false,
      description: 'Base filename prefix. Defaults to AI_RECEPTIONIST_RETELLAI_PACKAGE.',
    },
    strict_mode: {
      type: 'boolean',
      required: false,
      description: 'If true, drops uncertain claims and stays conservative.',
    },
    use_defaults_when_empty: {
      type: 'boolean',
      required: false,
      description: 'If true, auto-loads known Branded+Flow source docs when no sources are passed.',
    },
    include_outputs_in_response: {
      type: 'boolean',
      required: false,
      description:
        'If true, includes system_prompt, knowledge_base_markdown, and faq in the JSON response for pasting into Retell (no filesystem download needed).',
    },
  },

  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const projectRoot = context?.PROJECT_ROOT || context?.projectRoot || process.env.PROJECT_ROOT || process.cwd();
    const apiKey = creds.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY;

    const companyName = params.company_name || 'Branded+Flow';
    const agentName = params.agent_name || 'Marissa';
    const transferContact = params.transfer_contact || 'Jen, founder';
    const transcriptText = params.transcript_text || '';
    const strictMode = params.strict_mode !== false;
    const tools = Array.isArray(params.tools) && params.tools.length > 0
      ? params.tools
      : ['end_call', 'check_availability_cal', 'book_appointment_cal', 'transfer_call'];

    const explicitSources = await loadExplicitSources(
      {
        source_files: params.source_files || [],
        source_texts: params.source_texts || [],
      },
      projectRoot
    );

    const useDefaults = params.use_defaults_when_empty !== false;
    let defaultSources = [];
    if (useDefaults && explicitSources.filter(s => s.content).length === 0) {
      defaultSources = await loadDefaultSources(projectRoot);
    }

    const allSources = [...explicitSources, ...defaultSources].filter(s => s && s.content);
    const sourceBundleText = allSources
      .map((s, i) => `### Source ${i + 1}: ${s.label}\nRef: ${s.source_ref || 'n/a'}\n\n${s.content}`)
      .join('\n\n');

    let synthesized;
    let modelUsed = null;
    let fallback = false;
    let warning = null;

    if (apiKey && sourceBundleText.trim()) {
      try {
        const prompt = buildSynthesisPrompt({
          companyName,
          agentName,
          transferContact,
          transcriptText,
          tools,
          strictMode,
          sourceBundleText,
        });
        const modelText = await synthesizeWithAnthropic(prompt, apiKey);
        synthesized = parseJsonResponse(modelText);
        modelUsed = ANTHROPIC_MODEL;
      } catch (error) {
        fallback = true;
        warning = `AI synthesis failed, used fallback: ${error.message}`;
      }
    } else {
      fallback = true;
      if (!apiKey) warning = 'ANTHROPIC_API_KEY missing, used fallback generation.';
      if (!sourceBundleText.trim()) warning = 'No source content loaded, used fallback generation.';
    }

    if (!synthesized) {
      synthesized = buildFallbackOutput({
        companyName,
        agentName,
        transferContact,
        tools,
        sources: allSources,
        transcriptText,
      });
    }

    const outputDirRel = params.output_dir || '_archive/company/docs/outputs';
    const outputDirAbs = path.join(projectRoot, outputDirRel);
    await ensureDir(outputDirAbs);

    const baseDefault = 'AI_RECEPTIONIST_RETELLAI_PACKAGE';
    const base = slugify(params.output_basename || baseDefault) || slugify(baseDefault);
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');

    const systemPromptPath = path.join(outputDirAbs, `${base}_SYSTEM_PROMPT.txt`);
    const knowledgePath = path.join(outputDirAbs, `${base}_KNOWLEDGE_BASE.md`);
    const faqPath = path.join(outputDirAbs, `${base}_FAQ.json`);
    const manifestPath = path.join(outputDirAbs, `${base}_MANIFEST_${stamp}.json`);

    await fs.writeFile(systemPromptPath, String(synthesized.system_prompt || '').trim(), 'utf8');
    await fs.writeFile(knowledgePath, String(synthesized.knowledge_base_markdown || '').trim(), 'utf8');
    await fs.writeFile(faqPath, JSON.stringify(synthesized.faq || [], null, 2), 'utf8');

    const manifest = {
      ok: true,
      generated_at: new Date().toISOString(),
      company_name: companyName,
      agent_name: agentName,
      transfer_contact: transferContact,
      strict_mode: strictMode,
      model_used: modelUsed,
      fallback_used: fallback,
      warning,
      source_count: allSources.length,
      sources: allSources.map(s => ({
        label: s.label,
        source_type: s.source_type,
        source_ref: s.source_ref,
      })),
      outputs: {
        system_prompt: path.relative(projectRoot, systemPromptPath),
        knowledge_base: path.relative(projectRoot, knowledgePath),
        faq_json: path.relative(projectRoot, faqPath),
      },
      tool_policies: synthesized.tool_policies || [],
      qualification: synthesized.qualification || {},
      guardrails: synthesized.guardrails || [],
    };

    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

    const baseReturn = {
      ok: true,
      model_used: modelUsed,
      fallback_used: fallback,
      warning,
      output_dir: outputDirRel,
      output_files: manifest.outputs,
      manifest: path.relative(projectRoot, manifestPath),
      source_count: allSources.length,
    };

    if (params.include_outputs_in_response) {
      baseReturn.retell_paste = {
        system_prompt: String(synthesized.system_prompt || '').trim(),
        knowledge_base_markdown: String(synthesized.knowledge_base_markdown || '').trim(),
        faq: synthesized.faq || [],
      };
    }

    return baseReturn;
  },
};
