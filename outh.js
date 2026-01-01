const { firefox } = require('playwright');

(async () => {
  console.log("🚀 Launching Login window...");
  const browser = await firefox.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  await page.goto('https://www.instagram.com/accounts/login/');
  
  console.log("---------------------------------------------------");
  console.log("ACTION REQUIRED: Log in manually in the browser.");
  console.log("The script will automatically detect when you are in.");
  console.log("---------------------------------------------------");
  
  try {
    // This waits up to 2 minutes for the 'Home' or 'Messages' icon to appear
    // This proves you are successfully logged in.
    await page.waitForSelector('svg[aria-label="Home"]', { timeout: 120000 });
    
    console.log("✅ Login detected! Saving session...");
    await page.waitForTimeout(2000); // Small buffer to ensure cookies settle
    
    await context.storageState({ path: 'instagram.json' });
    console.log("🎉 SUCCESS: instagram.json created!");
  } catch (err) {
    console.log("❌ ERROR: Login timed out or not detected.");
  } finally {
    await browser.close();
  }
})();