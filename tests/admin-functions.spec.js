const { test, expect } = require('@playwright/test');
require('dotenv').config();
const jwt = require('jsonwebtoken');

/**
 * 获取管理员JWT，用于调用受保护的管理接口。
 * @param {import('@playwright/test').APIRequestContext} request Playwright APIRequestContext
 * @returns {Promise<string>} 管理员JWT
 */
async function getAdminToken(request) {
  let response = null;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    response = await request.post('/api/admin/login', {
      data: { username: 'admin', password: 'admin123' }
    });
    if (response.ok()) {
      const result = await response.json();
      expect(result?.success).toBeTruthy();
      return result?.data?.token;
    }
    if (response.status() !== 429 || attempt === 5) {
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
  }
  const secret = process.env.JWT_SECRET;
  if (secret) {
    return jwt.sign(
      {
        id: 'ad290797-553c-419f-890f-0608f96ea067',
        username: 'admin',
        role: 'super_admin'
      },
      secret,
      { expiresIn: '1h' }
    );
  }
  expect(response && response.ok()).toBeTruthy();
  return '';
}

/**
 * 通过直接写入localStorage的方式模拟管理员已登录状态。
 * @param {import('@playwright/test').Page} page Playwright Page
 * @param {string} token 管理员JWT
 * @returns {Promise<void>}
 */
async function loginWithToken(page, token) {
  await page.goto('/admin-login.html');
  await page.evaluate((savedToken) => {
    localStorage.setItem('adminToken', savedToken);
  }, token);
}

test.describe('后台管理核心功能', () => {
  let adminToken = '';

  test.beforeAll(async ({ request }) => {
    adminToken = await getAdminToken(request);
  });

  test('登录页应可访问且空提交不会跳转', async ({ page }) => {
    await page.goto('/admin-login.html');
    await expect(page).toHaveTitle(/Admin|管理员/);
    await expect(page.locator('#username')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await page.click('#loginBtn');
    await expect(page).toHaveURL(/admin-login\.html/);
  });

  test('管理员页面保持简体中文且不受用户语言切换影响', async ({ page }) => {
    await loginWithToken(page, adminToken);
    await page.evaluate(() => {
      localStorage.setItem('bdsm_test_language', 'en-US');
    });
    await page.goto('/admin-dashboard.html');
    await expect(page).toHaveTitle(/管理员仪表板/);
    await expect(page.locator('h3.admin-action-title').first()).toHaveText('题库管理');
    await expect(page.locator('#btnManageQuestions')).toHaveText('管理题库');
  });

  test('仪表盘快捷按钮与导出弹窗可用', async ({ page }) => {
    await loginWithToken(page, adminToken);
    await page.goto('/admin-dashboard.html');
    await expect(page.locator('#statsGrid')).toBeVisible();
    await page.click('#btnExportData');
    await expect(page.locator('#exportModal')).toHaveClass(/show/);
    await page.locator('#exportModal.show .modal-close').click();
    await expect(page.locator('#exportModal')).not.toHaveClass(/show/);
    await page.click('#btnManageQuestions');
    await expect(page).toHaveURL(/admin-questions\.html/);
    await page.goto('/admin-dashboard.html');
    await page.click('#btnManageBottles');
    await expect(page).toHaveURL(/admin-bottles\.html/);
    await page.goto('/admin-dashboard.html');
    await page.click('#btnManageUsers');
    await expect(page).toHaveURL(/admin-users\.html/);
  });

  test('后台关键按钮冒烟：逐页点击并断言可见与可交互', async ({ page, request }) => {
    await loginWithToken(page, adminToken);

    await page.goto('/admin-dashboard.html');
    await expect(page.locator('#btnManageQuestions')).toBeVisible();
    await expect(page.locator('#btnManageBottles')).toBeVisible();
    await expect(page.locator('#btnManageUsers')).toBeVisible();
    await expect(page.locator('#btnExportData')).toBeEnabled();
    await page.click('#btnExportData');
    await expect(page.locator('#exportModal')).toHaveClass(/show/);
    await page.click('#exportCancelBtn');
    await expect(page.locator('#exportModal')).not.toHaveClass(/show/);

    await page.click('#btnManageQuestions');
    await expect(page).toHaveURL(/admin-questions\.html/);
    await expect(page.locator('#addQuestionBtn')).toBeEnabled();
    await page.click('#addQuestionBtn');
    await expect(page.locator('#questionModal')).toHaveClass(/show/);
    await page.click('#questionModalCancelBtn');
    await expect(page.locator('#questionModal')).not.toHaveClass(/show/);
    await expect(page.locator('#showImportBtn')).toBeEnabled();
    await page.click('#showImportBtn');
    await expect(page.locator('#importModal')).toHaveClass(/show/);
    await page.click('#importModalCancelBtn');
    await expect(page.locator('#importModal')).not.toHaveClass(/show/);

    const categoriesResponse = await request.get('/api/admin/categories', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    expect(categoriesResponse.ok()).toBeTruthy();
    const categoriesData = await categoriesResponse.json();
    const categoryId = categoriesData?.data?.categories?.[0]?.id;
    expect(categoryId).toBeTruthy();

    const smokeQuestionText = `Playwright 按钮冒烟 ${Date.now()}`;
    const createResponse = await request.post('/api/admin/questions', {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        question_text: smokeQuestionText,
        category: categoryId,
        difficulty: 'easy',
        tags: 'smoke'
      }
    });
    expect(createResponse.ok()).toBeTruthy();
    const createData = await createResponse.json();
    const questionId = createData?.data?.question?.id;
    expect(questionId).toBeTruthy();

    await page.fill('#searchInput', questionId);
    await page.waitForTimeout(600);
    const row = page.locator('#questionsTableBody tr').filter({ hasText: smokeQuestionText }).first();
    await expect(row).toBeVisible();
    await page.evaluate(() => {
      window.__smokeConfirmMessage = '';
      window.confirm = (message) => {
        window.__smokeConfirmMessage = message;
        return false;
      };
    });
    await row.locator('button.admin-action-btn.delete').click();
    const confirmMessage = await page.evaluate(() => window.__smokeConfirmMessage || '');
    expect(confirmMessage).toContain('确定要删除这个题目');
    await expect(row).toBeVisible();

    let cleanupOk = false;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        const cleanupResponse = await request.delete(`/api/admin/questions/${questionId}`, {
          headers: { Authorization: `Bearer ${adminToken}` }
        });
        if (cleanupResponse.ok() || cleanupResponse.status() === 404) {
          cleanupOk = true;
          break;
        }
      } catch (error) {
        if (attempt === 3) {
          throw error;
        }
      }
      await page.waitForTimeout(500 * attempt);
    }
    expect(cleanupOk).toBeTruthy();

    await page.goto('/admin-bottles.html');
    await expect(page.locator('#addCategoryBtn')).toBeEnabled();
    await page.click('#addCategoryBtn');
    await expect(page.locator('#categoryModal')).toHaveClass(/show/);
    await page.click('#cancelCategoryBtn');
    await expect(page.locator('#categoryModal')).not.toHaveClass(/show/);
    await page.click('.admin-tab[data-tab="subitems"]');
    await expect(page.locator('#subitemsPanel')).toHaveClass(/active/);
    await expect(page.locator('#addSubItemBtn')).toBeEnabled();
    await page.click('#addSubItemBtn');
    await expect(page.locator('#subItemModal')).toHaveClass(/show/);
    await page.click('#cancelSubItemBtn');
    await expect(page.locator('#subItemModal')).not.toHaveClass(/show/);

    await page.goto('/admin-users.html');
    await page.click('.admin-tab[data-tab="contacts"]');
    await expect(page.locator('#contactsPanel')).toHaveClass(/active/);
    await page.click('button[data-action="change-password"]');
    await expect(page.locator('#changePasswordModal')).toHaveClass(/show/);
    await page.click('button[data-action="close-change-password"]');
    await expect(page.locator('#changePasswordModal')).not.toHaveClass(/show/);
    await page.click('.admin-tab[data-tab="customQa"]');
    await expect(page.locator('#customQaPanel')).toHaveClass(/active/);
    await page.evaluate(() => {
      window.__smokeAlertMessage = '';
      window.alert = (message) => {
        window.__smokeAlertMessage = message;
      };
    });
    await page.click('button[data-action="custom-test-batch-delete"]');
    const alertMessage = await page.evaluate(() => window.__smokeAlertMessage || '');
    expect(alertMessage).toContain('请先勾选要删除的测试');
  });

  test('题库页面编辑按钮可打开编辑弹窗', async ({ page, request }) => {
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.log('[browser console error]', msg.text());
      }
    });
    page.on('pageerror', (err) => {
      console.log('[pageerror]', err.message);
    });
    page.on('dialog', async (dialog) => {
      await dialog.dismiss();
    });
    await loginWithToken(page, adminToken);
    const categoriesResponse = await request.get('/api/admin/categories', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    expect(categoriesResponse.ok()).toBeTruthy();
    const categoriesData = await categoriesResponse.json();
    const categoryId = categoriesData?.data?.categories?.[0]?.id;
    expect(categoryId).toBeTruthy();

    const newQuestionText = `Playwright 编辑测试 ${Date.now()}`;
    const createResponse = await request.post('/api/admin/questions', {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        question_text: newQuestionText,
        category: categoryId,
        difficulty: 'medium',
        tags: 'e2e'
      }
    });
    expect(createResponse.ok()).toBeTruthy();
    const createData = await createResponse.json();
    const questionId = createData?.data?.question?.id;
    expect(questionId).toBeTruthy();

    await page.goto('/admin-questions.html');
    await page.fill('#searchInput', questionId);
    await page.waitForTimeout(600);
    await page.waitForLoadState('networkidle');
    const row = page.locator('#questionsTableBody tr').filter({ hasText: newQuestionText }).first();
    await expect(row).toBeVisible();
    await row.locator('button.admin-action-btn.edit').click();
    await expect(page.locator('#questionModal')).toHaveClass(/show/);
    await expect(page.locator('#questionText')).toHaveValue(newQuestionText);

    let deleteOk = false;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        const deleteResponse = await request.delete(`/api/admin/questions/${questionId}`, {
          headers: { Authorization: `Bearer ${adminToken}` }
        });
        if (deleteResponse.ok() || deleteResponse.status() === 404) {
          deleteOk = true;
          break;
        }
      } catch (error) {
        if (attempt === 3) {
          throw error;
        }
      }
      await page.waitForTimeout(500 * attempt);
    }
    expect(deleteOk).toBeTruthy();
  });

  test('瓶子管理和用户管理关键按钮可用', async ({ page }) => {
    await loginWithToken(page, adminToken);
    await page.goto('/admin-bottles.html');
    await expect(page.locator('#categoriesGrid')).toBeVisible();
    await page.click('#addCategoryBtn');
    await expect(page.locator('#categoryModal')).toHaveClass(/show/);
    await page.click('#cancelCategoryBtn');
    await expect(page.locator('#categoryModal')).not.toHaveClass(/show/);
    await page.click('.admin-tab[data-tab="subitems"]');
    await expect(page.locator('#subitemsPanel')).toHaveClass(/active/);

    await page.goto('/admin-users.html');
    await expect(page.locator('#testResultsPanel')).toHaveClass(/active/);
    await page.click('.admin-tab[data-tab="contacts"]');
    await expect(page.locator('#contactsPanel')).toHaveClass(/active/);
    await page.click('button[data-action="change-password"]');
    await expect(page.locator('#changePasswordModal')).toHaveClass(/show/);
  });

  test('所有删除操作都会触发二次确认', async ({ page }) => {
    await loginWithToken(page, adminToken);

    await page.goto('/admin-questions.html');
    const questionConfirmMessage = await page.evaluate(async () => {
      let capturedMessage = '';
      const manager = window.questionManager;
      manager.confirmDelete = (message) => {
        capturedMessage = message;
        return false;
      };
      await manager.deleteQuestion('mock-question-id');
      return capturedMessage;
    });
    expect(questionConfirmMessage).toContain('确定要删除这个题目');

    await page.goto('/admin-bottles.html');
    const bottleConfirmMessages = await page.evaluate(async () => {
      const messages = [];
      const manager = window.bottleManager;
      manager.confirmDelete = (message) => {
        messages.push(message);
        return false;
      };
      await manager.deleteCategory('mock-category-id');
      await manager.deleteSubItem('mock-sub-item-id');
      return messages;
    });
    expect(bottleConfirmMessages).toHaveLength(2);
    expect(bottleConfirmMessages[0]).toContain('确定要删除这个瓶子类别');
    expect(bottleConfirmMessages[1]).toContain('确定要删除这个子项');

    await page.goto('/admin-users.html');
    const userConfirmMessages = await page.evaluate(async () => {
      const messages = [];
      const manager = window.userDataManager;
      manager.confirmDelete = (message) => {
        messages.push(message);
        return false;
      };
      await manager.deleteCustomTest('mock-custom-test-id');
      await manager.deleteResponse('mock-response-id');
      await manager.deleteTestResult('mock-result-id');
      await manager.deleteContact('mock-contact-id');
      return messages;
    });
    expect(userConfirmMessages).toHaveLength(4);
    expect(userConfirmMessages[0]).toContain('确定要删除此测试');
    expect(userConfirmMessages[1]).toContain('确定要删除此回答记录');
    expect(userConfirmMessages[2]).toContain('确定要删除此测试结果');
    expect(userConfirmMessages[3]).toContain('确定要删除此联系方式');
  });

  test('题库删除按钮在二次确认前不会发起删除请求', async ({ page }) => {
    await loginWithToken(page, adminToken);
    await page.goto('/admin-questions.html');

    const result = await page.evaluate(async () => {
      const manager = window.questionManager;
      const tableBody = document.getElementById('questionsTableBody');
      tableBody.innerHTML = `
        <tr>
          <td>
            <button class="admin-action-btn delete" type="button" data-action="delete-question" data-question-id="mock-question-id">
              删除
            </button>
          </td>
        </tr>
      `;

      let confirmCallCount = 0;
      let resolveSecondConfirm = null;
      manager.requestDeleteConfirmation = () => {
        confirmCallCount += 1;
        if (confirmCallCount === 1) {
          return Promise.resolve(true);
        }
        return new Promise((resolve) => {
          resolveSecondConfirm = resolve;
        });
      };

      let deleteRequestCount = 0;
      const originalFetch = window.fetch;
      window.fetch = (input, init = {}) => {
        const url = String(input || '');
        if (url.includes('/api/admin/questions/mock-question-id') && init.method === 'DELETE') {
          deleteRequestCount += 1;
        }
        return Promise.resolve(new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }));
      };

      tableBody.querySelector('button[data-action="delete-question"]').click();
      await new Promise((resolve) => setTimeout(resolve, 0));
      const requestCountBeforeSecondConfirm = deleteRequestCount;

      if (resolveSecondConfirm) {
        resolveSecondConfirm(false);
      }
      await new Promise((resolve) => setTimeout(resolve, 0));
      const requestCountAfterSecondConfirmCancel = deleteRequestCount;

      window.fetch = originalFetch;
      return {
        confirmCallCount,
        requestCountBeforeSecondConfirm,
        requestCountAfterSecondConfirmCancel
      };
    });

    expect(result.confirmCallCount).toBe(2);
    expect(result.requestCountBeforeSecondConfirm).toBe(0);
    expect(result.requestCountAfterSecondConfirmCancel).toBe(0);
  });

  test('用户管理三类批量删除在未勾选时会提示', async ({ page }) => {
    await loginWithToken(page, adminToken);
    await page.goto('/admin-users.html');

    const messages = await page.evaluate(async () => {
      const manager = window.userDataManager;
      const capturedMessages = [];
      manager.showError = (message) => {
        capturedMessages.push(message);
      };
      await manager.batchDeleteTestResults();
      await manager.batchDeleteContacts();
      await manager.batchDeleteSubItemRatings();
      return capturedMessages;
    });

    expect(messages).toContain('请先勾选要删除的测试结果');
    expect(messages).toContain('请先勾选要删除的联系方式');
    expect(messages).toContain('请先勾选要删除的子项评分');
  });

  test('自定义测试点击查看后应加载问题与回答区域', async ({ page }) => {
    await loginWithToken(page, adminToken);
    await page.goto('/admin-users.html');
    await page.click('.admin-tab[data-tab="customQa"]');
    await expect(page.locator('#customQaPanel')).toHaveClass(/active/);

    const mockTestId = `mock-view-${Date.now()}`;
    await page.evaluate((testId) => {
      const manager = window.userDataManager;
      const originalSelectCustomTest = manager.selectCustomTest.bind(manager);
      window.__viewClickedTestId = '';
      manager.selectCustomTest = async (selectedTestId, actionButton) => {
        window.__viewClickedTestId = selectedTestId;
        return originalSelectCustomTest(selectedTestId, actionButton);
      };
      const tbody = document.getElementById('customTestsTableBody');
      tbody.innerHTML = `
        <tr class="custom-test-row" data-test-id="${testId}">
          <td><input type="checkbox" class="custom-test-checkbox" value="${testId}"></td>
          <td><span class="admin-user-id">${testId}</span></td>
          <td>查看按钮测试</td>
          <td>1</td>
          <td>0</td>
          <td>0</td>
          <td><span class="audit-status-badge pending">待审核</span></td>
          <td>${new Date().toLocaleString('zh-CN')}</td>
          <td><button class="admin-action-btn view" type="button" data-action="custom-test-view" data-test-id="${testId}">查看</button></td>
        </tr>
      `;
    }, mockTestId);

    const targetRow = page.locator(`#customTestsTableBody tr.custom-test-row[data-test-id="${mockTestId}"]`);
    await expect(targetRow).toBeVisible();
    await targetRow.locator('button[data-action="custom-test-view"]').click();

    await expect.poll(async () => {
      return page.evaluate(() => window.__viewClickedTestId || '');
    }).toBe(mockTestId);
    await expect(targetRow).toHaveClass(/is-active/);
    await expect(page.locator('#customQuestionsList')).toContainText(/正在加载问题|加载问题失败|暂无问题/);
  });

  test('自定义问答审核按钮确认文案不应出现删除提示', async ({ page }) => {
    await loginWithToken(page, adminToken);
    await page.goto('/admin-users.html');

    const messages = await page.evaluate(async () => {
      const manager = window.userDataManager;
      const capturedMessages = [];
      manager.requestDeleteConfirmation = (message) => {
        capturedMessages.push(message);
        return Promise.resolve(false);
      };
      await manager.updateCustomTestAuditStatus('mock-custom-test-id', 'approved');
      await manager.updateCustomResponseAuditStatus('mock-response-id', 'rejected');
      return capturedMessages;
    });

    expect(messages[0]).toContain('确定要通过该自定义测试吗');
    expect(messages[1]).toContain('确定要驳回该回答吗');
    expect(messages[0]).not.toContain('删除');
    expect(messages[1]).not.toContain('删除');
  });

  test('自定义问答审核状态控制分享与回答审核接口可用', async ({ request }) => {
    const testData = {
      name: `审核流程测试-${Date.now()}`,
      description: '用于验证自定义问答审核流程',
      questions: [
        {
          id: 1,
          text: '你是否喜欢结构化测试？',
          type: 'slider',
          min: 1,
          max: 10,
          labels: ['否', '是']
        }
      ],
      isPublic: true
    };

    const createCustomTestResponse = await request.post('/api/tests/custom-test', {
      data: testData
    });
    expect(createCustomTestResponse.ok()).toBeTruthy();
    const createCustomTestData = await createCustomTestResponse.json();
    const customTestId = createCustomTestData?.data?.testId;
    expect(customTestId).toBeTruthy();

    const shareBeforeAuditResponse = await request.post('/api/tests/share/custom-test', {
      data: { customTestId }
    });
    expect(shareBeforeAuditResponse.status()).toBe(403);

    const approveTestResponse = await request.put(`/api/admin/custom-tests/${customTestId}/audit`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: { auditStatus: 'approved' }
    });
    expect(approveTestResponse.ok()).toBeTruthy();

    const createShareResponse = await request.post('/api/tests/share/custom-test', {
      data: { customTestId }
    });
    expect(createShareResponse.ok()).toBeTruthy();
    const createShareData = await createShareResponse.json();
    const shareCode = createShareData?.data?.shareCode || createShareData?.shareCode;
    expect(shareCode).toBeTruthy();

    const submitResponse = await request.post(`/api/tests/share/custom-test/${shareCode}/respond`, {
      data: {
        answers: { q1: 8 },
        completionTime: 15
      }
    });
    expect(submitResponse.ok()).toBeTruthy();
    const submitData = await submitResponse.json();
    const responseId = submitData?.data?.responseId || submitData?.responseId;
    expect(responseId).toBeTruthy();

    const rejectResponse = await request.put(`/api/admin/custom-responses/${responseId}/audit`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: { auditStatus: 'rejected' }
    });
    expect(rejectResponse.ok()).toBeTruthy();
  });

  test('所有后台页面退出登录都需要二次确认', async ({ page }) => {
    await loginWithToken(page, adminToken);
    const pages = [
      '/admin-dashboard.html',
      '/admin-questions.html',
      '/admin-bottles.html',
      '/admin-users.html'
    ];
    for (const pagePath of pages) {
      await page.goto(pagePath);
      const result = await page.evaluate(async () => {
        const capturedMessages = [];
        let confirmCallCount = 0;
        const originalConfirm = window.confirm;
        window.confirm = (message) => {
          confirmCallCount += 1;
          capturedMessages.push(message);
          return confirmCallCount === 1;
        };
        await logout();
        window.confirm = originalConfirm;
        return {
          confirmCallCount,
          capturedMessages,
          hasToken: Boolean(localStorage.getItem('adminToken'))
        };
      });
      expect(result.confirmCallCount).toBe(2);
      expect(result.capturedMessages[0]).toContain('确定要退出登录吗？');
      expect(result.capturedMessages[1]).toContain('请再次确认退出登录');
      expect(result.hasToken).toBeTruthy();
    }
  });
});
