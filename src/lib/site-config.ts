export const siteConfig = {
  name: 'My SvelteKit Starter',
  tagline:
    'Plantilla lista para producción: Svelte 5, SvelteKit 2, TypeScript, Tailwind CSS v4 y componentes UI estilo shadcn-svelte.',
  url: 'https://my-sveltekit-starter.vercel.app',
  ogImage: '/og-image.png',
  social: {
    github: 'https://github.com/moisesvalero/my-sveltekit-starter',
    linkedin: '',
    email: 'mailto:261577890+moisesvalero@users.noreply.github.com'
  },
  author: {
    name: 'Moises Valero',
    url: 'https://moisesvalero.es'
  },
  nav: [
    { label: 'Inicio', href: '/' },
    { label: 'Componentes', href: '/components' },
    { label: 'Dashboard', href: '/dashboard' }
  ],
  footer: {
    copyright: '{{year}} My SvelteKit Starter',
    location: 'ES'
  }
};
