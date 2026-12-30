export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  title: string;
  summary: string;
  order: number;
  href?: string;
  links?: ProjectLink[];
  stat?: ProjectLink & { value: string };
}

const gh = (repo: string) => `https://github.com/victoria-riley-barnett/${repo}`;

export const projects: Project[] = [
  {
    title: 'Tailscale for KOReader',
    summary: 'A Tailscale client as a runtime KOReader plugin, enabling Syncthing, SSH, and OPDS across networks.',
    order: 1,
    href: gh('koreader-tailscale'),
  },
  {
    title: 'Recall-first screening classifier',
    summary: 'A random forest model optimization for applied Alzheimer\'s screening, cutting missed diagnoses from 61 to 16 for 0.42 accuracy points, fitting an applied operational cost model.',
    order: 2,
    href: gh('r-alzheimers-rf'),
  },
  {
    title: 'Intermediate ML (CSC 411)',
    summary: 'Course materials and worked samples for an interdisciplinary machine learning course at San Francisco State University.',
    order: 3,
    href: gh('intermediate-ml'),
  },
  {
    title: 'vau',
    summary: 'A Lisp for semantic extensibility built to harness first-class combiners and actors for experiments with auto-differentiation. The evaluator is written in itself and I use Go to bootstrap partial evaluation architecture; [R-1RK conformance](https://ftp.cs.wpi.edu/pub/techreports/pdf/05-07.pdf) is good on bindings, and I pass most of the [Klisp](https://github.com/thesephist/klisp) tests, minus some optional features. I have been re-deriving self-host machinery to see how fast I can get it, and recently added a machine learning library.',
    order: 4,
    href: 'https://github.com/vau-lang/vau',
  },
  {
    title: 'SerialPM',
    summary: 'A project management app with a visual timeline as my SF State capstone. This included a significant SDLC effort that I led a team of engineers through, which I plan to write up soon. It was very cruelly designed by our veteran product lead intructor to require production systems (we picked AWS), very little budget, and an inquisitive CTO.',
    order: 7,
    href: gh('serialpm'),
    links: [{ label: 'demo', href: 'https://victoria-riley-barnett.github.io/serialpm/' }],
  },
  {
    title: 'Auto Child Education',
    summary: 'A Europa Universalis V mod implementing a water-filling design, optimizing net education points and then specializing each child to an education according to their strongest aptitude as it changes with trait modifications.',
    order: 8,
    href: gh('autoChildEducation'),
    stat: {
      value: '25,000+',
      label: 'Steam subscribers',
      href: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3607293096',
    },
  },
  {
    title: 'Diablo II: Reimagined',
    summary: 'Contributed item, rarity, and corruption systems to a popular community mod for Diablo II: Resurrected, provided scripting for players to generate their own items without using legacy Windows software D2 development requred (I had a macbook!)',
    order: 9,
    href: gh('d2r-reimagined-mod'),
    stat: {
      value: '328,000',
      label: 'Nexus downloads',
      href: 'https://www.nexusmods.com/diablo2resurrected/mods/503',
    },
    links: [{ label: 'Website', href: 'https://www.d2r-reimagined.com/' }],
  },
  {
    title: 'Critique of the Gospel History of the Synoptics',
    summary: 'A machine translation of Bruno Bauer’s 1841 work of biblical criticism, a piece of philosophy I wanted to read but couldn\'t find an english source for.',
    order: 10,
    href: gh('Critique-of-the-Gospel-History-of-the-Synoptics'),
  },
  {
    title: 'nu-pi',
    summary: 'I\'ve been working on an actor language, and while i\'m not quite finished with it, I have adapted some of it\'s thesis into my use of the Pi editor/agent. By lowering Nushell parsing directly to the agent\'s tool calls, I was able to draw out a more reliable Bash -> Nushell translation sight-unseen from models. LLMs can adapt well to new information (the weight of bash syntax & semantics compared to Nu\'s in any pretraining corpus is massive), but only if they are well-encapsulated: the less contradiction you can introduce that will cross an instantiation, the better.',
    order: 11,
    href: gh('nu-pi'),
  },
  ];
