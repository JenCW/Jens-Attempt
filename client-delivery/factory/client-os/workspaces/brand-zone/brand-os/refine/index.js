async function refineOutput({ output, reason }) {
  return {
    ...(output || {}),
    ok: true,
    refined_once: true,
    refine_reason: reason && reason.reason ? reason.reason : 'unknown',
  };
}

module.exports = refineOutput;

