const { test, expect } = require('@playwright/test');

/**
 * BDSM 测试平台核心流程 E2E 测试
 * 测试用户完整测试流程
 */

test.describe('用户测试流程', () => {
  async function startStandardTest(page) {
    const startButton = page.locator('#startStandardTestBtn');
    await startButton.click();

    const confirmButton = page.locator('#startStandardTestConfirmBtn');
    if (await confirmButton.isVisible().catch(() => false)) {
      await confirmButton.click();
    }
  }

  async function goToNextQuestion(page) {
    const nextButton = page.locator('#nextBtn');
    if (!await nextButton.isVisible().catch(() => false)) {
      return;
    }
    const previousIndex = await page.locator('#currentQuestion').textContent();
    await page.evaluate(() => {
      const button = document.getElementById('nextBtn');
      if (button) {
        button.click();
      }
    });
    await page.waitForFunction((lastIndex) => {
      const results = document.getElementById('results');
      if (results && results.classList.contains('show')) {
        return true;
      }
      const current = document.getElementById('currentQuestion');
      return Boolean(current && current.textContent !== lastIndex);
    }, previousIndex, { timeout: 800 }).catch(() => {});
  }

  test.beforeEach(async ({ page }) => {
    // 访问首页
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('应该成功加载首页', async ({ page }) => {
    // 检查页面标题
    await expect(page).toHaveTitle(/BDSM|偏好测试/);
    
    // 检查主要元素是否存在
    await expect(page.locator('.main-content')).toBeVisible();
    await expect(page.locator('#startStandardTestBtn')).toBeVisible();
  });

  test('应该能够开始测试', async ({ page }) => {
    await startStandardTest(page);
    
    // 等待问题加载
    await page.waitForSelector('#questionContainer', {
      state: 'visible',
      timeout: 10000
    });
    
    // 检查是否有问题显示
    await expect(page.locator('#questionContainer')).toBeVisible();
  });

  test('应该能够回答问题并提交', async ({ page }) => {
    test.setTimeout(60000);
    await startStandardTest(page);
    
    // 等待问题加载
    await page.waitForSelector('#questionContainer', {
      state: 'visible',
      timeout: 10000
    });
    
    const totalText = await page.locator('#totalQuestions').textContent();
    const totalQuestions = parseInt(totalText || '1', 10);

    for (let i = 0; i < totalQuestions + 2; i++) {
      if (await page.locator('#results').isVisible().catch(() => false)) {
        break;
      }
      const slider = page.locator('#questionSlider');
      if (await slider.isVisible().catch(() => false)) {
        await slider.evaluate((el) => {
          el.value = '5';
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }
      await goToNextQuestion(page);
      await page.waitForTimeout(100);
    }
    
    // 检查是否有结果页面或确认信息
    await expect(page.locator('#results')).toBeVisible();
  });
});

test.describe('多语言切换', () => {
  test('应该能够切换语言', async ({ page }) => {
    await page.goto('/');
    
    // 查找语言切换器
    const languageSwitcher = page.locator('#languageSelect');
    
    if (await languageSwitcher.isVisible()) {
      // 尝试切换到英语
      await languageSwitcher.selectOption('en-US').catch(() => {});
      await page.waitForTimeout(1000);
      
      // 检查是否有英文内容
      const hasEnglish = await page.locator('text=Home').isVisible().catch(() => false);
      expect(hasEnglish).toBeTruthy();
    }
  });
});

test.describe('国际化质量巡检与补齐', () => {
  test('full 模式应自动补齐缺失翻译并输出巡检报告', async ({ page }) => {
    await page.goto('/?i18nQuality=full');
    await page.waitForLoadState('domcontentloaded');

    const report = await page.evaluate(() => {
      if (!window.i18n) {
        return null;
      }
      const backupCommon = window.i18n.translations['en-US'].common.start_test;
      const backupRoot = window.i18n.translations['en-US'].start_test;
      delete window.i18n.translations['en-US'].common.start_test;
      delete window.i18n.translations['en-US'].start_test;
      window.i18n.setLanguage('en-US');
      const translated = window.i18n.t('start_test');
      const qualityReport = window.i18n.runQualityInspection({ repair: true });
      window.i18n.translations['en-US'].common.start_test = backupCommon;
      window.i18n.translations['en-US'].start_test = backupRoot;
      return {
        translated,
        qualityMode: window.i18n.qualityMode,
        qualityReport
      };
    });

    expect(report).not.toBeNull();
    expect(report.qualityMode).toBe('full');
    expect(report.translated).toBe('开始测试');
    expect(report.qualityReport.language).toBe('en-US');
    expect(report.qualityReport.autoFilledCount).toBeGreaterThan(0);
  });
});

test.describe('响应式布局', () => {
  test('应该在移动设备上正常显示', async ({ page }) => {
    // 设置为移动设备视口
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE
    
    await page.goto('/');
    
    // 检查主要内容是否可见
    await expect(page.locator('.main-content')).toBeVisible();
    
    // 检查按钮是否可点击
    const startButton = page.locator('#startStandardTestBtn');
    await expect(startButton).toBeVisible();
    await expect(startButton).toBeEnabled();
  });

  test('应该在桌面设备上正常显示', async ({ page }) => {
    // 设置为桌面视口
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    await page.goto('/');
    
    // 检查主要元素
    await expect(page.locator('.main-content')).toBeVisible();
    
    // 检查瓶子可视化元素（如果有）
    const bottles = page.locator('[class*="bottle"], .bottle-item');
    if (await bottles.count() > 0) {
      await expect(bottles.first()).toBeVisible();
    }
  });
});
