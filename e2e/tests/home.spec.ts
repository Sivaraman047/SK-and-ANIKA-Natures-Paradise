import { test, expect } from '@playwright/test';

test('homepage responds', async ({ page }) => {
  await page.goto('/');
  // ensure we get some content
  const body = await page.locator('body').innerText();
  expect(body.length).toBeGreaterThan(10);
});
