import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';

// Stub Next.js components that don't work outside the framework
vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

import PokemonCard from './PokemonCard';

describe('PokemonCard', () => {
  it('renders the pokemon name', () => {
    render(
      <PokemonCard
        id={25}
        name="pikachu"
        isFav={false}
        isToggling={false}
        onToggle={vi.fn()}
      />,
    );

    expect(screen.getByText('pikachu')).toBeInTheDocument();
  });

  it('calls onToggle when the star button is clicked', async () => {
    const onToggle = vi.fn();

    render(
      <PokemonCard
        id={1}
        name="bulbasaur"
        isFav={false}
        isToggling={false}
        onToggle={onToggle}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: /add to favorites/i }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
