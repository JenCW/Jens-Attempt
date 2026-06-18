function buildRunPlan({ input = {} }) {
  return {
    module: 'systems',
    actions: [
      {
        type: 'script',
        name: 'systems.validate_input',
        params: { input },
      },
    ],
  };
}

module.exports = buildRunPlan;

