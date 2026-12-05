import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SouthAfricaModuleGuard from './SouthAfricaModuleGuard';
import { useAuthStore } from '../stores/authStore';

afterEach(() => {
  cleanup();
  useAuthStore.setState({ user: { preferredCountryCode: 'ZA', preferredLocale: 'en-ZA' } });
});

describe('South Africa module jurisdiction guard', () => {
  it('allows the existing South African compliance module for ZA', () => {
    useAuthStore.setState({ user: { preferredCountryCode: 'ZA', preferredLocale: 'en-ZA' } });
    render(<MemoryRouter><SouthAfricaModuleGuard><div>Existing South African tax workspace</div></SouthAfricaModuleGuard></MemoryRouter>);
    expect(screen.getByText('Existing South African tax workspace')).toBeTruthy();
  });

  it('blocks South African workflows for a non-ZA active jurisdiction', () => {
    useAuthStore.setState({ user: { preferredCountryCode: 'BW', preferredLocale: 'tn-ZA' } });
    render(<MemoryRouter><SouthAfricaModuleGuard moduleName="South African filing workflows"><div>SA-only calculator</div></SouthAfricaModuleGuard></MemoryRouter>);
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText(/currently South Africa-specific/i)).toBeTruthy();
    expect(screen.getByText(/active compliance jurisdiction is/i).textContent).toContain('BW');
    expect(screen.queryByText('SA-only calculator')).toBeNull();
    expect(screen.getByRole('link', { name: /Open Africa jurisdiction profile/i })).toBeTruthy();
  });
});
