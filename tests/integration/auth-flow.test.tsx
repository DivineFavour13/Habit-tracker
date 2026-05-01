import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

const mockPush = vi.fn();
const mockReplace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

import { AuthProvider } from '../../src/context/AuthContext';
import LoginForm from '../../src/components/auth/LoginForm';
import SignupForm from '../../src/components/auth/SignupForm';

function renderWithAuth(ui: React.ReactElement) {
  return render(<AuthProvider>{ui}</AuthProvider>);
}

describe('auth flow', () => {
  beforeEach(() => {
    localStorageMock.clear();
    mockPush.mockClear();
    mockReplace.mockClear();
  });

  it('submits the signup form and creates a session', async () => {
    const user = userEvent.setup();
    renderWithAuth(<SignupForm />);

    await user.type(screen.getByTestId('auth-signup-email'), 'alice@example.com');
    await user.type(screen.getByTestId('auth-signup-password'), 'password123');
    await user.click(screen.getByTestId('auth-signup-submit'));

    await waitFor(() => {
      const session = JSON.parse(localStorageMock.getItem('habit-tracker-session') ?? 'null');
      expect(session).not.toBeNull();
      expect(session.email).toBe('alice@example.com');
    });

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('shows an error for duplicate signup email', async () => {
    const user = userEvent.setup();

    localStorageMock.setItem('habit-tracker-users', JSON.stringify([
      {
        id: 'existing-id',
        email: 'alice@example.com',
        password: 'password123',
        createdAt: new Date().toISOString(),
      },
    ]));

    renderWithAuth(<SignupForm />);

    await user.type(screen.getByTestId('auth-signup-email'), 'alice@example.com');
    await user.type(screen.getByTestId('auth-signup-password'), 'password123');
    await user.click(screen.getByTestId('auth-signup-submit'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('User already exists');
    });
  });

  it('submits the login form and stores the active session', async () => {
    const user = userEvent.setup();

    localStorageMock.setItem('habit-tracker-users', JSON.stringify([
      {
        id: 'user-abc',
        email: 'bob@example.com',
        password: 'secret99',
        createdAt: new Date().toISOString(),
      },
    ]));

    renderWithAuth(<LoginForm />);

    await user.type(screen.getByTestId('auth-login-email'), 'bob@example.com');
    await user.type(screen.getByTestId('auth-login-password'), 'secret99');
    await user.click(screen.getByTestId('auth-login-submit'));

    await waitFor(() => {
      const session = JSON.parse(localStorageMock.getItem('habit-tracker-session') ?? 'null');
      expect(session).not.toBeNull();
      expect(session.userId).toBe('user-abc');
      expect(session.email).toBe('bob@example.com');
    });

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('shows an error for invalid login credentials', async () => {
    const user = userEvent.setup();
    renderWithAuth(<LoginForm />);

    await user.type(screen.getByTestId('auth-login-email'), 'nobody@example.com');
    await user.type(screen.getByTestId('auth-login-password'), 'wrongpass');
    await user.click(screen.getByTestId('auth-login-submit'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password');
    });
  });
});