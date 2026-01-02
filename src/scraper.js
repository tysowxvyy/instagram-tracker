const { firefox } = require('playwright');

async function getInstaLists(targetUser) {
    console.log(`🚀 Stealth Scan: ${targetUser}`);

    // LAUNCH WITH STEALTH ARGUMENTS
    const browser = await firefox.launch({
        headless: false,
        firefoxUserPrefs: {
            "dom.webdriver.enabled": false,
            "useAutomationExtension": false
        }
    });

    const context = await browser.newContext({
        storageState: 'instagram.json',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/115.0'
    });

    const page = await context.newPage();

    try {
        // Go to home first to look like a real person
        await page.goto('https://www.instagram.com/', { waitUntil: 'networkidle' });
        await page.waitForTimeout(Math.random() * 2000 + 2000); // Random delay

        await page.goto(`https://www.instagram.com/${targetUser}/`, { waitUntil: 'domcontentloaded' });

        // WAIT FOR USER TO BE ON PROFILE
        try {
            await page.waitForSelector('header', { timeout: 15000 });
        } catch (e) {
            console.log("⚠️ Please make sure you are logged in and on the profile page.");
            await page.waitForSelector('header', { timeout: 300000 });
        }

        const scrapeList = async (type) => {
            console.log(`🔎 Scraping ${type}...`);

            // HUMAN DELAY before clicking
            await page.waitForTimeout(1500);
            await page.click(`a[href*="/${type}/"]`);

            const modalSelector = 'div[role="dialog"]';
            await page.waitForSelector(modalSelector, { timeout: 15000 });

            // WAIT for the user links to appear in the dialog (we extract usernames from the href)
            console.log("⏳ Waiting for names to appear...");
            await page.waitForSelector(`${modalSelector} a[href^="/"]`, { timeout: 15000 });

            let names = new Set();
            let lastSize = 0;
            let stallCount = 0;

            while (stallCount < 6) {
                // Scroll the list to load more
                await page.mouse.move(500, 500);
                await page.mouse.wheel(0, 2500);
                await page.waitForTimeout(2000);

                // Extract usernames from anchors (href="/username/") — fall back to text if href missing
                const grabbed = await page.$$eval(`${modalSelector} a[href^="/"]`, els => els.map(a => {
                    const href = a.getAttribute('href') || '';
                    const parts = href.split('/').filter(Boolean);
                    if (parts.length) return parts[0];
                    // fallback to visible text
                    return a.innerText.trim();
                }));

                grabbed.forEach(name => {
                    if (!name) return;
                    // normalize username for stable comparisons
                    names.add(String(name).trim().toLowerCase());
                });

                console.log(`📊 ${type} Count: ${names.size} — sample: ${[...names].slice(0, 5).join(', ')}`);

                if (names.size > lastSize) {
                    lastSize = names.size;
                    stallCount = 0;
                } else {
                    stallCount++;
                    // micro-jiggle
                    await page.mouse.wheel(0, -300);
                    await page.waitForTimeout(500);
                    await page.mouse.wheel(0, 500);
                }
            }

            await page.keyboard.press('Escape');
            return Array.from(names);
        };

        const followers = await scrapeList('followers');
        await page.waitForTimeout(3000);
        const following = await scrapeList('following');

        await browser.close();

        return {
            notFollowingBack: following.filter(x => !followers.includes(x)),
            iDontFollowBack: followers.filter(x => !following.includes(x)),
            stats: { followersCount: followers.length, followingCount: following.length }
        };

    } catch (err) {
        console.error("❌ ERROR:", err.message);
        await browser.close();
        throw err;
    }
}

module.exports = { getInstaLists };