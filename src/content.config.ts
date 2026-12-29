import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const contactItemSchema = z.object({
  type: z.enum(['phone', 'whatsapp', 'email', 'location', 'website']),
  label: z.string(),
  value: z.string(),
  href: z.string().optional(),
  action: z.enum(['copy', 'link']).default('link'),
});

const socialItemSchema = z.object({
  platform: z.enum([
    'instagram',
    'linkedin',
    'github',
    'behance',
    'dribbble',
    'x',
    'youtube',
    'tiktok',
    'web',
  ]),
  url: z.string().url(),
  label: z.string().optional(),
});

const cards = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/cards' }),
  schema: z.object({
    firstName: z.string(),
    lastName: z.string(),
    initials: z.string().max(3).optional(),
    avatarUrl: z.string().optional(),
    role: z.string(),
    company: z.string().optional(),
    bio: z.string(),
    tags: z.array(z.string()).default([]),
    theme: z
      .object({
        accent: z.string().default('#ff7a45'),
        accent2: z.string().default('#ffb347'),
        accent3: z.string().default('#e63946'),
      })
      .default({
        accent: '#ff7a45',
        accent2: '#ffb347',
        accent3: '#e63946',
      }),
    contacts: z.array(contactItemSchema).default([]),
    socials: z.array(socialItemSchema).default([]),
    vcard: z
      .object({
        phone: z.string().optional(),
        email: z.string().email().optional(),
        organization: z.string().optional(),
        title: z.string().optional(),
        website: z.string().optional(),
        address: z.string().optional(),
      })
      .optional(),
    brand: z
      .object({
        name: z.string().default('CardPro.cl'),
        year: z.number().default(2026),
      })
      .default({
        name: 'CardPro.cl',
        year: 2026,
      }),
  }),
});

export const collections = { cards };
