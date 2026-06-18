const fs = require('fs-extra');
const path = require('path');
const {
  requireClientId,
  ensureProfile,
  ensureStandardClientFolders,
  getClientDir,
} = require('./_lib/client');
const {
  ensureOnboardingBlock,
  computeStage,
  writeStage,
  setMilestone,
  persist,
} = require('./_lib/onboarding');

module.exports = {
  description:
    'Kick off onboarding from a signed or paid proposal. Idempotent. Creates the client folder/profile if needed, writes a proposal handoff artifact, and marks commercial-lock complete.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case).',
    },
    business_name: {
      type: 'string',
      required: false,
      description: 'Business display name.',
    },
    contact_name: {
      type: 'string',
      required: false,
      description: 'Primary contact name.',
    },
    contact_email: {
      type: 'string',
      required: false,
      description: 'Primary contact email.',
    },
    contact_phone: {
      type: 'string',
      required: false,
      description: 'Primary contact phone.',
    },
    airtable_record_id: {
      type: 'string',
      required: false,
      description: 'Lead or client Airtable record ID, if known.',
    },
    proposal_id: {
      type: 'string',
      required: true,
      description: 'Proposal document ID.',
    },
    proposal_slug: {
      type: 'string',
      required: true,
      description: 'Public proposal slug.',
    },
    proposal_title: {
      type: 'string',
      required: true,
      description: 'Proposal title.',
    },
    proposal_status: {
      type: 'string',
      required: true,
      description: 'Proposal status. Must be signed or paid.',
    },
    total_amount: {
      type: 'number',
      required: false,
      description: 'Total proposal amount in cents.',
    },
    deposit_amount: {
      type: 'number',
      required: false,
      description: 'Deposit amount in cents.',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, validate and return without writing.',
    },
  },

  async execute(params, context) {
    const clientId = requireClientId(params);
    const PROJECT_ROOT = context?.PROJECT_ROOT || process.env.PROJECT_ROOT || process.cwd();
    const dryRun = params.dryRun === true;
    const proposalStatus = String(params.proposal_status || '').trim().toLowerCase();

    if (!['signed', 'paid'].includes(proposalStatus)) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: 'pass proposal_status as signed or paid',
        reason: `proposal_status "${params.proposal_status}" does not trigger onboarding`,
        record_id: `${clientId}:onboarding:proposal-handoff`,
      };
    }

    const now = new Date().toISOString();
    const artifactRel = path.posix.join('clients', clientId, '07_delivery', 'proposal-handoff.json');
    const artifactAbs = path.join(getClientDir(PROJECT_ROOT, clientId), '07_delivery', 'proposal-handoff.json');

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: `would kick off onboarding from ${proposalStatus} proposal`,
        record_id: `${clientId}:onboarding:proposal-handoff`,
        handoff_artifact_path: artifactRel,
      };
    }

    await ensureStandardClientFolders(PROJECT_ROOT, clientId);

    const patch = {
      client_name: clientId,
      ...(params.business_name ? { business_name: params.business_name } : {}),
      ...(params.contact_email ? { contact_email: params.contact_email } : {}),
      ...(params.contact_phone ? { contact_phone: params.contact_phone } : {}),
      primary_contact: {
        name: params.contact_name || null,
        email: params.contact_email || null,
        phone: params.contact_phone || null,
      },
      client_specific_ids: {
        master_airtable_record_id: params.airtable_record_id || null,
      },
      sales_handoff: {
        source: 'proposals-api',
        triggered_at: now,
        proposal_document_id: params.proposal_id,
        proposal_slug: params.proposal_slug,
        proposal_title: params.proposal_title,
        proposal_status: proposalStatus,
      },
    };

    const { profile } = await ensureProfile(PROJECT_ROOT, clientId, patch);
    ensureOnboardingBlock(profile);

    const onboarding = profile.onboarding;
    const beforeStage = onboarding.stage;

    const artifact = {
      client_id: clientId,
      business_name: profile.business_name || params.business_name || null,
      triggered_from: 'proposals-api',
      triggered_at: now,
      proposal: {
        id: params.proposal_id,
        slug: params.proposal_slug,
        title: params.proposal_title,
        status: proposalStatus,
        airtable_record_id: params.airtable_record_id || null,
        total_amount: params.total_amount ?? null,
        deposit_amount: params.deposit_amount ?? null,
      },
      contact: {
        name: params.contact_name || null,
        email: params.contact_email || null,
        phone: params.contact_phone || null,
      },
      onboarding_snapshot: {
        stage: beforeStage,
        milestones: onboarding.milestones,
      },
    };

    await fs.ensureDir(path.dirname(artifactAbs));
    await fs.writeJson(artifactAbs, artifact, { spaces: 2 });

    const commercialLock = onboarding.milestones['commercial-lock'];
    if (commercialLock?.status !== 'complete') {
      setMilestone(onboarding, 'commercial-lock', {
        status: 'complete',
        artifact_path: artifactRel,
        blockers: [],
      });
    } else if (!commercialLock.artifact_path) {
      commercialLock.artifact_path = artifactRel;
      onboarding.updated_at = now;
    }

    profile.sales_handoff = {
      ...(profile.sales_handoff || {}),
      proposal_handoff_artifact: artifactRel,
      onboarding_triggered_at: now,
      last_status: proposalStatus,
    };

    const nextStage = computeStage(onboarding);
    if (nextStage !== beforeStage) {
      writeStage(onboarding, nextStage);
    }

    const profilePath = await persist(PROJECT_ROOT, clientId, profile);

    return {
      ok: true,
      action_taken: 'handoff_triggered',
      client_id: clientId,
      signal: 'onboarding-started',
      severity: 'info',
      required_action: 'continue onboarding milestones',
      reason: `proposal ${proposalStatus} triggered onboarding kickoff`,
      record_id: `${clientId}:onboarding:proposal-handoff`,
      from_stage: beforeStage,
      to_stage: onboarding.stage,
      handoff_artifact_path: artifactRel,
      profile_path: profilePath,
    };
  },
};
