import { test, expect, Page } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';

async function clearStorage(page: Page) {
  await page.goto(BASE_URL);
  await page.evaluate(() => {
    localStorage.removeItem('habit-tracker-users');
    localStorage.removeItem('habit-tracker-session');
    localStorage.removeItem('habit-tracker-habits');
  });
}

async function signupUser(page: Page, email: string, password: string) {
  await page.goto(`${BASE_URL}/signup`);
  await page.getByTestId('auth-signup-email').fill(email);
  await page.getByTestId('auth-signup-password').fill(password);
  await page.getByTestId('auth-signup-submit').click();
  await page.waitForURL(`${BASE_URL}/dashboard`);
}

test.describe('Habit Tracker app', () => {
  test.beforeEach(async ({ page }) => {
    await clearStorage(page);
  });

  test('shows the splash screen and redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto(BASE_URL);
    const splash = page.getByTestId('splash-screen');
    await expect(splash).toBeVisible();
    await page.waitForURL(`${BASE_URL}/login`, { timeout: 5000 });
    expect(page.url()).toContain('/login');
  });

  test('redirects authenticated users from / to /dashboard', async ({ page }) => {
    await signupUser(page, 'splash@example.com', 'pass1234');
    await page.goto(BASE_URL);
    const splash = page.getByTestId('splash-screen');
    await expect(splash).toBeVisible();
    await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 5000 });
    expect(page.url()).toContain('/dashboard');
  });

  test('prevents unauthenticated access to /dashboard', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForURL(`${BASE_URL}/login`, { timeout: 5000 });
    expect(page.url()).toContain('/login');
  });

  test('signs up a new user and lands on the dashboard', async ({ page }) => {
    await page.goto(`${BASE_URL}/signup`);
    await page.getByTestId('auth-signup-email').fill('newuser@example.com');
    await page.getByTestId('auth-signup-password').fill('mypassword');
    await page.getByTestId('auth-signup-submit').click();
    await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 5000 });
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page.getByTestId('empty-state')).toBeVisible();
  });

  test("logs in an existing user and loads only that user's habits", async ({ page }) => {
    await signupUser(page, 'usera@example.com', 'passA');
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('User A Habit');
    await page.getByTestId('habit-save-button').click();
    await expect(page.getByTestId('habit-card-user-a-habit')).toBeVisible();

    await page.getByTestId('auth-logout-button').click();
    await page.waitForURL(`${BASE_URL}/login`);

    await page.goto(`${BASE_URL}/signup`);
    await page.getByTestId('auth-signup-email').fill('userb@example.com');
    await page.getByTestId('auth-signup-password').fill('passB');
    await page.getByTestId('auth-signup-submit').click();
    await page.waitForURL(`${BASE_URL}/dashboard`);

    await expect(page.getByTestId('empty-state')).toBeVisible();
    expect(await page.getByTestId('habit-card-user-a-habit').count()).toBe(0);
  });

  test('creates a habit from the dashboard', async ({ page }) => {
    await signupUser(page, 'creator@example.com', 'pass1234');
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Drink Water');
    await page.getByTestId('habit-description-input').fill('Stay hydrated');
    await page.getByTestId('habit-save-button').click();
    await expect(page.getByTestId('habit-card-drink-water')).toBeVisible();
  });

  test('completes a habit for today and updates the streak', async ({ page }) => {
    await signupUser(page, 'completer@example.com', 'pass1234');
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Exercise');
    await page.getByTestId('habit-save-button').click();
    await expect(page.getByTestId('habit-card-exercise')).toBeVisible();

    await expect(page.getByTestId('habit-streak-exercise')).toContainText('0');
    await page.getByTestId('habit-complete-exercise').click();
    await expect(page.getByTestId('habit-streak-exercise')).toContainText('1');
  });

  test('persists session and habits after page reload', async ({ page }) => {
    await signupUser(page, 'persist@example.com', 'pass1234');
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Morning Run');
    await page.getByTestId('habit-save-button').click();
    await expect(page.getByTestId('habit-card-morning-run')).toBeVisible();

    await page.reload();

    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page.getByTestId('habit-card-morning-run')).toBeVisible();
  });

  test('logs out and redirects to /login', async ({ page }) => {
    await signupUser(page, 'logout@example.com', 'pass1234');
    await expect(page.getByTestId('dashboard-page')).toBeVisible();

    await page.getByTestId('auth-logout-button').click();
    await page.waitForURL(`${BASE_URL}/login`, { timeout: 5000 });
    expect(page.url()).toContain('/login');

    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForURL(`${BASE_URL}/login`, { timeout: 5000 });
  });

  test('loads the cached app shell when offline after the app has been loaded once', async ({ page, context }) => {
    await signupUser(page, 'offline@example.com', 'pass1234');
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await page.waitForTimeout(1500);

    await context.setOffline(true);
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

    const pageContent = await page.content();
    expect(pageContent).not.toContain('ERR_INTERNET_DISCONNECTED');
    expect(pageContent).not.toContain('ERR_NETWORK_CHANGED');

    await expect(page.locator('body')).toBeVisible();
    await context.setOffline(false);
  });
});