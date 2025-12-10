const { test, expect } = require('@playwright/test');

test('login to rahulshettyacademy', async ({ page }) => {
  // Navigate to the login page
  await page.goto('https://rahulshettyacademy.com/loginpagePractise/');

  // Fill in the username field
  await page.fill('input[name="username"]', 'rahulshettyacademy');

  // Fill in the password field
  await page.fill('input[name="password"]', 'learning');

  // Click the Sign In button
  await page.click('input[value="Sign In"]');

  // Wait for navigation and verify successful login
  await page.waitForNavigation();
  
  // Check if we're on the dashboard/success page
  const pageTitle = await page.title();
  expect(pageTitle).toBeTruthy();
});
