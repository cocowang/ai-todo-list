
import { test } from '@playwright/test';
import { expect } from '@playwright/test';

test('TaskManagement_2025-12-18', async ({ page, context }) => {
  
    // Navigate to URL
    await page.goto('http://localhost:5176');

    // Click element
    await page.click('//a[contains(text(), '任务管理')]');

    // Click element
    await page.click('button.add-task-btn');

    // Fill input field
    await page.fill('input[placeholder='请输入任务标题']', '测试任务1');

    // Fill input field
    await page.fill('textarea[placeholder='请输入任务描述']', '这是一个测试任务，用于验证添加任务功能是否正常工作。');

    // Click element
    await page.click('.ant-picker');

    // Click element
    await page.click('.ant-picker-cell-today + .ant-picker-cell');

    // Click element
    await page.click('button[type='primary']:contains('添加任务')');

    // Click element
    await page.click('button[type='primary']');
});