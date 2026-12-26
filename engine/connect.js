// The connector: the only bridge between the content and the UI.
// Portfolio.load() -> Promise<{ profile, projects, certificates }>
// The shape is described in docs/UI-GUIDE.md and guaranteed by engine/schema.mjs.
window.Portfolio = {
  version: 1,
  async load() {
    const response = await fetch('data/site.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Content could not be loaded (${response.status})`);
    return response.json();
  },
};
