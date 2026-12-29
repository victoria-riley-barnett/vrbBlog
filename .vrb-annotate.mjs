import { transform } from '@astrojs/compiler';

const src = `<div class="hero-about"><p>hello</p></div>`;
const out = transform(src, {
  filename: '/Users/v/projects/blogs/vrbBlog/src/pages/index.astro',
  normalizedFilename: 'src/pages/index.astro',
  annotateSourceFile: true,
});
console.log(out.code);
