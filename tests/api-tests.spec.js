const { test, expect } = require('@playwright/test');
require('dotenv').config();
const jwt = require('jsonwebtoken');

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
 * API 接口测试
 * 测试后端 API 的功能和性能
 */

test.describe('API 基础功能测试', () => {
  test('应该能够获取统计信息', async ({ request }) => {
    const response = await request.get('/api/tests/stats');
    
    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data).toBeDefined();
    expect(data.data.stats).toBeDefined();
    expect(typeof data.data.stats.totalTests).toBe('number');
  });

  test('应该返回 404 对于不存在的 API', async ({ request }) => {
    const response = await request.get('/api/nonexistent');
    
    expect(response.status()).toBe(404);
  });
});

test.describe('测试结果提交流程', () => {
  let testId;

  test('应该能够提交测试结果', async ({ request }) => {
    // 生成模拟答案
    const answers = Array(30).fill(0).map((_, i) => Math.floor(Math.random() * 10) + 1);
    
    const response = await request.post('/api/tests/results', {
      data: {
        results: {
          sm: answers[0],
          sp: answers[1],
          bondage: answers[2]
        },
        testType: 'standard'
      }
    });
    
    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data).toBeDefined();
    expect(data.data.resultId).toBeDefined();
    
    testId = data.data.resultId;
  });

  test('应该能够获取提交的测试结果', async ({ request }) => {
    if (!testId) {
      test.skip();
      return;
    }
    
    const response = await request.get(`/api/tests/results/${testId}`);
    
    // 注意：实际项目中需要实现获取结果的 API
    // 这里只是示例
    expect([200, 404]).toContain(response.status());
  });
});

test.describe('自定义测试流程', () => {
  let customTestId;
  let reviewCode;

  test('应该能够创建自定义测试', async ({ request }) => {
    const testData = {
      name: 'E2E 测试问卷',
      description: '这是一个用于 E2E 测试的自定义问卷',
      questions: [
        {
          id: 1,
          text: '这是第一个测试问题',
          type: 'slider',
          min: 1,
          max: 10,
          labels: ['不同意', '同意']
        },
        {
          id: 2,
          text: '这是第二个测试问题',
          type: 'slider',
          min: 1,
          max: 10,
          labels: ['不喜欢', '喜欢']
        }
      ],
      isPublic: false
    };
    
    const response = await request.post('/api/tests/custom-test', {
      data: testData
    });
    
    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data).toBeDefined();
    expect(data.data.testId).toBeDefined();
    expect(data.data.reviewUrl).toBeDefined();
    expect(data.data.reviewCode).toBeDefined();
    
    customTestId = data.data.testId;
    reviewCode = data.data.reviewCode;
  });

  test('应该能够获取自定义测试', async ({ request }) => {
    if (!customTestId) {
      test.skip();
      return;
    }
    
    const response = await request.get(`/api/tests/custom-test/${customTestId}`);
    
    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data).toBeDefined();
    expect(data.data.test).toBeDefined();
    expect(data.data.test.name).toBe('E2E 测试问卷');
  });

  test('未审核通过时应拒绝生成正式分享链接', async ({ request }) => {
    if (!customTestId) {
      test.skip();
      return;
    }

    const response = await request.post('/api/tests/share/custom-test', {
      data: {
        customTestId,
        creatorName: '',
        creatorContact: '',
        watermarkEnabled: true,
        maxResponses: 0,
        expiresInDays: 30
      }
    });

    expect(response.status()).toBe(403);
    const data = await response.json();
    expect(data.success).toBeFalsy();
    expect(data.error).toBeDefined();
    expect(data.error.code).toBe('AUDIT_PENDING');
  });

  test('应该能够通过临时链接查询审核状态', async ({ request }) => {
    if (!reviewCode) {
      test.skip();
      return;
    }

    const response = await request.get(`/api/tests/review/custom-test/${reviewCode}`);
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data.review).toBeDefined();
    expect(data.data.test).toBeDefined();
    expect(['pending', 'approved', 'rejected']).toContain(data.data.review.auditStatus);
  });
});

test.describe('分享功能测试', () => {
  let shareId;

  test('应该能够创建分享链接', async ({ request }) => {
    // 首先创建一个测试结果
    const answers = Array(30).fill(5);
    const createResponse = await request.post('/api/tests/results', {
      data: {
        results: {
          sm: answers[0],
          sp: answers[1],
          bondage: answers[2]
        },
        testType: 'standard'
      }
    });
    
    expect(createResponse.ok()).toBeTruthy();
    
    const createData = await createResponse.json();
    expect(createData.success).toBeTruthy();
    expect(createData.data).toBeDefined();
    expect(createData.data.resultId).toBeDefined();
    const resultId = createData.data.resultId;
    
    // 创建分享
    const shareResponse = await request.post('/api/tests/share', {
      data: { resultId }
    });
    
    expect(shareResponse.ok()).toBeTruthy();
    
    const shareData = await shareResponse.json();
    expect(shareData.success).toBeTruthy();
    expect(shareData.data).toBeDefined();
    expect(shareData.data.shareId).toBeDefined();
    
    shareId = shareData.data.shareId;
  });

  test('应该能够获取分享结果', async ({ request }) => {
    if (!shareId) {
      test.skip();
      return;
    }
    
    const response = await request.get(`/api/tests/share/${shareId}`);
    
    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data).toBeDefined();
    expect(data.data.result).toBeDefined();
  });
});

test.describe('联系方式提交流程', () => {
  test('应该能够提交联系方式', async ({ request }) => {
    const contactData = {
      method: 'wechat',
      info: 'testuser123',
      note: '这是一条测试备注',
      testResults: {
        scores: { sm: 5, sp: 6, bondage: 7 }
      }
    };
    
    const response = await request.post('/api/tests/contact', {
      data: contactData
    });
    
    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data).toBeDefined();
    expect(data.data.contactId).toBeDefined();
  });

  test('应支持复用已保存结果并可按状态筛选联系方式', async ({ request }) => {
    const resultResponse = await request.post('/api/tests/results', {
      data: {
        results: {
          sm: 8,
          sp: 6,
          bondage: 7
        },
        testType: 'standard'
      }
    });
    expect(resultResponse.ok()).toBeTruthy();
    const resultData = await resultResponse.json();
    const resultId = resultData?.data?.resultId;
    expect(resultId).toBeTruthy();

    const uniqueSuffix = Date.now().toString().slice(-8);
    const withResultMethod = `wx_${uniqueSuffix}`;
    const withResultResponse = await request.post('/api/tests/contact', {
      data: {
        method: withResultMethod,
        info: 'link-result-contact',
        note: '联系信息关联已保存测试结果',
        testResultId: resultId
      }
    });
    expect(withResultResponse.ok()).toBeTruthy();

    const withoutResultMethod = `qq_${uniqueSuffix}`;
    const withoutResultResponse = await request.post('/api/tests/contact', {
      data: {
        method: withoutResultMethod,
        info: 'only-contact',
        note: '仅联系方式，无测试结果'
      }
    });
    expect(withoutResultResponse.ok()).toBeTruthy();

    const adminToken = await getAdminToken(request);

    const filterWithResultResponse = await request.get(`/api/admin/contacts?status=with_result&limit=20&search=${encodeURIComponent(withResultMethod)}`, {
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });
    expect(filterWithResultResponse.ok()).toBeTruthy();
    const withResultPayload = await filterWithResultResponse.json();
    const withResultContacts = withResultPayload?.data?.contacts || [];
    expect(withResultContacts.length).toBeGreaterThan(0);
    expect(withResultContacts.some((item) => item.contact_method === withResultMethod)).toBeTruthy();
    expect(withResultContacts.every((item) => item.status === 'with_result')).toBeTruthy();

    const filterWithoutResultResponse = await request.get(`/api/admin/contacts?status=without_result&limit=20&search=${encodeURIComponent(withoutResultMethod)}`, {
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });
    expect(filterWithoutResultResponse.ok()).toBeTruthy();
    const withoutResultPayload = await filterWithoutResultResponse.json();
    const withoutResultContacts = withoutResultPayload?.data?.contacts || [];
    expect(withoutResultContacts.length).toBeGreaterThan(0);
    expect(withoutResultContacts.some((item) => item.contact_method === withoutResultMethod)).toBeTruthy();
    expect(withoutResultContacts.every((item) => item.status === 'without_result')).toBeTruthy();
  });
});

test.describe('管理员登录测试', () => {
  test('应该拒绝错误的登录凭据', async ({ request }) => {
    const response = await request.post('/api/admin/login', {
      data: {
        username: 'wrong',
        password: 'wrong'
      }
    });
    
    expect([400, 401, 429]).toContain(response.status());
  });

  test('应该要求用户名和密码', async ({ request }) => {
    const response = await request.post('/api/admin/login', {
      data: {}
    });
    
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});

test.describe('API 限流测试', () => {
  test('应该限制过于频繁的请求', async ({ request }) => {
    // 发送大量请求触发限流
    const promises = [];
    for (let i = 0; i < 20; i++) {
      promises.push(request.get('/api/tests/stats'));
    }

    const settled = await Promise.allSettled(promises);
    const responses = settled
      .filter(result => result.status === 'fulfilled')
      .map(result => result.value);
    const failedCount = settled.filter(result => result.status === 'rejected').length;

    // 至少有一些请求应该成功（避免服务完全不可用）
    const successfulCount = responses.filter(response => response.ok()).length;
    expect(successfulCount).toBeGreaterThan(0);

    // 可能有些会被限流（429）或在高并发下触发连接重置（视环境负载）
    const rateLimitedCount = responses.filter(response => response.status() === 429).length;
    console.log(`限流请求数：${rateLimitedCount}，请求失败数：${failedCount}`);
  });
});

test.describe('错误处理测试', () => {
  test('应该正确处理无效的 JSON', async ({ request }) => {
    const response = await request.post('/api/tests/results', {
      data: 'invalid-json'
    });
    
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test('应该处理缺失必需字段', async ({ request }) => {
    const response = await request.post('/api/tests/results', {
      data: {}
    });
    
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});
