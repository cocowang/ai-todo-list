
import { test } from '@playwright/test';
import { expect } from '@playwright/test';

test('EditTask_2025-12-18', async ({ page, context }) => {
  
    // Navigate to URL
    await page.goto('http://localhost:5176');

    // Click element
    await page.click('//a[contains(text(), '任务管理')]');

    // Click element
    await page.click('.edit-btn');

    // Take screenshot
    await page.screenshot({ path: 'edit-modal-screenshot.png' });

    // Fill input field
    await page.fill('input[placeholder='请输入任务标题']', '修改后的测试任务');

    // Click element
    await page.click('.ant-modal-visible .ant-btn-primary');
});