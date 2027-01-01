// The link to the source that an installer was built from: an entry of downloads.json names it as `sourceUrl`.
// Only a tag of our public repository is shown, under its name or the one it is to get (D-959).
const TAG = /^https:\/\/github\.com\/signalsandsorcery\/(?:studio|lab)\/tree\/v\d+\.\d+\.\d+(?:-(?:mac|linux|windows))?$/;

export const sourceUrl = (entry) => (typeof entry?.sourceUrl === 'string' && TAG.test(entry.sourceUrl) ? entry.sourceUrl : null);
