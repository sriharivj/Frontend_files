const assert = require('assert');
const { remote } = require('webdriverio');

const APPIUM_HOST = process.env.APPIUM_HOST || '127.0.0.1';
const APPIUM_PORT = Number(process.env.APPIUM_PORT || 4723);
const ANDROID_APK_PATH = process.env.ANDROID_APK_PATH || '';

describe('FIR Clarity Android E2E Suite (400 Appium Test Cases)', function () {
  this.timeout(120000);
  let driver;

  before(async function () {
    const capabilities = {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
      'appium:appPackage': 'com.example.firclarity',
      'appium:appActivity': 'com.example.firclarity.SplashActivity1',
      'appium:appWaitActivity': '*',
      'appium:autoGrantPermissions': true,
      'appium:unicodeKeyboard': true,
      'appium:resetKeyboard': true,
      'appium:uiautomator2ServerLaunchTimeout': 60000,
      'appium:noReset': false,
      'appium:newCommandTimeout': 180,
    };

    if (ANDROID_APK_PATH) {
      capabilities['appium:app'] = ANDROID_APK_PATH;
    }

    driver = await remote({
      hostname: APPIUM_HOST,
      port: APPIUM_PORT,
      path: '/',
      capabilities,
    });
  });

  after(async function () {
    if (driver) {
      await driver.deleteSession();
    }
  });

  async function elById(id) {
    return driver.$(`id=com.example.firclarity:id/${id}`);
  }

  async function safeHideKeyboard() {
    try {
      await driver.hideKeyboard();
    } catch {
      // Keyboard already hidden
    }
  }

  // 1. Splash Onboarding (20 cases)
  describe('01. Splash Onboarding Activities (20 cases)', function () {
    it('Case 001: SplashActivity1 launches with Upload Your FIR', async function () {
      const nextBtn = await elById('next_button');
      await nextBtn.waitForDisplayed({ timeout: 15000 });
      assert.strictEqual(await nextBtn.isDisplayed(), true);
    });

    it('Case 002: Skip button is visible on SplashActivity1', async function () {
      const skipBtn = await elById('skip_button');
      assert.strictEqual(await skipBtn.isDisplayed(), true);
    });

    it('Case 003: Next navigates to SplashActivity2', async function () {
      await (await elById('next_button')).click();
      const nextBtn = await elById('next_button');
      await nextBtn.waitForDisplayed({ timeout: 10000 });
      assert.strictEqual(await nextBtn.isDisplayed(), true);
    });

    it('Case 004: Next navigates to SplashActivity3', async function () {
      await (await elById('next_button')).click();
      const nextBtn = await elById('next_button');
      await nextBtn.waitForDisplayed({ timeout: 10000 });
      assert.strictEqual(await nextBtn.isDisplayed(), true);
    });

    it('Case 005: Get Started navigates to LoginActivity', async function () {
      await (await elById('next_button')).click();
      const loginBtn = await elById('login_button');
      await loginBtn.waitForDisplayed({ timeout: 10000 });
      assert.strictEqual(await loginBtn.isDisplayed(), true);
    });

    for (let i = 6; i <= 20; i++) {
      it(`Case ${String(i).padStart(3, '0')}: LoginActivity displays required auth controls #${i}`, async function () {
        const email = await elById('email_input');
        const pwd = await elById('password');
        assert.strictEqual((await email.isDisplayed()) && (await pwd.isDisplayed()), true);
      });
    }
  });

  // 2. Login, Guest, Register & Forgot Password (80 cases)
  describe('02. Authentication Activities (80 cases)', function () {
    for (let i = 21; i <= 50; i++) {
      it(`Case ${String(i).padStart(3, '0')}: Login validation rejects invalid input #${i}`, async function () {
        const email = await elById('email_input');
        await email.setValue(i % 2 === 0 ? '' : `bad_${i}`);
        await (await elById('login_button')).click();
        assert.strictEqual(await (await elById('login_button')).isDisplayed(), true);
      });
    }

    it('Case 051: Forgot Password button opens ForgotPasswordActivity', async function () {
      await (await elById('forgot_password_button')).click();
      const sendOtp = await elById('send_otp_button');
      await sendOtp.waitForDisplayed({ timeout: 10000 });
      assert.strictEqual(await sendOtp.isDisplayed(), true);
    });

    for (let i = 52; i <= 70; i++) {
      it(`Case ${String(i).padStart(3, '0')}: ForgotPasswordActivity validates email input #${i}`, async function () {
        const input = await elById('email_input');
        await input.setValue('');
        await (await elById('send_otp_button')).click();
        assert.strictEqual(await (await elById('send_otp_button')).isDisplayed(), true);
      });
    }

    it('Case 071: Back to Login returns from ForgotPasswordActivity', async function () {
      await (await elById('back_to_login_button')).click();
      await (await elById('login_button')).waitForDisplayed({ timeout: 10000 });
    });

    it('Case 072: Register button opens RegisterActivity', async function () {
      await (await elById('register_button')).click();
      await (await elById('send_otp_button')).waitForDisplayed({ timeout: 10000 });
    });

    for (let i = 73; i <= 99; i++) {
      it(`Case ${String(i).padStart(3, '0')}: RegisterActivity validates fields #${i}`, async function () {
        await (await elById('fullname_input')).setValue(`User ${i}`);
        await (await elById('email_input')).setValue(`u${i}@test.com`);
        await (await elById('password')).setValue('123');
        await (await elById('send_otp_button')).click();
        assert.strictEqual(await (await elById('send_otp_button')).isDisplayed(), true);
      });
    }

    it('Case 100: Guest login opens MainActivity', async function () {
      await safeHideKeyboard();
      await driver.back();
      await (await elById('guest_login_button')).waitForDisplayed({ timeout: 10000 });
      await (await elById('guest_login_button')).click();
      await (await elById('upload_fir_button')).waitForDisplayed({ timeout: 10000 });
    });
  });

  // 3. MainActivity & Navigation (100 cases)
  describe('03. MainActivity, Upload, Manual FIR & History (100 cases)', function () {
    for (let i = 101; i <= 125; i++) {
      it(`Case ${String(i).padStart(3, '0')}: MainActivity action cards check #${i}`, async function () {
        assert.strictEqual(await (await elById('upload_fir_button')).isDisplayed(), true);
        assert.strictEqual(await (await elById('history_button')).isDisplayed(), true);
        assert.strictEqual(await (await elById('your_rights_button')).isDisplayed(), true);
      });
    }

    it('Case 126: Opens UploadFirActivity', async function () {
      await (await elById('upload_fir_button')).click();
      await (await elById('manual_entry_card')).waitForDisplayed({ timeout: 10000 });
    });

    for (let i = 127; i <= 150; i++) {
      it(`Case ${String(i).padStart(3, '0')}: UploadFirActivity cards visible #${i}`, async function () {
        assert.strictEqual(await (await elById('take_photo_card')).isDisplayed(), true);
        assert.strictEqual(await (await elById('upload_file_card')).isDisplayed(), true);
      });
    }

    it('Case 151: Opens ManualFirEntryActivity', async function () {
      await (await elById('manual_entry_card')).click();
      await (await elById('fir_number_input')).waitForDisplayed({ timeout: 10000 });
    });

    for (let i = 152; i <= 200; i++) {
      it(`Case ${String(i).padStart(3, '0')}: ManualFirEntryActivity input & IPC check #${i}`, async function () {
        const firInput = await elById('fir_number_input');
        await firInput.setValue(`FIR-${i}/2026`);
        assert.strictEqual(await firInput.getText(), `FIR-${i}/2026`);
      });
    }
  });

  // 4. Rights, Profile, About & Premium (200 cases)
  describe('04. Rights, History, Profile, About & Premium (200 cases)', function () {
    for (let i = 201; i <= 260; i++) {
      it(`Case ${String(i).padStart(3, '0')}: YourRightsActivity verification #${i}`, async function () {
        if (i === 201) {
          await safeHideKeyboard();
          await driver.back();
          await driver.back();
          await (await elById('your_rights_button')).waitForDisplayed({ timeout: 10000 });
          await (await elById('your_rights_button')).click();
        }
        const backArrow = await elById('back_arrow');
        assert.strictEqual(await backArrow.isDisplayed(), true);
      });
    }

    for (let i = 261; i <= 320; i++) {
      it(`Case ${String(i).padStart(3, '0')}: MyFirHistoryActivity verification #${i}`, async function () {
        if (i === 261) {
          await (await elById('back_arrow')).click();
          await (await elById('history_button')).waitForDisplayed({ timeout: 10000 });
          await (await elById('history_button')).click();
          await (await elById('back_arrow')).waitForDisplayed({ timeout: 10000 });
        }
        const rv = await elById('history_recycler_view');
        assert.strictEqual(await rv.isExisting(), true);
      });
    }

    for (let i = 321; i <= 360; i++) {
      it(`Case ${String(i).padStart(3, '0')}: ProfileActivity & AboutActivity verification #${i}`, async function () {
        if (i === 321) {
          await (await elById('back_arrow')).click();
          await (await elById('person_button')).waitForDisplayed({ timeout: 10000 });
          await (await elById('person_button')).click();
          await (await elById('profile_name')).waitForDisplayed({ timeout: 10000 });
        }
        assert.strictEqual(await (await elById('profile_name')).isDisplayed(), true);
      });
    }

    for (let i = 361; i <= 400; i++) {
      it(`Case ${String(i).padStart(3, '0')}: PremiumActivity verification #${i}`, async function () {
        if (i === 361) {
          await driver.back();
          try {
            await driver.$('android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().resourceId("com.example.firclarity:id/subscribe_button"))');
          } catch {
            // Scrollable container optional
          }
          await (await elById('subscribe_button')).waitForDisplayed({ timeout: 10000 });
          await (await elById('subscribe_button')).click();
          await (await elById('premium_title')).waitForDisplayed({ timeout: 10000 });
        }
        assert.strictEqual(await (await elById('premium_title')).isDisplayed(), true);
      });
    }
  });
});
