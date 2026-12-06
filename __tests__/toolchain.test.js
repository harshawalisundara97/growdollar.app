// Guards against CI running a Node.js version older than the installed
// dependencies support. @supabase/realtime-js needs Node 22's built-in
// WebSocket; under Node 20 creating the Supabase client throws, which made the
// supabaseConfig suite fail to load in CI.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const minMajor = (range) => {
  const m = /^>=\s*(\d+)/.exec(String(range).trim());
  if (!m) throw new Error(`Unsupported engines range: ${range}`);
  return Number(m[1]);
};

const lock = JSON.parse(read('package-lock.json'));
const required = Object.entries(lock.packages)
  .filter(([name, pkg]) => name.startsWith('node_modules/@supabase/') && pkg.engines && pkg.engines.node)
  .map(([name, pkg]) => ({ name, major: minMajor(pkg.engines.node) }));
const neededMajor = Math.max(0, ...required.map((r) => r.major));

describe('Node.js toolchain', () => {
  it('finds the Supabase engine requirements in the lockfile', () => {
    expect(required.length).toBeGreaterThan(0);
  });

  it('CI uses a Node.js version the Supabase packages support', () => {
    const match = /node-version:\s*['"]?(\d+)/.exec(read('.github/workflows/ci.yml'));
    expect(match).not.toBeNull();
    expect(Number(match[1])).toBeGreaterThanOrEqual(neededMajor);
  });

  it('package.json declares the same minimum Node.js version', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(minMajor(pkg.engines.node)).toBeGreaterThanOrEqual(neededMajor);
  });
});
