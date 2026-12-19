import { test, expect } from '@playwright/test';

test.describe('Calculator E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.addInitScript(() => {
      localStorage.clear();
    });
    await page.goto('/');
  });

  test.describe('Basic Arithmetic', () => {
    test('performs 0.1 + 0.2 = 0.3 (precision test)', async ({ page }) => {
      await page.getByRole('button', { name: '0', exact: true }).click();
      await page.getByRole('button', { name: '.', exact: true }).click();
      await page.getByRole('button', { name: '1', exact: true }).click();
      await page.getByRole('button', { name: '+', exact: true }).click();
      await page.getByRole('button', { name: '0', exact: true }).click();
      await page.getByRole('button', { name: '.', exact: true }).click();
      await page.getByRole('button', { name: '2', exact: true }).click();
      await page.getByRole('button', { name: '=', exact: true }).click();

      await expect(page.locator('.display-value')).toHaveText('0.3');
    });

    test('performs chained operation 2 + 3 * 4 = 20', async ({ page }) => {
      await page.getByRole('button', { name: '2', exact: true }).click();
      await page.getByRole('button', { name: '+', exact: true }).click();
      await page.getByRole('button', { name: '3', exact: true }).click();
      await page.getByRole('button', { name: '×', exact: true }).click();
      await page.getByRole('button', { name: '4', exact: true }).click();
      await page.getByRole('button', { name: '=', exact: true }).click();

      await expect(page.locator('.display-value')).toHaveText('20');
    });

    test('handles division by zero', async ({ page }) => {
      await page.getByRole('button', { name: '1', exact: true }).click();
      await page.getByRole('button', { name: '0', exact: true }).click();
      await page.getByRole('button', { name: '÷', exact: true }).click();
      await page.getByRole('button', { name: '0', exact: true }).click();
      await page.getByRole('button', { name: '=', exact: true }).click();

      await expect(page.locator('.display-error')).toBeVisible();
    });
  });

  test.describe('Keyboard Input', () => {
    test('accepts number input via keyboard', async ({ page }) => {
      // Focus the calculator to capture keyboard events
      await page.locator('.calculator').focus();
      await page.keyboard.type('123');
      await expect(page.locator('.display-value')).toHaveText('123');
    });

    test('performs calculation with keyboard', async ({ page }) => {
      await page.locator('.calculator').focus();
      await page.keyboard.type('5+5');
      await page.keyboard.press('Enter');
      await expect(page.locator('.display-value')).toHaveText('10');
    });

    test('calculates with a pasted negative second operand', async ({ page }) => {
      await page.getByRole('button', { name: '8', exact: true }).click();
      await page.getByRole('button', { name: '+', exact: true }).click();
      await expect(page.locator('.display-expression')).toHaveText('8 +');
      await page.evaluate(() => {
        navigator.clipboard.readText = async () => '-1,234.5';
      });
      await page.keyboard.press('Control+v');
      await expect(page.locator('.display-value')).toHaveText('-1,234.5');
      await page.keyboard.press('Enter');
      await expect(page.locator('.display-value')).toHaveText('-1,226.5');
    });

    test('clears display with Escape key', async ({ page }) => {
      await page.locator('.calculator').focus();
      await page.keyboard.type('999');
      await page.keyboard.press('Escape');
      await expect(page.locator('.display-value')).toHaveText('0');
    });

    test('deletes digit with Backspace', async ({ page }) => {
      await page.locator('.calculator').focus();
      await page.keyboard.type('123');
      await page.keyboard.press('Backspace');
      await expect(page.locator('.display-value')).toHaveText('12');
    });
  });

  test.describe('Scientific Functions', () => {
    test('performs square root', async ({ page }) => {
      await page.getByRole('button', { name: '1', exact: true }).click();
      await page.getByRole('button', { name: '6', exact: true }).click();
      await page.getByTitle('Square Root (√)').click();

      // Backend returns precise decimal - use polling to wait for calculation
      await expect.poll(async () => {
        const text = await page.locator('.display-value').textContent();
        return parseFloat(text || '0');
      }).toBeCloseTo(4, 1);
    });

    test('performs reciprocal 1/x', async ({ page }) => {
      await page.getByRole('button', { name: '4', exact: true }).click();
      await page.getByTitle('Reciprocal (1/x)').click();

      await expect(page.locator('.display-value')).toHaveText('0.25');
    });

    test('performs percent', async ({ page }) => {
      await page.getByRole('button', { name: '5', exact: true }).click();
      await page.getByRole('button', { name: '0', exact: true }).click();
      await page.getByTitle('Percent (%)').click();

      await expect(page.locator('.display-value')).toHaveText('0.5');
    });

    test('toggles sign with negate button', async ({ page }) => {
      await page.getByRole('button', { name: '5', exact: true }).click();
      await page.getByRole('button', { name: '±', exact: true }).click();
      await expect(page.locator('.display-value')).toHaveText('-5');
    });

    test('performs power operation', async ({ page }) => {
      await page.getByRole('button', { name: '2', exact: true }).click();
      await page.getByTitle('Power (^)').click();
      await page.getByRole('button', { name: '3', exact: true }).click();
      await page.getByRole('button', { name: '=', exact: true }).click();

      await expect(page.locator('.display-value')).toHaveText('8');
    });
  });

  test.describe('History', () => {
    test('shows calculation in history', async ({ page }) => {
      await page.locator('.calculator').focus();
      await page.keyboard.type('2+2');
      await page.keyboard.press('Enter');

      await expect(page.locator('.history-entry').first()).toContainText('= 4');
    });

    test('clears history', async ({ page }) => {
      await page.locator('.calculator').focus();
      await page.keyboard.type('1+1');
      await page.keyboard.press('Enter');
      
      // Wait for history to appear
      await expect(page.locator('.history-entry').first()).toBeVisible();

      await page.getByTitle('Clear History').click();
      await expect(page.locator('.history-entry')).not.toBeVisible();
    });
  });

  test.describe('Display Features', () => {
    test('shows expression in secondary display', async ({ page }) => {
      await page.getByRole('button', { name: '1', exact: true }).click();
      await page.getByRole('button', { name: '2', exact: true }).click();
      await page.getByRole('button', { name: '+', exact: true }).click();

      await expect(page.locator('.display-expression')).toContainText('12 +');
    });

    test('formats large numbers with thousands separators', async ({ page }) => {
      await page.locator('.calculator').focus();
      await page.keyboard.type('1234567');
      await expect(page.locator('.display-value')).toHaveText('1,234,567');
    });
  });
});
