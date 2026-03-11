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

  test('瓶子涂色保存后应更新对应倾向指数', async ({ page }) => {
    const startBottleTestBtn = page.locator('#startBottleTestBtn');
    await expect(startBottleTestBtn).toBeVisible();
    await startBottleTestBtn.click();
    await page.waitForSelector('.bottle-modal', { state: 'visible', timeout: 10000 });
    await page.locator('button[data-action="start-bottle-test"]').first().click();
    await page.waitForSelector('.bottle-modal', { state: 'detached', timeout: 10000 });

    const smBottle = page.locator('.bottles-container .bottle-item[data-type="sm"]').first();
    await expect(smBottle).toBeVisible();
    await smBottle.click();
    await page.waitForSelector('.bottle-modal', { state: 'visible', timeout: 10000 });

    const miniBottle = page.locator('.bottle-modal .sub-item[data-category="sm"] .mini-bottle').first();
    await expect(miniBottle).toBeVisible();
    const miniBottleBox = await miniBottle.boundingBox();
    expect(miniBottleBox).not.toBeNull();
    await miniBottle.click({
      position: {
        x: miniBottleBox.width / 2,
        y: 2
      }
    });
    await page.waitForFunction(() => {
      const percentage = document.querySelector('.bottle-modal .sub-item[data-category="sm"] .sub-item-percentage');
      const value = parseInt((percentage?.textContent || '0').replace('%', ''), 10);
      return Number.isFinite(value) && value > 0;
    });

    await page.evaluate(() => {
      const saveButton = document.querySelector('button[data-action="save-sub-ratings"][data-category="sm"]');
      if (saveButton) {
        saveButton.click();
      }
    });

    await page.waitForFunction(() => {
      const target = document.querySelector('.bottles-container .bottle-item[data-type="sm"] .bottle-percentage');
      if (!target) {
        return false;
      }
      const value = parseInt((target.textContent || '0').replace('%', ''), 10);
      return Number.isFinite(value) && value > 0;
    });

    const percentageText = await page.locator('.bottles-container .bottle-item[data-type="sm"] .bottle-percentage').first().textContent();
    const percentageValue = parseInt((percentageText || '0').replace('%', ''), 10);
    expect(percentageValue).toBeGreaterThan(0);
  });

  test('所有默认瓶子涂色后应更新倾向指数', async ({ page }) => {
    test.setTimeout(120000);
    const startBottleTestBtn = page.locator('#startBottleTestBtn');
    await expect(startBottleTestBtn).toBeVisible();
    await startBottleTestBtn.click();
    await page.waitForSelector('.bottle-modal', { state: 'visible', timeout: 10000 });
    await page.locator('button[data-action="start-bottle-test"]').first().click();
    await page.waitForSelector('.bottle-modal', { state: 'detached', timeout: 10000 });

    const categories = ['sm', 'sp', 'bondage', 'roleplay', 'sensory', 'psychological', 'fetish', 'exhibition'];
    for (const category of categories) {
      const bottle = page.locator(`.bottles-container .bottle-item[data-type="${category}"]`).first();
      await expect(bottle).toBeVisible();
      await bottle.click();
      await page.waitForSelector('.bottle-modal', { state: 'visible', timeout: 10000 });

      const miniBottle = page.locator(`.bottle-modal .sub-item[data-category="${category}"] .mini-bottle`).first();
      await expect(miniBottle).toBeVisible();
      const miniBottleBox = await miniBottle.boundingBox();
      expect(miniBottleBox).not.toBeNull();
      await miniBottle.click({
        position: {
          x: miniBottleBox.width / 2,
          y: 2
        }
      });

      await page.waitForFunction((targetCategory) => {
        const percentage = document.querySelector(`.bottle-modal .sub-item[data-category="${targetCategory}"] .sub-item-percentage`);
        const value = parseInt((percentage?.textContent || '0').replace('%', ''), 10);
        return Number.isFinite(value) && value > 0;
      }, category);

      await page.waitForFunction((targetCategory) => {
        const target = document.querySelector(`.bottles-container .bottle-item[data-type="${targetCategory}"] .bottle-percentage`);
        if (!target) {
          return false;
        }
        const value = parseInt((target.textContent || '0').replace('%', ''), 10);
        return Number.isFinite(value) && value > 0;
      }, category);

      const percentageText = await page.locator(`.bottles-container .bottle-item[data-type="${category}"] .bottle-percentage`).first().textContent();
      const percentageValue = parseInt((percentageText || '0').replace('%', ''), 10);
      expect(percentageValue).toBeGreaterThan(0);

      await page.locator('.bottle-modal [data-action="close-modal"]').first().click();
      await page.waitForSelector('.bottle-modal', { state: 'detached', timeout: 10000 });
    }
  });

  test('新增自定义瓶子类别后应可涂色并联动更新指数', async ({ page }) => {
    test.setTimeout(120000);
    const seed = Date.now();
    const customCategories = [
      {
        key: `custom_alpha_${seed}`,
        name: `自定义A_${seed}`,
        description: '自定义类别A描述',
        color: '#14b8a6',
        subKey: `custom_alpha_sub_${seed}`,
        subName: `自定义A子项_${seed}`
      },
      {
        key: `custom_beta_${seed}`,
        name: `自定义B_${seed}`,
        description: '自定义类别B描述',
        color: '#f43f5e',
        subKey: `custom_beta_sub_${seed}`,
        subName: `自定义B子项_${seed}`
      }
    ];

    await page.evaluate(async (categories) => {
      const customBottleTypes = JSON.parse(localStorage.getItem('customBottleTypes') || '{}');
      const customBottleSubItems = JSON.parse(localStorage.getItem('customBottleSubItems') || '{}');
      categories.forEach((item) => {
        customBottleTypes[item.key] = {
          name: item.name,
          description: item.description,
          color: item.color,
          explanation: item.description,
          interpretations: {
            low: `你对${item.name}的兴趣较低`,
            medium: `你对${item.name}有适度的兴趣`,
            high: `你对${item.name}有很高的兴趣`
          }
        };
        customBottleSubItems[item.key] = [
          {
            key: item.subKey,
            name: item.subName,
            label: item.subName,
            description: item.subName
          }
        ];
      });
      localStorage.setItem('customBottleTypes', JSON.stringify(customBottleTypes));
      localStorage.setItem('customBottleSubItems', JSON.stringify(customBottleSubItems));

      if (typeof window.loadAllBottleTypes === 'function') {
        await window.loadAllBottleTypes();
      }
      if (typeof window.updateBottleDisplay === 'function') {
        await window.updateBottleDisplay();
      }
    }, customCategories);

    for (const category of customCategories) {
      const bottle = page.locator(`.bottles-container .bottle-item[data-type="${category.key}"]`).first();
      await expect(bottle).toBeVisible();
      await bottle.click();
      await page.waitForSelector('.bottle-modal', { state: 'visible', timeout: 10000 });

      const miniBottle = page.locator(`.bottle-modal .sub-item[data-category="${category.key}"] .mini-bottle`).first();
      await expect(miniBottle).toBeVisible();
      await page.evaluate((targetCategory) => {
        const subItemElement = document.querySelector(`.bottle-modal .sub-item[data-category="${targetCategory}"]`);
        const miniBottleElement = subItemElement?.querySelector('.mini-bottle');
        if (!subItemElement || !miniBottleElement || typeof window.updateMiniBottleLiquid !== 'function') {
          throw new Error(`无法找到自定义类别 ${targetCategory} 的迷你瓶子`);
        }
        const rect = miniBottleElement.getBoundingClientRect();
        window.updateMiniBottleLiquid({ clientY: rect.top + 2 }, subItemElement);
        if (typeof window.refreshBottleResults === 'function') {
          window.refreshBottleResults({ persist: false, refreshAnalysis: false });
        }
      }, category.key);

      await page.waitForFunction((targetCategory) => {
        const percentage = document.querySelector(`.bottle-modal .sub-item[data-category="${targetCategory}"] .sub-item-percentage`);
        const value = parseInt((percentage?.textContent || '0').replace('%', ''), 10);
        return Number.isFinite(value) && value > 0;
      }, category.key);

      await page.evaluate((targetCategory) => {
        if (typeof window.saveSubItemRatings !== 'function') {
          throw new Error('saveSubItemRatings 不可用');
        }
        window.saveSubItemRatings(targetCategory);
      }, category.key);

      await page.waitForFunction((targetCategory) => {
        const target = document.querySelector(`.bottles-container .bottle-item[data-type="${targetCategory}"] .bottle-percentage`);
        if (!target) {
          return false;
        }
        const value = parseInt((target.textContent || '0').replace('%', ''), 10);
        return Number.isFinite(value) && value > 0;
      }, category.key);

      await page.evaluate(() => {
        const modals = Array.from(document.querySelectorAll('.bottle-modal'));
        modals.forEach((modal) => {
          modal.classList.remove('show');
          if (modal.parentNode) {
            modal.parentNode.removeChild(modal);
          }
        });
      });
      await page.waitForFunction(() => document.querySelectorAll('.bottle-modal').length === 0);
    }

    await page.reload();
    await page.waitForLoadState('networkidle');
    for (const category of customCategories) {
      await page.waitForFunction((targetCategory) => {
        const target = document.querySelector(`.bottles-container .bottle-item[data-type="${targetCategory}"] .bottle-percentage`);
        if (!target) {
          return false;
        }
        const value = parseInt((target.textContent || '0').replace('%', ''), 10);
        return Number.isFinite(value) && value > 0;
      }, category.key);
    }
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
