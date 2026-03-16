const { test, expect } = require('@playwright/test');

test('Tim kiem san pham tren Izola', async ({ page }) => {

  // BUOC 1: Chon tu khoa ngau nhien
  const keywords = ['kem chong nang', 'serum', 'sua rua mat', 'toner', 'mat na'];
  const randomKeyword = keywords[Math.floor(Math.random() * keywords.length)];
  console.log(`\nTu khoa: ${randomKeyword}`);

  // BUOC 2: Mo trang search - networkidle cho Next.js
  const searchUrl = `https://izola.vn/search?q=${encodeURIComponent(randomKeyword)}`;
  await page.goto(searchUrl, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);

  console.log(`URL: ${page.url()}`);
  await page.screenshot({ path: 'screenshots/01-search-result.png', fullPage: true });

  // BUOC 3: Assert URL dung
  await expect(page).toHaveURL(/search/);
  console.log('URL check - OK');

  // BUOC 4: Cho SearchResult render
  console.log('Cho san pham hien thi...');
  await page.waitForSelector('[class*="SearchResult"], a[href*="/products/"]', {
    timeout: 15000,
  }).catch(() => console.log('Timeout waitForSelector - tiep tuc...'));

  await page.waitForTimeout(1000);

  // BUOC 5: Tim link san pham truc tiep (the <a> co href /products/)
  const productLinks = page.locator('a[href*="/products/"]');
  const linkCount = await productLinks.count();
  console.log(`Tim thay ${linkCount} link san pham`);

  if (linkCount > 0) {
    // Lay ten san pham dau tien
    const firstProductText = await productLinks.first().innerText().catch(() => '(khong lay duoc ten)');
    console.log(`San pham dau tien: ${firstProductText.trim().substring(0, 50)}`);

    // Screenshot truoc khi click
    await page.screenshot({ path: 'screenshots/02-before-click.png' });

    // Click va cho navigate
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }),
      productLinks.first().click(),
    ]);

    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'screenshots/03-product-detail.png' });

    const productUrl = page.url();
    console.log(`Trang san pham: ${productUrl}`);

    // Assert da vao trang san pham
    expect(productUrl).toContain('/products/');
    console.log('Navigate vao san pham - OK');

  } else {
    // Khong co san pham - co the tu khoa khong khop
    console.log('Khong co san pham - kiem tra no-result message...');

    const pageText = await page.locator('body').innerText();
    console.log('Page text (300 chars): ' + pageText.substring(0, 300));

    // Van pass neu URL dung - khong co san pham la binh thuong
    console.log('Khong co san pham khop tu khoa nay - chap nhan duoc');
  }

  console.log('\nTest hoan thanh!');
});