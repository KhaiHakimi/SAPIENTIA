import { expect, test } from '@playwright/test';
import { violationsOn } from './support/accessibility';
import { ACCOUNTS } from './support/e2e-env';
import { signIn } from './support/staff-actions';

/**
 * Accessibility pass to WCAG 2.2 AA (plan Sprint 5): axe scans the sign-in page and every staff screen, in the dark and the
 * light theme. axe finds what a machine can (contrast, names, labels, roles, structure); keyboard order and wording still
 * need a person, so this is a floor, not the whole pass. Screens that need data first (a task page with an extension
 * request) are scanned inside their own journeys.
 */
const STAFF_SCREENS = [
  '/staff', '/staff/sent', '/staff/held', '/staff/tasks/new', '/staff/timetable', '/staff/relief', '/staff/lessons', '/staff/homework',
  '/staff/meetings',
  '/staff/materials', '/staff/hours',
  '/staff/reports', '/staff/users', '/staff/students', '/staff/guardians', '/staff/school-data',
  '/staff/settings', '/staff/calendar', '/staff/notifications', '/staff/security',
];

for (const theme of ['dark', 'light']) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((mode) => localStorage.setItem('sapientia.theme', mode), theme);
    });

    test('the front page has no detectable WCAG 2.2 AA failures, and leads to the sign-in page', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'Warta Sapientia' })).toBeVisible();
      // The paper spins in; scan once it has landed, so contrast is measured on the page as read.
      await expect(page.locator('main')).toBeInViewport();
      await page.waitForTimeout(1500);
      expect(await violationsOn(page)).toEqual([]);
      await page.getByRole('link', { name: 'Log Masuk' }).first().click();
      await expect(page.locator('#login-identifier')).toBeVisible();
    });

    test('the sign-in page has no detectable WCAG 2.2 AA failures', async ({ page }) => {
      await page.goto('/login');
      await expect(page.locator('#login-identifier')).toBeVisible();
      expect(await violationsOn(page)).toEqual([]);
    });

    test('the staff screens have no detectable WCAG 2.2 AA failures', async ({ page }) => {
      // Seventeen screens in one test, so that the sign-in is done once per theme.
      test.setTimeout(180_000);
      await signIn(page, ACCOUNTS.admin.email);
      for (const path of STAFF_SCREENS) {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        // Lists and forms load after the heading; wait for them so the scan sees the real screen.
        await expect(page.getByRole('status').filter({ hasText: 'Memuatkan' })).toHaveCount(0);
        expect(await violationsOn(page), path).toEqual([]);
        // WCAG 1.4.10 Reflow: nothing may make the page wider than the screen. On a phone a wider page moves sideways under
        // the finger (taps land on the wrong control); a wide table must scroll inside its own box instead.
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${path} is wider than the screen`).toBeLessThanOrEqual(0);
      }
    });
  });
}
