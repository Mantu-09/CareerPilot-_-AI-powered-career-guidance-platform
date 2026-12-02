import { test, expect } from '@playwright/test';

test('login page renders', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();
  await expect(page.getByPlaceholder(/you@example.com/i)).toBeVisible();
});

test('register page renders', async ({ page }) => {
  await page.goto('/register');
  await expect(page.getByRole('heading', { name: /create your account/i })).toBeVisible();
  await expect(page.getByPlaceholder(/you@example.com/i)).toBeVisible();
  await expect(page.getByText('I confirm that I am 16 years of age or older.')).toBeVisible();
});

test('forgot-password page renders', async ({ page }) => {
  await page.goto('/forgot-password');
  await expect(page.getByRole('heading', { name: /reset your password/i })).toBeVisible();
  await expect(page.getByPlaceholder(/you@example.com/i)).toBeVisible();
});

test('reset-password page renders', async ({ page }) => {
  await page.goto('/reset-password?token=e2e-token');
  await expect(page.getByRole('heading', { name: /choose a new password/i })).toBeVisible();
  await expect(page.getByPlaceholder(/create a strong password/i)).toBeVisible();
});
