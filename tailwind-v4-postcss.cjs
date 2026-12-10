const path = require('path');
const postcss = require('postcss');
const { compile, Features } = require('@tailwindcss/node');
const { Scanner } = require('@tailwindcss/oxide');

/**
 * Plugin PostCSS local que conecta Tailwind v4 (@tailwindcss/node + @tailwindcss/oxide)
 * para el modo `next dev --webpack`.
 */
module.exports = () => ({
  postcssPlugin: 'tailwindcss-v4-local',
  async Once(root, { result }) {
    const file = result.opts.from || path.resolve(process.cwd(), 'src/app/globals.css');
    const css = root.toString();
    if (!/@(import|reference|theme|variant|config|plugin|apply|tailwind)\b/.test(css)) {
      return;
    }

    const base = path.dirname(path.resolve(file));
    const compiler = await compile(css, {
      from: file,
      base,
      shouldRewriteUrls: true,
      onDependency: (dep) => {
        result.messages.push({
          type: 'dependency',
          plugin: 'tailwindcss-v4-local',
          file: path.resolve(dep),
          parent: file,
        });
      },
    });

    if (compiler.features === Features.None) return;

    const cwd = process.cwd();
    const sources = (
      compiler.root === 'none'
        ? []
        : compiler.root === null
          ? [{ base: cwd, pattern: '**/*', negated: false }]
          : [{ ...compiler.root, negated: false }]
    ).concat(compiler.sources);

    const scanner = new Scanner({ sources });
    const candidates = scanner.scan();

    for (const f of scanner.files) {
      result.messages.push({
        type: 'dependency',
        plugin: 'tailwindcss-v4-local',
        file: path.resolve(f),
        parent: file,
      });
    }
    for (const g of scanner.globs) {
      if (g.pattern[0] === '!') continue;
      result.messages.push({
        type: 'dir-dependency',
        plugin: 'tailwindcss-v4-local',
        dir: path.resolve(g.base),
        glob: g.pattern,
        parent: file,
      });
    }

    const outputCss = compiler.build(candidates);
    const parsed = postcss.parse(outputCss, { from: file });
    root.removeAll();
    root.append(parsed.nodes);
  },
});

module.exports.postcss = true;
