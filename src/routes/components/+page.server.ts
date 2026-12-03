import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  return {
    serverTime: new Date().toISOString(),
    serverFactKey: 'compiler' as const,
    magicNumber: 42
  };
};

/** Demo de formulario en /components — validación en servidor sin loguear PII. */
export const actions = {
  contact: async ({ request }) => {
    const data = await request.formData();
    const name = data.get('name')?.toString().trim();
    const email = data.get('email')?.toString().trim();
    const message = data.get('message')?.toString().trim();

    if (!name || !email || !message) {
      return fail(400, { name, email, message, errorKey: 'allRequired' as const });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail(400, { name, email, message, errorKey: 'invalidEmail' as const });
    }

    return { success: true, name: '', email: '', message: '' };
  }
} satisfies Actions;
