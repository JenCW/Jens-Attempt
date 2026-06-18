function buildRunPlan({ input = {} }) {
  return {
    module: 'brand',
    actions: [
      {
        type: 'script',
        name: 'brand.validate_input',
        params: { input },
      },
    ],
  };
}

module.exports = buildRunPlan;

