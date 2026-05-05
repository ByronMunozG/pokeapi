import { describe, it, expect } from 'vitest';
import { idFromUrl, spriteUrl } from './pokemon';

describe('idFromUrl', () => {
  it('extracts the numeric id from a PokeAPI URL', () => {
    expect(idFromUrl('https://pokeapi.co/api/v2/pokemon/25/')).toBe(25);
  });
});

describe('spriteUrl', () => {
  it('builds the correct sprite URL for a given pokemon id', () => {
    expect(spriteUrl(1)).toBe(
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
    );
  });
});
