import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

describe('Pagination', () => {
  it.each([0, 1])('renders nothing when there are %i pages', (totalPages) => {
    const { container } = render(<Pagination page={1} totalPages={totalPages} onChange={vi.fn()} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('disables Prev on the first page', () => {
    render(<Pagination page={1} totalPages={3} onChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: /prev/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled();
  });

  it('disables Next on the last page', () => {
    render(<Pagination page={3} totalPages={3} onChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /prev/i })).toBeEnabled();
  });

  it('requests the neighbouring pages', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Pagination page={2} totalPages={3} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: /prev/i }));
    await user.click(screen.getByRole('button', { name: /next/i }));

    expect(onChange.mock.calls).toEqual([[1], [3]]);
  });
});
