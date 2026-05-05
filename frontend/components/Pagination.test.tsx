import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import Pagination from './Pagination';

describe('Pagination', () => {
  it('disables the Prev button on the first page', () => {
    render(
      <Pagination
        currentPage={1}
        totalPages={10}
        hasPrev={false}
        hasNext={true}
        onPrev={vi.fn()}
        onNext={vi.fn()}
        onPageSelect={vi.fn()}
      />,
    );

    expect(screen.getByText('← Prev')).toBeDisabled();
    expect(screen.getByText('Next →')).not.toBeDisabled();
  });

  it('calls onNext when the Next button is clicked', async () => {
    const onNext = vi.fn();

    render(
      <Pagination
        currentPage={3}
        totalPages={10}
        hasPrev={true}
        hasNext={true}
        onPrev={vi.fn()}
        onNext={onNext}
        onPageSelect={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByText('Next →'));
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});
