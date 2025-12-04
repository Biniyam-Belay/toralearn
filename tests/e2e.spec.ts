import { test, expect } from '@playwright/test';

test('homepage has title and links to login', async ({ page }) => {
    await page.goto('http://localhost:3000/');

    // Expect a title "to contain" a substring.
    await expect(page).toHaveTitle(/Toralearn/);

    // Check for "Start Learning" or "Get Started" link
    const getStarted = page.getByRole('link', { name: 'Start Learning' });
    await expect(getStarted).toBeVisible();
});

test('dashboard redirects to login when not authenticated', async ({ page }) => {
    await page.goto('http://localhost:3000/dashboard');

    // Should redirect to login
    await expect(page).toHaveURL(/.*login/);
});
