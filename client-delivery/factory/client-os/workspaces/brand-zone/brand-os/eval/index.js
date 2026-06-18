async function evalOutput({ output }) {
  const pass = Boolean(output && output.ok !== false);
  return {
    pass,
    reason: pass ? 'ok' : 'output_not_ok',
  };
}

module.exports = evalOutput;

