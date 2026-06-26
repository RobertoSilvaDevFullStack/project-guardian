import { describe, expect, it } from 'vitest';
import { slugify } from '../src/domain/services/slug.util';

describe('slugify', () => {
  it('converts name to lowercase slug', () => {
    expect(slugify('Portfolio')).toBe('portfolio');
  });

  it('replaces spaces with hyphens', () => {
    expect(slugify('CRM Balloon')).toBe('crm-balloon');
  });

  it('removes accents', () => {
    expect(slugify('Pousada São Paulo')).toBe('pousada-sao-paulo');
  });
});
