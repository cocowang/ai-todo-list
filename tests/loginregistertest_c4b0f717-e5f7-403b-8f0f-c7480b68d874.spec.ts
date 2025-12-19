
import { test } from '@playwright/test';
import { expect } from '@playwright/test';

test('LoginRegisterTest_2025-12-19', async ({ page, context }) => {
  
    // Navigate to URL
    await page.goto('http://localhost:5175/', { waitUntil: 'networkidle' });

    // Click element
    await page.click('.form-toggle a');

    // Click element
    await page.click('button:has-text('注册')');
});