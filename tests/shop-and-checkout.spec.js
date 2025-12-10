const { test, expect } = require('@playwright/test');

// This test logs in, selects "iphone X", adds to cart, goes to checkout
// and verifies the product exists in the cart.

test('login, add iphone X to cart and verify in checkout', async ({ page }) => {
  test.setTimeout(60000);
  // Navigate to login page
  await page.goto('https://rahulshettyacademy.com/loginpagePractise/');

  // Login
  await page.fill('input[name="username"]', 'rahulshettyacademy');
  await page.fill('input[name="password"]', 'learning');
  await page.click('input[value="Sign In"]');

  // Wait for shop/products page to appear
  // The product cards are usually rendered with a .card selector
  const productsLocator = page.locator('.card');
  await expect(productsLocator.first()).toBeVisible();

  // Find product with title "iphone X" and click its Add button
  const count = await productsLocator.count();
  let added = false;
  for (let i = 0; i < count; i++) {
    const title = (await productsLocator.nth(i).locator('h4 a').textContent()) || '';
    if (title.trim().toLowerCase() === 'iphone x') {
      await productsLocator.nth(i).locator('text=Add').click();
      added = true;
      break;
    }
  }

  expect(added).toBeTruthy();

  // Go to Checkout/cart page (open cart)
  await page.click('text=Checkout');

  // On the cart page, verify the product is listed
  const productInCart = page.locator('h4 a', { hasText: 'iphone X' });
  await expect(productInCart).toBeVisible();

  // Proceed to the purchase/checkout form (there is usually another Checkout button)
  await page.click('text=Checkout').catch(() => {});
  await page.waitForLoadState('networkidle');

  // Try to detect either a country input (address form) or a direct Purchase button
  const countrySelector = page.locator('input[placeholder="Country"], input[placeholder*="Country"], input#country, input[name="country"]');
  const purchaseButton = page.locator('button:has-text("Purchase"), button:has-text("Place Order"), input[type="submit"][value="Purchase"]');

  if (await countrySelector.count() > 0) {
    // Fill country (use India as an example) and select suggestion if shown
    await countrySelector.first().fill('India');
    const countrySuggestion = page.locator('li', { hasText: 'India' });
    if (await countrySuggestion.count() > 0) {
      await countrySuggestion.first().click();
    }

    // Agree to terms (checkbox) if present
    const checkbox = page.locator('input[type="checkbox"]');
    if (await checkbox.count() > 0) {
      // Some pages have a label overlay; try checking, otherwise click the label
      try {
        await checkbox.first().check({ timeout: 5000 });
      } catch (e) {
        const id = await checkbox.first().getAttribute('id');
        if (id) {
          const label = page.locator(`label[for="${id}"]`);
          if (await label.count() > 0) await label.first().click();
          else await checkbox.first().click({ force: true });
        } else {
          await checkbox.first().click({ force: true });
        }
      }
    }

    // Click Purchase
    if (await purchaseButton.count() > 0) {
      await purchaseButton.first().click();
    }
  } else if (await purchaseButton.count() > 0) {
    // No address form, click purchase directly
    await purchaseButton.first().click();
  } else {
    throw new Error('Checkout form not found: no country input or purchase button present');
  }

  // Verify success message appears
  const success = page.locator('.alert-success, .alert, .success, div[class*="alert"]');
  await expect(success).toContainText(/Thank|Success|successfully/i);
  
  // Keep the browser open for inspection until you resume in the terminal
  await page.pause();
});
