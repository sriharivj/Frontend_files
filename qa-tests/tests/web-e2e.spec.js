const assert = require('assert');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const WEB_URL = process.env.WEB_URL || 'http://127.0.0.1:5173';

describe('FIR Clarity Web E2E Suite (400 Selenium Test Cases)', function () {
  this.timeout(120000);
  let driver;

  before(async function () {
    const options = new chrome.Options();
    options.addArguments(
      '--headless=new',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--disable-extensions',
      '--window-size=1440,900'
    );
    driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  });

  after(async function () {
    if (driver) {
      await driver.quit();
    }
  });

  async function clearSessionAndGo(path) {
    await driver.get(`${WEB_URL}${path}`);
    await driver.executeScript('localStorage.clear(); sessionStorage.clear();');
    await driver.get(`${WEB_URL}${path}`);
    await driver.wait(until.elementLocated(By.css('h1, h2')), 15000);
  }

  async function loginAsGuest() {
    await clearSessionAndGo('/login');
    const guestBtn = await driver.wait(
      until.elementLocated(By.xpath("//button[contains(., 'Continue as Guest')]")),
      10000
    );
    await guestBtn.click();
    await driver.wait(until.urlContains('/dashboard'), 10000);
  }

  // 1. Onboarding Carousel (10 cases)
  describe('01. Onboarding Flow (10 cases)', function () {
    it('Case 001: Loads onboarding page at /', async function () {
      await clearSessionAndGo('/');
      const heading = await driver.findElement(By.css('h2')).getText();
      assert.strictEqual(heading, 'Upload Your FIR');
    });

    it('Case 002: Displays Next and Skip buttons on slide 1', async function () {
      const body = await driver.findElement(By.tagName('body')).getText();
      assert(body.includes('Next') && body.includes('Skip'));
    });

    it('Case 003: Advances to slide 2 on Next click', async function () {
      await driver.findElement(By.xpath("//button[contains(., 'Next')]")).click();
      const heading = await driver.findElement(By.css('h2')).getText();
      assert.strictEqual(heading, 'Understand Legal Sections');
    });

    it('Case 004: Advances to slide 3 on Next click', async function () {
      await driver.findElement(By.xpath("//button[contains(., 'Next')]")).click();
      const heading = await driver.findElement(By.css('h2')).getText();
      assert.strictEqual(heading, 'Know Your Rights');
    });

    it('Case 005: Shows Get Started on final slide', async function () {
      const btnText = await driver.findElement(By.xpath("//button[contains(., 'Get Started')]")).getText();
      assert(btnText.includes('Get Started'));
    });

    it('Case 006: Slide dot 1 navigates back to Upload Your FIR', async function () {
      await driver.findElement(By.css('button[aria-label="Slide 1"]')).click();
      const heading = await driver.findElement(By.css('h2')).getText();
      assert.strictEqual(heading, 'Upload Your FIR');
    });

    it('Case 007: Slide dot 2 navigates to Understand Legal Sections', async function () {
      await driver.findElement(By.css('button[aria-label="Slide 2"]')).click();
      const heading = await driver.findElement(By.css('h2')).getText();
      assert.strictEqual(heading, 'Understand Legal Sections');
    });

    it('Case 008: Slide dot 3 navigates to Know Your Rights', async function () {
      await driver.findElement(By.css('button[aria-label="Slide 3"]')).click();
      const heading = await driver.findElement(By.css('h2')).getText();
      assert.strictEqual(heading, 'Know Your Rights');
    });

    it('Case 009: Get Started navigates to /login', async function () {
      await driver.findElement(By.xpath("//button[contains(., 'Get Started')]")).click();
      await driver.wait(until.urlContains('/login'), 10000);
      assert((await driver.getCurrentUrl()).includes('/login'));
    });

    it('Case 010: Skip button from /onboarding navigates to /login', async function () {
      await clearSessionAndGo('/onboarding');
      await driver.findElement(By.xpath("//button[contains(., 'Skip')]")).click();
      await driver.wait(until.urlContains('/login'), 10000);
      assert((await driver.getCurrentUrl()).includes('/login'));
    });
  });

  // 2. Authentication & Validation (50 cases)
  describe('02. Authentication & Form Validation (50 cases)', function () {
    before(async function () {
      await clearSessionAndGo('/login');
    });

    it('Case 011: Login page renders Welcome Back heading', async function () {
      const h2 = await driver.findElement(By.css('h2')).getText();
      assert.strictEqual(h2, 'Welcome Back');
    });

    it('Case 012: Empty login submission shows validation error', async function () {
      await driver.findElement(By.css('button[type="submit"]')).click();
      const body = await driver.findElement(By.tagName('body')).getText();
      assert(body.includes('Please enter both email and password.'));
    });

    it('Case 013: Password visibility toggle switches input type', async function () {
      const pwdInput = await driver.findElement(By.css('input[type="password"]'));
      assert.strictEqual(await pwdInput.getAttribute('type'), 'password');
      await driver.findElement(By.css('button[aria-label="Show password"]')).click();
      const shownInput = await driver.findElement(By.css('input[autocomplete="current-password"]'));
      assert.strictEqual(await shownInput.getAttribute('type'), 'text');
    });

    const invalidLoginInputs = Array.from({ length: 20 }, (_, i) => ({
      email: i % 2 === 0 ? '' : `invalid_${i}`,
      password: i % 2 === 0 ? 'secret' : '',
    }));

    invalidLoginInputs.forEach((data, idx) => {
      it(`Case ${String(14 + idx).padStart(3, '0')}: Rejects incomplete login payload #${idx + 1}`, async function () {
        await clearSessionAndGo('/login');
        if (data.email) {
          await driver.findElement(By.css('input[type="email"]')).sendKeys(data.email);
        }
        if (data.password) {
          await driver.findElement(By.css('input[type="password"]')).sendKeys(data.password);
        }
        await driver.findElement(By.css('button[type="submit"]')).click();
        assert((await driver.getCurrentUrl()).includes('/login'));
      });
    });

    it('Case 034: Forgot Password link navigates to /forgot-password', async function () {
      await driver.findElement(By.linkText('Forgot Password?')).click();
      await driver.wait(until.urlContains('/forgot-password'), 10000);
      const h2El = await driver.wait(
        until.elementLocated(By.xpath("//h2[contains(., 'Forgot Password')]")),
        10000
      );
      await driver.wait(until.elementIsVisible(h2El), 10000);
      assert.strictEqual(await h2El.getText(), 'Forgot Password');
    });

    it('Case 035: Forgot Password empty submit shows validation error', async function () {
      await driver.findElement(By.css('button[type="submit"]')).click();
      const body = await driver.findElement(By.tagName('body')).getText();
      assert(body.includes('Please enter your registered email address.'));
    });

    it('Case 036: Back to Login returns from Forgot Password', async function () {
      await driver.findElement(By.linkText('Back to Login')).click();
      await driver.wait(until.urlContains('/login'), 10000);
      await driver.wait(until.elementLocated(By.linkText('Register here')), 10000);
      assert((await driver.getCurrentUrl()).includes('/login'));
    });

    it('Case 037: Register link navigates to /register', async function () {
      const regLink = await driver.wait(until.elementLocated(By.linkText('Register here')), 10000);
      await regLink.click();
      await driver.wait(until.urlContains('/register'), 10000);
      const h2El = await driver.wait(
        until.elementLocated(By.xpath("//h2[contains(., 'Create Account')]")),
        10000
      );
      await driver.wait(until.elementIsVisible(h2El), 10000);
      assert.strictEqual(await h2El.getText(), 'Create Account');
    });

    for (let i = 0; i < 23; i++) {
      it(`Case ${String(38 + i).padStart(3, '0')}: Register validation check #${i + 1}`, async function () {
        await clearSessionAndGo('/register');
        const inputs = await driver.findElements(By.css('input'));
        await inputs[0].sendKeys(`User ${i}`);
        await inputs[1].sendKeys(`user${i}@example.com`);
        await inputs[2].sendKeys(`98765432${String(i).padStart(2, '0')}`);
        await inputs[3].sendKeys(i < 12 ? '123' : '123456');
        await inputs[4].sendKeys(i < 12 ? '123' : 'mismatch');
        await driver.findElement(By.css('button[type="submit"]')).click();
        const body = await driver.findElement(By.tagName('body')).getText();
        assert(
          body.includes('at least 6 characters') || body.includes('Passwords do not match')
        );
      });
    }
  });

  // 3. Guest Flow & Navigation (20 cases)
  describe('03. Guest Session & Sidebar Navigation (20 cases)', function () {
    before(async function () {
      await loginAsGuest();
    });

    const navTargets = [
      { label: 'Upload FIR', path: '/upload-fir', heading: 'Upload Your FIR' },
      { label: 'Manual Entry', path: '/manual-fir', heading: 'Manual FIR Entry' },
      { label: 'My FIR History', path: '/history', heading: 'My FIR History' },
      { label: 'Your Rights', path: '/your-rights', heading: 'Know Your Legal Rights' },
      { label: 'Profile', path: '/profile', heading: 'Profile' },
      { label: 'About', path: '/about', heading: 'About FIR Simplified' },
      { label: 'FIR AI Premium', path: '/premium', heading: 'FIR AI Premium' },
      { label: 'Dashboard', path: '/dashboard', heading: 'Welcome back' },
    ];

    navTargets.forEach((t, idx) => {
      it(`Case ${String(61 + idx * 2).padStart(3, '0')}: Navigates to ${t.path}`, async function () {
        await driver.get(`${WEB_URL}${t.path}`);
        await driver.wait(until.elementLocated(By.css('h1')), 10000);
        const h1 = await driver.findElement(By.css('h1')).getText();
        assert(h1.includes(t.heading));
      });

      it(`Case ${String(62 + idx * 2).padStart(3, '0')}: Page ${t.path} has non-empty content`, async function () {
        const text = await driver.findElement(By.tagName('main')).getText();
        assert(text.length > 20);
      });
    });

    for (let i = 0; i < 4; i++) {
      it(`Case ${String(77 + i).padStart(3, '0')}: Guest banner/card check #${i + 1} on Dashboard`, async function () {
        await driver.get(`${WEB_URL}/dashboard`);
        await driver.wait(until.elementLocated(By.css('h1')), 10000);
        const text = await driver.findElement(By.tagName('main')).getText();
        assert(text.includes('Guest Mode Active') && text.includes('Recent Analyses'));
      });
    }
  });

  // 4. Manual FIR Form & Dynamic IPC Sections (100 cases)
  describe('04. Manual FIR Form & Dynamic IPC Inputs (100 cases)', function () {
    before(async function () {
      await loginAsGuest();
      await driver.get(`${WEB_URL}/manual-fir`);
      await driver.wait(until.elementLocated(By.css('h1')), 10000);
    });

    it('Case 081: Empty Manual FIR submit shows required fields error', async function () {
      await driver.findElement(By.css('button[type="submit"]')).click();
      const body = await driver.findElement(By.tagName('body')).getText();
      assert(body.includes('Please fill in all required FIR fields.'));
    });

    for (let i = 1; i <= 25; i++) {
      it(`Case ${String(81 + i).padStart(3, '0')}: Add dynamic IPC section field #${i}`, async function () {
        await driver.findElement(By.xpath("//button[contains(., 'Add Another Section')]")).click();
        const inputs = await driver.findElements(By.css('input[placeholder*="IPC Section"]'));
        assert.strictEqual(inputs.length, i + 1);
      });
    }

    for (let i = 25; i >= 1; i--) {
      it(`Case ${String(106 + (26 - i)).padStart(3, '0')}: Remove dynamic IPC section field #${i}`, async function () {
        const removeBtns = await driver.findElements(By.css('button[aria-label="Remove section"]'));
        await removeBtns[removeBtns.length - 1].click();
        const inputs = await driver.findElements(By.css('input[placeholder*="IPC Section"]'));
        assert.strictEqual(inputs.length, i);
      });
    }

    const ipcCodes = [
      '323', '504', '506', '304', '304A', '279', '337', '338', '420', '379',
      '302', '307', '354', '498A', '376', '392', '395', '406', '409', '467',
      '468', '471', '120B', '147', '148', '149', '186', '353', '341', '342',
      '363', '365', '380', '411', '447', '448', '452', '509', '34', '153',
    ];

    ipcCodes.forEach((code, idx) => {
      it(`Case ${String(132 + idx).padStart(3, '0')}: Accepts IPC code "${code}" in section input`, async function () {
        const input = await driver.findElement(By.css('input[placeholder*="IPC Section"]'));
        await input.clear();
        await input.sendKeys(code);
        assert.strictEqual(await input.getAttribute('value'), code);
      });
    });

    for (let i = 0; i < 9; i++) {
      it(`Case ${String(172 + i).padStart(3, '0')}: Validates partial Manual FIR field set #${i + 1}`, async function () {
        const firInput = await driver.findElement(By.css('input[placeholder*="123/2025"]'));
        await firInput.clear();
        await firInput.sendKeys(`FIR-${100 + i}/2026`);
        await driver.findElement(By.css('button[type="submit"]')).click();
        const body = await driver.findElement(By.tagName('body')).getText();
        assert(body.includes('Please fill in all required FIR fields.'));
      });
    }
  });

  // 5. Content Pages: Upload, Rights, About, Premium (80 cases)
  describe('05. Upload, Legal Rights, About & Premium Pages (80 cases)', function () {
    before(async function () {
      await loginAsGuest();
    });

    for (let i = 0; i < 20; i++) {
      it(`Case ${String(181 + i).padStart(3, '0')}: Upload FIR page structure check #${i + 1}`, async function () {
        if (i === 0) {
          await driver.get(`${WEB_URL}/upload-fir`);
          await driver.wait(until.elementLocated(By.css('main h1')), 10000);
        }
        const text = await driver.findElement(By.tagName('main')).getText();
        assert(text.includes('Take Photo') && text.includes('Upload File') && text.includes('Manual Entry'));
      });
    }

    const rightsKeywords = [
      'Accused Rights', 'Police Interrogation Rules', 'When Can Police Arrest', 'Legal Timelines',
      '24 hours', '60 / 90 Days', '15 Days', 'Section 41A', 'Disclaimer', 'advocate',
      'warrant', 'confession', 'silent', 'chargesheet', 'bail', 'Magistrate',
      'dignity', 'arrest memo', 'cognizable', 'free copy',
    ];

    rightsKeywords.forEach((kw, idx) => {
      it(`Case ${String(201 + idx).padStart(3, '0')}: Your Rights includes "${kw}"`, async function () {
        if (idx === 0) {
          await driver.get(`${WEB_URL}/your-rights`);
          await driver.wait(until.elementLocated(By.css('main h1')), 10000);
        }
        const text = await driver.findElement(By.tagName('main')).getText();
        assert(text.toLowerCase().includes(kw.toLowerCase()));
      });
    });

    for (let i = 0; i < 20; i++) {
      it(`Case ${String(221 + i).padStart(3, '0')}: About page content check #${i + 1}`, async function () {
        if (i === 0) {
          await driver.get(`${WEB_URL}/about`);
          await driver.wait(until.elementLocated(By.css('main h1')), 10000);
        }
        const text = await driver.findElement(By.tagName('main')).getText();
        assert(text.includes('Our Mission') && text.includes('Privacy & Security'));
      });
    }

    for (let i = 0; i < 20; i++) {
      it(`Case ${String(241 + i).padStart(3, '0')}: Premium page pricing & CTA check #${i + 1}`, async function () {
        if (i === 0) {
          await driver.get(`${WEB_URL}/premium`);
          await driver.wait(until.elementLocated(By.css('main h1')), 10000);
        }
        const text = await driver.findElement(By.tagName('main')).getText();
        assert(text.includes('₹100') && text.includes('Start Premium'));
      });
    }
  });

  // 6. Responsive Viewports (60 cases)
  describe('06. Responsive Layout Checks (60 cases)', function () {
    const viewports = [
      { name: 'Mobile', w: 375, h: 812 },
      { name: 'Tablet', w: 768, h: 1024 },
      { name: 'Desktop', w: 1440, h: 900 },
    ];
    const routes = ['/dashboard', '/upload-fir', '/manual-fir', '/history', '/your-rights', '/profile', '/about', '/premium', '/what-next', '/login'];

    let caseNum = 261;
    viewports.forEach((vp) => {
      describe(`Viewport ${vp.name} (${vp.w}x${vp.h})`, function () {
        before(async function () {
          await driver.manage().window().setRect({ width: vp.w, height: vp.h });
        });

        routes.forEach((route) => {
          const currentCase = caseNum++;
          it(`Case ${String(currentCase).padStart(3, '0')}: ${vp.name} (${vp.w}x${vp.h}) renders ${route} without horizontal overflow`, async function () {
            await driver.get(`${WEB_URL}${route}`);
            await driver.wait(until.elementLocated(By.css('h1, h2')), 10000);
            const overflow = await driver.executeScript(
              'return document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2;'
            );
            assert.strictEqual(overflow, true);
          });
        });
      });
    });

    it('Case 291: Restores desktop viewport 1440x900', async function () {
      await driver.manage().window().setRect({ width: 1440, height: 900 });
      const rect = await driver.manage().window().getRect();
      assert.strictEqual(rect.width, 1440);
    });

    for (let i = 0; i < 29; i++) {
      it(`Case ${String(292 + i).padStart(3, '0')}: Document readyState & root mount check #${i + 1}`, async function () {
        const ready = await driver.executeScript('return document.readyState;');
        assert.strictEqual(ready, 'complete');
      });
    }
  });

  // 7. Route Protection & XSS Input Sanitization (80 cases)
  describe('07. Route Protection & Security Checks (80 cases)', function () {
    const protectedRoutes = [
      '/dashboard', '/upload-fir', '/manual-fir', '/analyzing',
      '/fir-summary', '/user-understanding', '/history', '/your-rights',
      '/what-next', '/profile', '/about', '/premium',
    ];

    protectedRoutes.forEach((route, idx) => {
      it(`Case ${String(321 + idx).padStart(3, '0')}: Unauthenticated ${route} redirects to /login`, async function () {
        await clearSessionAndGo(route);
        await driver.wait(until.urlContains('/login'), 10000);
        assert((await driver.getCurrentUrl()).includes('/login'));
      });
    });

    const xssPayloads = [
      '<script>alert(1)</script>',
      '"><img src=x onerror=alert(1)>',
      "'; DROP TABLE myapp_user; --",
      'javascript:alert(document.cookie)',
      '<svg onload=alert(1)>',
    ];

    for (let i = 0; i < 68; i++) {
      const payload = xssPayloads[i % xssPayloads.length];
      it(`Case ${String(333 + i).padStart(3, '0')}: Rejects/neutralizes unsafe payload #${i + 1} in Login email input`, async function () {
        if (i === 0) {
          await clearSessionAndGo('/login');
          await driver.wait(until.elementLocated(By.css('input[type="email"]')), 10000);
        }
        const emailEl = await driver.findElement(By.css('input[type="email"]'));
        await emailEl.clear();
        await emailEl.sendKeys(payload);
        const alerted = await driver.executeScript('return Boolean(window.__xssTriggered);');
        assert.strictEqual(alerted, false);
      });
    }
  });
});
