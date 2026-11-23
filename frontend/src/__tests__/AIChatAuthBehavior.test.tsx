/**
 * @vitest-environment jsdom
 */

import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import AIChatPage from '../pages/AIChatPage';

// JSDOM matchMedia mock
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock AuthContext
let mockIsAuthenticated = false;
let mockUser: any = null;

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    isAuthenticated: mockIsAuthenticated,
    user: mockUser,
    token: mockIsAuthenticated ? 'fake-token' : null,
    isLoading: false,
    login: vi.fn(),
    logout: vi.fn(),
  }),
}));

// Mock services & analytics
vi.mock('../services/aiApi', () => ({
  aiChatStream: vi.fn(),
  generateSessionTitle: vi.fn(),
  fetchStudentProfile: vi.fn().mockResolvedValue(null),
  saveStudentProfile: vi.fn(),
  analyzeMarksheetFile: vi.fn(),
}));

vi.mock('../utils/analytics', () => ({
  trackAIChatInitiated: vi.fn(),
  trackEvent: vi.fn(),
}));

vi.mock('../seo', () => ({
  useSEO: vi.fn(),
  getSEOMetadata: vi.fn().mockReturnValue({
    title: 'AI Career Guide',
    description: 'AI career guide description',
    canonicalUrl: 'https://careerpilot.software/ai-chat',
  }),
}));

describe('AIChatPage Authentication & Rendering Behavior', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders AIChatPublicLanding when user is unauthenticated', () => {
    mockIsAuthenticated = false;
    mockUser = null;

    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/ai-chat']}>
          <AIChatPage />
        </MemoryRouter>
      </HelmetProvider>
    );

    // Verify public landing components are displayed
    expect(screen.getByText(/AI Career Guide for Indian Students/i)).toBeInTheDocument();
    expect(screen.getByText(/Start Free Career Chat/i)).toBeInTheDocument();
    expect(screen.getByText(/Create Free Account/i)).toBeInTheDocument();

    // Verify authenticated chat sidebar and new chat button are NOT rendered
    expect(screen.queryByText(/New chat/i)).not.toBeInTheDocument();
  });

  it('renders full interactive chat interface when user is authenticated', () => {
    mockIsAuthenticated = true;
    mockUser = { id: 'u123', email: 'student@example.com', firstName: 'Aarav' };

    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/ai-chat']}>
          <AIChatPage />
        </MemoryRouter>
      </HelmetProvider>
    );

    // Verify authenticated chat UI components are displayed
    expect(screen.getByText(/New chat/i)).toBeInTheDocument();
    expect(screen.getByText(/Chats/i)).toBeInTheDocument();

    // Verify public landing components are NOT rendered
    expect(screen.queryByText(/Start Free Career Chat/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Create Free Account/i)).not.toBeInTheDocument();
  });
});
