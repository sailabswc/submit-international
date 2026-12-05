import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

describe('RegisterPage in desktop demo mode', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('explains registration is unavailable instead of collecting account details', async () => {
    vi.stubEnv('VITE_DEMO_MODE', 'true');
    const { default: RegisterPage } = await import('../pages/RegisterPage.jsx');

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Account registration is unavailable' })).toBeInTheDocument();
    expect(screen.getByText(/would not create a durable user or company record/i)).toBeInTheDocument();
    expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Return to demo sign in' })).toHaveAttribute('href', '/login');
  });
});
