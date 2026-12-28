export interface LinkEntry {
  slug: string;
  title: string;
  href: string;
  date?: string;
  note?: string;
}

export const links: LinkEntry[] = [
  {
    slug: 'ad-underused',
    title: 'Automatic differentiation: the most criminally underused tool in the potential machine learning toolbox',
    href: 'https://justindomke.wordpress.com/2009/02/17/automatic-differentiation-the-most-criminally-underused-tool-in-the-potential-machine-learning-toolbox/',
    date: '2026-12-28',
    note: 'Justin Domke, 2009',
  },
  {
    slug: 'ad-survey',
    title: 'Automatic differentiation in machine learning: a survey',
    href: 'https://arxiv.org/abs/1502.05767',
    date: '2026-12-28',
    note: 'Baydin et al.',
  },
  {
    slug: 'manim-building-blocks',
    title: 'Manim’s building blocks',
    href: 'https://docs.manim.community/en/stable/tutorials/building_blocks.html',
    date: '2026-12-28',
    note: 'programmatic math animation',
  },
  {
    slug: 'matroid',
    title: 'Matroid',
    href: 'https://en.wikipedia.org/wiki/Matroid',
    date: '2026-12-28',
  },
  {
    slug: 'oid-matroids',
    title: 'Oid: a software system for matroids',
    href: 'https://userhome.brooklyn.cuny.edu/skingan/matroids/software.html',
    date: '2026-12-28',
    note: 'Sandra Kingan',
  },
  {
    slug: 'piccolo-stackless-lua',
    title: 'Piccolo: a stackless Lua interpreter',
    href: 'https://kyju.org/blog/piccolo-a-stackless-lua-interpreter/',
    date: '2026-12-28',
    note: 'Rust, cancellation, fuel',
  },
  {
    slug: 'fexpr-monads',
    title: 'Structural insight: monads',
    href: 'https://fexpr.blogspot.com/search?q=monads',
    date: '2026-12-28',
    note: 'monads as an abstraction leak',
  },
  {
    slug: 'axis-of-eval',
    title: 'The Axis of Eval',
    href: 'https://axisofeval.blogspot.com/',
    date: '2026-12-28',
    note: 'fexprs, delimited control, vapor-Lisps',
  },
  {
    slug: 'ste100',
    title: 'ASD-STE100 Simplified Technical English',
    href: 'https://zenodo.org/records/23666006',
    date: '2026-12-28',
    note: 'writing rules plus a controlled dictionary, Issue 9',
  },
  {
    slug: 'canonical-model-set-theory',
    title: 'A canonical model of set theory',
    href: 'https://math.berkeley.edu/~goldberg/Papers/CanonicalModel.pdf',
    date: '2026-12-28',
    note: 'Berkeley Inner Model Theory Group',
  },
  {
    slug: 'nu-bin-reader',
    title: 'nu_plugin_bin_reader',
    href: 'https://github.com/WindSoilder/nu_plugin_bin_reader',
    date: '2026-12-28',
    note: 'hex view for Nushell',
  },
  {
    slug: 'gemini-faq',
    title: 'Gemini protocol FAQ',
    href: 'https://geminiprotocol.net/docs/faq.gmi',
    date: '2026-12-28',
  },
  {
    slug: 'dcreager',
    title: 'dcreager.net',
    href: 'https://dcreager.net/',
    date: '2026-12-28',
    note: 'Douglas Creager',
  },
  {
    slug: 'against-multiplicity',
    title: 'Against multiplicity',
    date: '2026-06-08',
    href: 'https://fragilekeys.com/2017/10/25/against-multiplicity-2/',
  },
  {
    slug: 'gnn-intro',
    title: 'A gentle introduction to graph neural networks',
    date: '2025-02-20',
    href: 'https://distill.pub/2021/gnn-intro/',
  },
  {
    slug: 'surfing',
    title: 'Web surfing',
    href: 'https://web.cs.wpi.edu/~jshutt/surfing.html',
    date: '2026-11-20',
    note: 'Shutt',
  },
];

export function linkDate(link: LinkEntry) {
  return link.date ? new Date(link.date) : undefined;
}
