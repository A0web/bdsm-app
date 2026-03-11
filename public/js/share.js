// 全局变量
let shareCode = '';
let pageMode = 'share';
let shareData = null;
let reviewData = null;
let testData = null;
let answers = {};
let startTime = null;
let responseTokenKey = '';
let responseIdKey = '';

function tr(key, defaultText) {
    if (typeof i18n !== 'undefined' && typeof i18n.t === 'function') {
        return i18n.t(key) || defaultText;
    }
    return defaultText;
}

async function resolveFirstAvailableContactQr(candidates) {
    for (const candidate of candidates) {
        const available = await new Promise((resolve) => {
            const image = new Image();
            image.onload = () => resolve(true);
            image.onerror = () => resolve(false);
            image.src = candidate;
        });
        if (available) {
            return candidate;
        }
    }
    return '';
}

async function optimizeContactQrDisplay() {
    const qrImages = Array.from(document.querySelectorAll('.qr-code[data-contact-platform]'));
    if (!qrImages.length) {
        return;
    }
    const sourcesMap = {
        wechat: ['/contacts/wechat.png', '/contacts/wechat.jpg', '/assets/qr/wechat.png', '/assets/qr/wechat.jpg', '/assets/qr/wechat.svg'],
        qq: ['/contacts/qq.png', '/contacts/qq.jpg', '/assets/qr/qq.png', '/assets/qr/qq.jpg', '/assets/qr/qq.svg'],
        telegram: ['/contacts/telegram.png', '/contacts/telegram.jpg', '/assets/qr/telegram.png', '/assets/qr/telegram.jpg', '/assets/qr/telegram.svg']
    };
    const tasks = qrImages.map(async (qrImage) => {
        const platform = qrImage.dataset.contactPlatform;
        const qrItem = qrImage.closest('.qr-item');
        const candidates = sourcesMap[platform] || [];
        if (qrItem) {
            qrItem.classList.remove('qr-item-unavailable');
            qrItem.classList.add('qr-item-loading');
        }
        const source = await resolveFirstAvailableContactQr(candidates);
        if (source) {
            qrImage.src = source;
            qrImage.removeAttribute('title');
            if (qrItem) {
                qrItem.classList.remove('qr-item-unavailable');
            }
        } else {
            qrImage.removeAttribute('src');
            qrImage.title = '二维码未配置';
            if (qrItem) {
                qrItem.classList.add('qr-item-unavailable');
            }
        }
        if (qrItem) {
            qrItem.classList.remove('qr-item-loading');
        }
    });
    await Promise.all(tasks);
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', async () => {
    const accessContext = resolveAccessContext();
    shareCode = accessContext.code;
    pageMode = accessContext.mode;

    if (!shareCode) {
        showError('invalid_share', pageMode === 'review'
            ? tr('review_link_invalid', '临时链接无效')
            : tr('invalid_share_link_text', '分享链接无效'));
        return;
    }
    if (pageMode === 'share') {
        responseTokenKey = `share_response_token_${shareCode}`;
        responseIdKey = `share_response_id_${shareCode}`;
    }

    // 设置事件委托
    setupEventDelegation();

    // 绑定静态按钮事件
    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn && pageMode === 'share') {
        submitBtn.addEventListener('click', submitAnswers);
    }

    const submitContactBtn = document.getElementById('submitContactBtn');
    if (submitContactBtn && pageMode === 'share') {
        submitContactBtn.addEventListener('click', submitResponderContact);
    }

    const skipBtn = document.getElementById('skipContactBtn');
    if (skipBtn && pageMode === 'share') {
        skipBtn.addEventListener('click', skipResponderContact);
    }

    // 加载分享数据
    await loadShareData();
});

function resolveAccessContext() {
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    let mode = 'share';
    let code = '';

    if (pathParts[0] === 'share' && pathParts.length >= 2) {
        code = pathParts[1];
        mode = 'share';
    } else if (pathParts[0] === 'review' && pathParts.length >= 2) {
        code = pathParts[1];
        mode = 'review';
    } else if (pathParts.length > 0 && pathParts[pathParts.length - 1] !== 'share.html') {
        code = pathParts[pathParts.length - 1];
    }

    if (!code) {
        const params = new URLSearchParams(window.location.search);
        code = params.get('shareCode')
            || params.get('reviewCode')
            || params.get('code')
            || params.get('share')
            || params.get('review')
            || '';
    }

    if (code && !pathParts[0]) {
        const params = new URLSearchParams(window.location.search);
        if (params.get('reviewCode') || params.get('review')) {
            mode = 'review';
        }
    }

    return { mode, code };
}

// 设置事件委托
function setupEventDelegation() {
    const container = document.getElementById('questionsContainer');
    if (!container) return;

    // 处理输入事件 (Slider, Textarea)
    container.addEventListener('input', function(e) {
        if (e.target.classList.contains('share-slider')) {
            // id: input-{questionId}
            const questionId = e.target.id.replace('input-', '');
            updateSliderValue(questionId, e.target.value);
        } else if (e.target.classList.contains('share-textarea')) {
            // id: input-{questionId}
            const questionId = e.target.id.replace('input-', '');
            updateTextAnswer(questionId, e.target.value);
        }
    });

    // 处理点击事件 (YesNo, Scale)
    container.addEventListener('click', function(e) {
        // YesNo 按钮
        if (e.target.classList.contains('yesno-btn')) {
            // id: yes-{questionId} or no-{questionId}
            const isYes = e.target.id.startsWith('yes-');
            const questionId = e.target.id.replace(isYes ? 'yes-' : 'no-', '');
            selectYesNo(questionId, isYes);
        }
        
        // Scale 按钮
        if (e.target.classList.contains('scale-btn')) {
            // id: scale-{questionId}-{value}
            const parts = e.target.id.split('-');
            if (parts.length === 3) {
                const questionId = parts[1];
                const value = parseInt(parts[2]);
                selectScale(questionId, value);
            }
        }
    });
}

// 加载分享数据
async function loadShareData() {
    try {
        const endpoint = pageMode === 'review'
            ? `/api/tests/review/custom-test/${shareCode}`
            : `/api/tests/share/custom-test/${shareCode}`;
        const response = await fetch(endpoint);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || errorData.error?.message || '加载失败');
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || '加载失败');
        }

        shareData = data.data?.share || data.share || null;
        reviewData = data.data?.review || data.review || null;
        testData = data.data?.test || data.test;

        if (pageMode === 'review') {
            renderReviewPage();
        } else {
            renderSharePage();
        }

    } catch (error) {
        console.error('加载分享数据失败:', error);
        showError('load_failed', error.message);
    }
}

function getReviewStatusText(status) {
    if (status === 'approved') {
        return tr('review_status_approved', '审核通过');
    }
    if (status === 'rejected') {
        return tr('review_status_rejected', '审核驳回');
    }
    return tr('review_status_pending', '内容审核中');
}

function hideReviewIrrelevantBlocks() {
    const qrSection = document.querySelector('.qr-section');
    const submitSection = document.querySelector('.submit-section');
    const contactSection = document.querySelector('.contact-section');
    const contactForm = document.getElementById('contactFormContainer');
    if (qrSection) qrSection.style.display = 'none';
    if (submitSection) submitSection.style.display = 'none';
    if (contactSection) contactSection.style.display = 'none';
    if (contactForm) contactForm.classList.add('hidden');
}

function buildReviewNotice(auditStatus, shareUrl) {
    const statusText = getReviewStatusText(auditStatus);
    const notice = document.createElement('div');
    notice.className = 'question-card';
    let html = `
        <div class="question-text" style="font-size:1.1rem;font-weight:600;">${statusText}</div>
        <div style="margin-top:10px;color:var(--text-secondary);line-height:1.7;">
            ${tr('review_notice_keep_link', '请先保存当前临时链接，后续查看审核进度和驳回修改都在此页面完成。')}
        </div>
    `;
    if (auditStatus === 'approved') {
        html += `<div style="margin-top:12px;color:var(--success-color, #16a34a);">${tr('review_notice_approved', '当前内容已可生成正式分享链接。')}</div>`;
        if (shareUrl) {
            html += `<div style="margin-top:12px;">${tr('review_notice_official_link_label', '正式分享链接')}：<a href="${shareUrl}" target="_blank" rel="noopener noreferrer">${shareUrl}</a></div>`;
        }
    } else if (auditStatus === 'rejected') {
        html += `<div style="margin-top:12px;color:#f59e0b;">${tr('review_notice_rejected', '已驳回，可在下方修改后重新提交审核，当前页面不可作答。')}</div>`;
    } else {
        html += `<div style="margin-top:12px;color:#60a5fa;">${tr('review_notice_pending', '审核通过后将展示正式可作答分享链接。')}</div>`;
    }
    notice.innerHTML = html;
    return notice;
}

function renderReviewReadonly(container) {
    const questions = testData.questions || [];
    questions.forEach((question, index) => {
        const card = document.createElement('div');
        card.className = 'question-card';
        card.innerHTML = `
            <div class="question-number">${index + 1}</div>
            <div class="question-text">${getLocalizedText(question.text)}</div>
        `;
        container.appendChild(card);
    });
}

function renderReviewEditable(container) {
    const editor = document.createElement('div');
    editor.className = 'question-card';
    const questions = Array.isArray(testData.questions) ? testData.questions : [];
    const questionInputs = questions.map((question, index) => `
        <div class="form-group" style="margin-bottom: 14px;">
            <label style="display:block;margin-bottom:6px;">${tr('question_num_prefix', '问题 ')}${index + 1}</label>
            <textarea class="form-input review-question-input" data-index="${index}" style="min-height:90px;width:100%;">${getLocalizedText(question.text)}</textarea>
        </div>
    `).join('');
    editor.innerHTML = `
        <div class="form-group" style="margin-bottom: 14px;">
            <label style="display:block;margin-bottom:6px;">${tr('test_title', '问卷标题')}</label>
            <input id="reviewNameInput" class="form-input" type="text" maxlength="100" value="${testData.name || ''}">
        </div>
        <div class="form-group" style="margin-bottom: 14px;">
            <label style="display:block;margin-bottom:6px;">${tr('test_description', '问卷说明')}</label>
            <textarea id="reviewDescriptionInput" class="form-input" style="min-height:100px;width:100%;">${testData.description || ''}</textarea>
        </div>
        ${questionInputs}
        <div style="margin-top: 16px;">
            <button id="reviewResubmitBtn" class="submit-btn">${tr('review_resubmit_button', '重新提交审核')}</button>
        </div>
    `;
    container.appendChild(editor);
    const resubmitBtn = document.getElementById('reviewResubmitBtn');
    if (resubmitBtn) {
        resubmitBtn.addEventListener('click', submitReviewResubmit);
    }
}

async function submitReviewResubmit() {
    const btn = document.getElementById('reviewResubmitBtn');
    if (btn) {
        btn.disabled = true;
        btn.textContent = tr('submitting', '提交中...');
    }
    try {
        const name = document.getElementById('reviewNameInput')?.value.trim() || '';
        const description = document.getElementById('reviewDescriptionInput')?.value.trim() || '';
        const questionTextInputs = Array.from(document.querySelectorAll('.review-question-input'));
        const existingQuestions = Array.isArray(testData.questions) ? testData.questions : [];
        const updatedQuestions = questionTextInputs.map((input, index) => ({
            ...existingQuestions[index],
            text: buildLocalizedQuestionText(input.value.trim())
        }));
        if (!name || !description || updatedQuestions.some((question) => !getLocalizedText(question.text).trim())) {
            throw new Error(tr('review_fill_all_required', '请完整填写标题、描述与所有问题'));
        }
        const response = await fetch(`/api/tests/review/custom-test/${shareCode}/resubmit`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name,
                description,
                questions: updatedQuestions
            })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) {
            throw new Error(result.message || result.error?.message || tr('review_resubmit_failed', '重新提交失败'));
        }
        alert(tr('review_resubmit_success', '已提交重新审核，请保留此临时链接继续跟踪状态'));
        await loadShareData();
    } catch (error) {
        alert(error.message || tr('review_resubmit_failed', '重新提交失败'));
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = tr('review_resubmit_button', '重新提交审核');
        }
    }
}

async function createOfficialShareLink() {
    try {
        const response = await fetch('/api/tests/share/custom-test', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                customTestId: testData.id,
                creatorName: '',
                creatorContact: '',
                watermarkEnabled: true,
                maxResponses: 0,
                expiresInDays: 30
            })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) {
            throw new Error(result.message || result.error?.message || tr('review_create_official_link_failed', '生成正式分享链接失败'));
        }
        const officialUrl = result.data?.shareUrl || result.shareUrl || '';
        if (!officialUrl) {
            throw new Error(tr('review_create_official_link_failed', '生成正式分享链接失败'));
        }
        let copied = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(officialUrl);
                copied = true;
            } catch (error) {
                copied = false;
            }
        }
        if (!copied) {
            try {
                const tempInput = document.createElement('input');
                tempInput.value = officialUrl;
                document.body.appendChild(tempInput);
                tempInput.select();
                copied = document.execCommand('copy');
                document.body.removeChild(tempInput);
            } catch (error) {
                copied = false;
            }
        }
        alert(copied
            ? `${tr('review_official_link_generated_and_copied', '正式分享链接已生成并复制')}：${officialUrl}`
            : `${tr('review_official_link_generated', '正式分享链接已生成')}：${officialUrl}`);
        window.open(officialUrl, '_blank');
        await loadShareData();
    } catch (error) {
        alert(error.message || tr('review_create_official_link_failed', '生成正式分享链接失败'));
    }
}

function renderReviewPage() {
    const loadingContainer = document.getElementById('loadingContainer');
    const shareContent = document.getElementById('shareContent');
    if (loadingContainer) loadingContainer.classList.add('hidden');
    if (shareContent) shareContent.classList.remove('hidden');
    hideReviewIrrelevantBlocks();

    const titleEl = document.getElementById('testTitle');
    const descEl = document.getElementById('testDescription');
    const creatorEl = document.getElementById('creatorName');
    if (titleEl) titleEl.textContent = testData?.name || tr('custom_qa', '自定义问答');
    if (descEl) descEl.textContent = testData?.description || '';
    if (creatorEl) creatorEl.textContent = tr('review_page_readonly_title', '临时审核页面（不可作答）');

    const questionsContainer = document.getElementById('questionsContainer');
    if (!questionsContainer) return;
    questionsContainer.innerHTML = '';

    const auditStatus = reviewData?.auditStatus || testData?.auditStatus || 'pending';
    questionsContainer.appendChild(buildReviewNotice(auditStatus, reviewData?.shareUrl));
    renderReviewReadonly(questionsContainer);
    if (auditStatus === 'rejected' && reviewData?.canEdit) {
        renderReviewEditable(questionsContainer);
    }
    if (auditStatus === 'approved') {
        const actionCard = document.createElement('div');
        actionCard.className = 'question-card';
        actionCard.innerHTML = `
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
                <button id="createOfficialShareBtn" class="submit-btn">${tr('review_create_official_share_button', '生成正式分享链接')}</button>
                ${reviewData?.shareUrl ? `<button id="openOfficialShareBtn" class="submit-btn" style="background:#1f2937;">${tr('review_open_official_share_button', '打开正式分享页')}</button>` : ''}
            </div>
        `;
        questionsContainer.appendChild(actionCard);
        const createBtn = document.getElementById('createOfficialShareBtn');
        if (createBtn) {
            createBtn.addEventListener('click', createOfficialShareLink);
        }
        const openBtn = document.getElementById('openOfficialShareBtn');
        if (openBtn && reviewData?.shareUrl) {
            openBtn.addEventListener('click', () => window.open(reviewData.shareUrl, '_blank'));
        }
    }
}

// 渲染分享页面
function renderSharePage() {
    // 隐藏加载，显示内容
    const loadingContainer = document.getElementById('loadingContainer');
    const shareContent = document.getElementById('shareContent');
    
    if (loadingContainer) loadingContainer.classList.add('hidden');
    if (shareContent) shareContent.classList.remove('hidden');

    // 设置标题和描述
    const titleEl = document.getElementById('testTitle');
    const descEl = document.getElementById('testDescription');
    if (titleEl) titleEl.textContent = testData.name;
    if (descEl) descEl.textContent = testData.description;

    // 设置创建者信息（仅显示姓名）
    const creatorEl = document.getElementById('creatorName');
    if (creatorEl) {
        if (shareData.creatorName) {
            const createdBy = (typeof i18n !== 'undefined' && i18n.t) ? i18n.t('created_by') : '';
            const createText = (typeof i18n !== 'undefined' && i18n.t) ? i18n.t('create') : '';
            creatorEl.textContent = `${createdBy || ''} ${shareData.creatorName} ${createText || ''}`.trim();
        } else {
            creatorEl.textContent = '';
        }
    }

    // 设置水印 - 强制为Liam且不在前端显示
    if (shareData.watermarkEnabled) {
        // 水印在后端强制设置为'Liam'，前端不显示
        console.log('水印已强制应用: Liam');
    }

    // 生成二维码 (前端生成，带备用方案)
    generateQRCode(shareData.shareUrl);

    // 检查是否已提交
    const submittedId = (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(`shareResponseId:${shareCode}`) : null) 
                     || localStorage.getItem(responseIdKey);
    if (submittedId) {
        handleAlreadySubmitted(submittedId);
    } else {
        // 渲染问题
        renderQuestions();

        // 记录开始时间
        startTime = Date.now();
    }

    // 应用国际化
    if (typeof i18n !== 'undefined' && typeof i18n.applyLanguage === 'function') {
        i18n.applyLanguage();
    }
    optimizeContactQrDisplay();
}

// 处理已提交状态
function handleAlreadySubmitted(responseId) {
    const questionsContainer = document.getElementById('questionsContainer');
    const submitBtn = document.getElementById('submitBtn');
    const t = (key, defaultText) => {
        if (typeof i18n !== 'undefined' && i18n.t) {
            return i18n.t(key) || defaultText;
        }
        return defaultText;
    };
    
    // 隐藏问题和提交按钮
    if (questionsContainer) questionsContainer.style.display = 'none';
    if (submitBtn) {
        submitBtn.style.display = 'none';
        submitBtn.disabled = true; // 确保不可点击
    }

    // 显示联系方式表单
    const contactForm = document.getElementById('contactFormContainer');
    if (contactForm) {
        contactForm.classList.remove('hidden');
        
        // 添加提示消息
        if (!document.getElementById('alreadySubmittedMsg')) {
            const msg = document.createElement('div');
            msg.id = 'alreadySubmittedMsg';
            msg.className = 'already-submitted-msg';
            msg.style.textAlign = 'center';
            msg.style.padding = '20px';
            msg.style.marginBottom = '20px';
            msg.style.backgroundColor = '#f3f4f6';
            msg.style.borderRadius = '8px';
            msg.style.color = '#4b5563';
            
            const title = document.createElement('h3');
            title.style.marginBottom = '8px';
            title.style.color = '#1f2937';
            title.textContent = t('already_submitted', '您已提交过回答');
            
            const desc = document.createElement('p');
            desc.textContent = t('fill_contact_info', '如果您尚未填写联系方式，可以在下方继续填写。');
            
            msg.appendChild(title);
            msg.appendChild(desc);
            
            // 插入到表单卡片顶部
            const card = contactForm.querySelector('.contact-form-card');
            if (card) {
                card.insertBefore(msg, card.firstChild);
            } else {
                contactForm.insertBefore(msg, contactForm.firstChild);
            }
        }
    }
    
    // 恢复状态用于联系方式提交
    window.lastResponseId = responseId;
    if (shareCode) {
        sessionStorage.setItem(`shareResponseId:${shareCode}`, responseId);
    }
}

// 渲染问题列表
function renderQuestions() {
    const container = document.getElementById('questionsContainer');
    if (!container) return;
    
    container.innerHTML = '';

    const questions = testData.questions;

    questions.forEach((question, index) => {
        const card = document.createElement('div');
        card.className = 'question-card';

        const questionHtml = `
            <div class="question-number">${index + 1}</div>
            <div class="question-text">${getLocalizedText(question.text)}</div>
            <div class="question-input" id="question-${question.id}"></div>
        `;

        card.innerHTML = questionHtml;
        container.appendChild(card);

        // 渲染问题输入控件
        renderQuestionInput(question);
    });
}

// 渲染问题输入控件
function renderQuestionInput(question) {
    const container = document.getElementById(`question-${question.id}`);
    if (!container) return;
    
    const questionKey = String(question.id);

    // 注意：这里移除了所有内联事件处理程序 (onclick, oninput)
    // 事件现在通过 setupEventDelegation 中的监听器处理

    if (question.type === 'slider') {
        const min = question.min || 1;
        const max = question.max || 10;
        const value = Math.floor((min + max) / 2) || 5;
        
        container.innerHTML = `
            <div class="slider-wrapper">
                <input type="range" class="share-slider" 
                    id="input-${question.id}"
                    min="${min}" 
                    max="${max}" 
                    value="${value}">
                <div class="slider-labels">
                    <span>${getLocalizedLabel(question.labels, 0) || (typeof i18n !== 'undefined' ? i18n.t('completely_disagree') : '完全不同意')}</span>
                    <span>${getLocalizedLabel(question.labels, 1) || (typeof i18n !== 'undefined' ? i18n.t('completely_agree') : '完全同意')}</span>
                </div>
                <div class="slider-value-display" id="value-${question.id}">
                    ${value}
                </div>
            </div>
        `;
        answers[questionKey] = parseInt(max / 2) || 5;
    } else if (question.type === 'yesno') {
        container.innerHTML = `
            <div class="yesno-options">
                <button class="yesno-btn" id="no-${question.id}">
                    ${getLocalizedLabel(question.labels, 0) || '否'}
                </button>
                <button class="yesno-btn" id="yes-${question.id}">
                    ${getLocalizedLabel(question.labels, 1) || '是'}
                </button>
            </div>
        `;
        answers[questionKey] = null;
    } else if (question.type === 'scale') {
        const scaleOptions = [];
        for (let i = (question.min || 1); i <= (question.max || 5); i++) {
            scaleOptions.push(i);
        }
        container.innerHTML = `
            <div class="scale-options">
                ${scaleOptions.map(num => `
                    <button class="scale-btn" id="scale-${question.id}-${num}">
                        ${num}
                    </button>
                `).join('')}
            </div>
        `;
        answers[questionKey] = null;
    } else if (question.type === 'text') {
        const inputPlaceholder = (typeof i18n !== 'undefined' && i18n.t)
            ? (i18n.t('input_answer_placeholder') || '请输入您的回答...')
            : '请输入您的回答...';
        container.innerHTML = `
            <textarea class="share-textarea" id="input-${question.id}" rows="4" placeholder="${inputPlaceholder}"></textarea>
        `;
        answers[questionKey] = '';
    }
}

function getCurrentLanguageCode() {
    if (typeof i18n !== 'undefined' && i18n.currentLanguage) {
        return i18n.currentLanguage;
    }
    return localStorage.getItem('bdsm_test_language')
        || localStorage.getItem('language')
        || 'zh-CN';
}

function detectQuestionLanguage(text) {
    const value = String(text || '').trim();
    if (!value) {
        return 'zh-CN';
    }
    if (/[\u3040-\u30ff\u31f0-\u31ff]/.test(value)) {
        return 'ja-JP';
    }
    if (/[A-Za-z]/.test(value) && !/[\u4e00-\u9fff]/.test(value)) {
        return 'en-US';
    }
    return 'zh-CN';
}

function buildLocalizedQuestionText(text) {
    const normalizedText = String(text || '').replace(/^\s*\[[a-zA-Z-]+\]\s*/, '').trim();
    const localizedText = {
        'zh-CN': '',
        'zh-TW': '',
        'ja-JP': '',
        'en-US': ''
    };
    if (!normalizedText) {
        return localizedText;
    }
    const languageKey = detectQuestionLanguage(normalizedText);
    localizedText[languageKey] = normalizedText;
    if (languageKey === 'zh-CN') {
        localizedText['zh-TW'] = normalizedText;
    } else if (languageKey === 'zh-TW') {
        localizedText['zh-CN'] = normalizedText;
    }
    if (!localizedText['en-US']) {
        localizedText['en-US'] = `[Auto] ${normalizedText}`;
    }
    if (!localizedText['ja-JP']) {
        localizedText['ja-JP'] = `[自動] ${normalizedText}`;
    }
    if (!localizedText['zh-CN']) {
        localizedText['zh-CN'] = normalizedText;
    }
    if (!localizedText['zh-TW']) {
        localizedText['zh-TW'] = normalizedText;
    }
    return localizedText;
}

// 获取本地化文本
function getLocalizedText(textObj) {
    const currentLang = getCurrentLanguageCode();
    if (typeof textObj === 'string') return textObj;
    return textObj[currentLang] || textObj['zh-CN'] || textObj['en-US'] || Object.values(textObj)[0] || '';
}

// 获取本地化标签
function getLocalizedLabel(labels, index) {
    if (!labels) return null;
    const currentLang = getCurrentLanguageCode();
    if (typeof labels === 'string') return labels;
    if (Array.isArray(labels)) {
        return labels[index] || labels[0];
    }
    return labels[currentLang] || labels['zh-CN'] || labels['en-US'] || Object.values(labels)[index] || null;
}

// 更新滑块值
function updateSliderValue(questionId, value) {
    const key = String(questionId);
    answers[key] = parseInt(value);
    const displayEl = document.getElementById(`value-${key}`);
    if (displayEl) {
        displayEl.textContent = value;
    }
}

// 选择是/否
function selectYesNo(questionId, value) {
    const key = String(questionId);
    answers[key] = value ? 1 : 0;

    const noBtn = document.getElementById(`no-${key}`);
    const yesBtn = document.getElementById(`yes-${key}`);

    if (noBtn) noBtn.classList.remove('selected');
    if (yesBtn) yesBtn.classList.remove('selected');

    if (value) {
        if (yesBtn) yesBtn.classList.add('selected');
    } else {
        if (noBtn) noBtn.classList.add('selected');
    }
}

// 选择量表
function selectScale(questionId, value) {
    const key = String(questionId);
    answers[key] = value;

    const max = testData.questions.find(q => String(q.id) === key)?.max || 5;
    for (let i = 1; i <= max; i++) {
        const btn = document.getElementById(`scale-${key}-${i}`);
        if (btn) {
            btn.classList.remove('selected');
            if (i === value) {
                btn.classList.add('selected');
            }
        }
    }
}

function updateTextAnswer(questionId, value) {
    const key = String(questionId);
    answers[key] = value;
}

/**
 * 提交回答
 */
async function submitAnswers() {
    const t = (key, defaultText) => {
        if (typeof i18n !== 'undefined' && i18n.t) {
            return i18n.t(key) || defaultText;
        }
        return defaultText;
    };

    if (pageMode !== 'share') {
        alert(t('review_mode_readonly_alert', '临时审核页面不支持作答'));
        return;
    }
    if (!testData || !testData.questions) {
        console.error('Test data not loaded');
        alert(t('test_data_not_loaded', '测试数据未加载，无法提交'));
        return;
    }

    if (!responseTokenKey) {
        responseTokenKey = `share_response_token_${shareCode}`;
    }
    if (!responseIdKey) {
        responseIdKey = `share_response_id_${shareCode}`;
    }
    const existingToken = localStorage.getItem(responseTokenKey);
    if (existingToken) {
        const storedResponseId = sessionStorage.getItem(`shareResponseId:${shareCode}`)
            || localStorage.getItem(responseIdKey);
        if (storedResponseId) {
            alert(t('already_submitted', '您已在此浏览器提交过回答'));
            return;
        }
        localStorage.removeItem(responseTokenKey);
    }

    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = t('submitting', '提交中...');
    }

    if (!shareCode && shareData && shareData.shareCode) {
        shareCode = shareData.shareCode;
    }

    if (!startTime) {
        startTime = Date.now();
    }

    const completionTime = Math.floor((Date.now() - startTime) / 1000);

    try {
        if (!shareCode) {
            throw new Error(t('invalid_share_link_text', '分享链接无效'));
        }

        const response = await fetch(`/api/tests/share/custom-test/${shareCode}/respond`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                shareCode: shareCode,
                answers: answers,
                completionTime: completionTime
            })
        });

        const responseData = await response.json().catch(() => ({}));
        if (!response.ok || responseData.success === false) {
            const errorMessage = responseData.message
                || responseData.error?.message
                || responseData.error?.error?.message
                || t('submit_failed', '提交失败，请重试');
            throw new Error(errorMessage);
        }

        const data = responseData;

        if (data.success) {
            // 保存响应ID，用于后续提交联系方式
            window.lastResponseId = data.responseId;
            console.log('DEBUG - submitAnswers success, responseId:', data.responseId);
            if (data.responseId) {
                sessionStorage.setItem(`shareResponseId:${shareCode}`, data.responseId);
                localStorage.setItem(responseIdKey, data.responseId);
                console.log('DEBUG - saved to sessionStorage:', `shareResponseId:${shareCode}`, data.responseId);
                console.log('DEBUG - saved to localStorage:', responseIdKey, data.responseId);
            }
            localStorage.setItem(responseTokenKey, data.responseId || String(Date.now()));
            
            // 显示联系方式表单
            const shareContent = document.getElementById('shareContent');
            const contactForm = document.getElementById('contactFormContainer');
            if (shareContent) shareContent.classList.add('hidden');
            if (contactForm) contactForm.classList.remove('hidden');
            
            // 应用国际化
            if (typeof i18n !== 'undefined' && typeof i18n.applyLanguage === 'function') {
                i18n.applyLanguage();
            }
        } else {
            throw new Error(data.message || t('submit_failed', '提交失败，请重试'));
        }

    } catch (error) {
        console.error('提交回答失败:', error);
        alert(error.message || t('submit_failed', '提交失败，请重试'));
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = t('submit_answers', '提交回答');
        }
    }
}

// 生成二维码（带备用方案）
function generateQRCode(url) {
    const qrLoading = document.getElementById('qrLoading');
    const qrCanvas = document.getElementById('shareQrCanvas');
    const qrImg = document.getElementById('shareQrImg');

    // 尝试使用QRCode库生成
    if (qrCanvas && typeof QRCode !== 'undefined') {
        QRCode.toCanvas(qrCanvas, url, {
            width: 180,
            margin: 2,
            color: {
                dark: "#000000",
                light: "#ffffff"
            }
        }, function (error) {
            if (qrLoading) qrLoading.style.display = 'none';
            if (error) {
                console.error('QR Code canvas generation failed:', error);
                // 使用备用API方案
                useQRCodeAPI(url);
            } else {
                qrCanvas.style.display = 'block';
                console.log('QR Code generated successfully');
            }
        });
    } else {
        console.warn('QRCode library not loaded, using API fallback');
        useQRCodeAPI(url);
    }
}

// 备用方案：使用API生成二维码
function useQRCodeAPI(url) {
    const qrLoading = document.getElementById('qrLoading');
    const qrImg = document.getElementById('shareQrImg');
    
    // 优先使用本地API
    const apiUrl = `/api/tests/qrcode?text=${encodeURIComponent(url)}`;
    
    if (qrImg) {
        qrImg.onload = function() {
            if (qrLoading) qrLoading.style.display = 'none';
            qrImg.style.display = 'block';
        };
        
        qrImg.onerror = function() {
            // 如果本地API失败，使用外部API
            const externalApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(url)}`;
            qrImg.src = externalApiUrl;
            qrImg.onerror = function() {
                if (qrLoading) qrLoading.textContent = (typeof i18n !== 'undefined' ? i18n.t('qr_load_failed') : '二维码加载失败');
            };
        };
        
        qrImg.src = apiUrl;
    }
}

// 显示错误
function showError(type, message) {
    const loadingContainer = document.getElementById('loadingContainer');
    const shareContent = document.getElementById('shareContent');
    const errorDiv = document.getElementById('errorMessage');
    
    if (loadingContainer) loadingContainer.classList.add('hidden');
    if (shareContent) shareContent.classList.add('hidden');

    if (!errorDiv) {
        console.error('Error container not found!', message);
        // Fallback if error div is missing (should be added in HTML)
        alert(message);
        return;
    }

    errorDiv.classList.remove('hidden');

    const errorMessages = {
        'invalid_share': {
            title: (i18n && i18n.t && i18n.t('invalid_share_link')) || '分享链接无效',
            text: (i18n && i18n.t && i18n.t('share_link_not_exist')) || '该分享链接不存在或已过期'
        },
        'load_failed': {
            title: (i18n && i18n.t && i18n.t('load_failed')) || '加载失败',
            text: message || (i18n && i18n.t && i18n.t('please_refresh')) || '请刷新页面重试'
        },
        'expired': {
            title: (i18n && i18n.t && i18n.t('share_expired')) || '分享已过期',
            text: (i18n && i18n.t && i18n.t('share_expired_desc')) || '此分享链接已过期，无法继续参与'
        },
        'closed': {
            title: (i18n && i18n.t && i18n.t('share_closed')) || '分享已关闭',
            text: (i18n && i18n.t && i18n.t('share_closed_desc')) || '创建者已关闭此分享'
        },
        'full': {
            title: (i18n && i18n.t && i18n.t('response_limit')) || '回答数量已满',
            text: (i18n && i18n.t && i18n.t('response_limit_desc')) || '此分享已达到最大回答数量限制'
        }
    };

    const errorInfo = errorMessages[type] || { title: (i18n && i18n.t && i18n.t('error')) || '错误', text: message };
    const errorTitleEl = document.getElementById('errorTitle');
    const errorTextEl = document.getElementById('errorText');
    
    if (errorTitleEl) errorTitleEl.textContent = errorInfo.title;
    if (errorTextEl) errorTextEl.textContent = errorInfo.text;

    // 应用国际化
    if (typeof i18n !== 'undefined' && typeof i18n.applyLanguage === 'function') {
        i18n.applyLanguage();
    }
}

// 提交回答者联系方式
async function submitResponderContact() {
    if (pageMode !== 'share') {
        return;
    }
    const t = (key, defaultText) => {
        if (typeof i18n !== 'undefined' && i18n.t) {
            return i18n.t(key) || defaultText;
        }
        return defaultText;
    };

    const contactMethodEl = document.getElementById('responderContactMethod');
    const contactInfoEl = document.getElementById('responderContactInfo');
    const nicknameEl = document.getElementById('responderNickname');
    const noteEl = document.getElementById('responderNote');

    if (!contactMethodEl || !contactInfoEl) return;

    const contactMethod = contactMethodEl.value;
    const contactInfo = contactInfoEl.value.trim();
    const nickname = nicknameEl ? nicknameEl.value.trim() : '';
    const note = noteEl ? noteEl.value.trim() : '';

    if (!contactMethod || !contactInfo) {
        alert(t('please_fill_contact', '请选择联系方式并填写联系信息'));
        return;
    }

    // 调试日志
    console.log('DEBUG - submitResponderContact called');
    console.log('DEBUG - window.lastResponseId:', window.lastResponseId);
    console.log('DEBUG - shareCode:', shareCode);
    console.log('DEBUG - sessionStorage key:', `shareResponseId:${shareCode}`);
    console.log('DEBUG - sessionStorage value:', sessionStorage.getItem(`shareResponseId:${shareCode}`));
    console.log('DEBUG - responseIdKey:', responseIdKey);
    console.log('DEBUG - localStorage value:', localStorage.getItem(responseIdKey));

    // 检查 shareCode
    if (!shareCode) {
        console.error('DEBUG - shareCode is empty!');
        alert(t('error_occurred', '发生错误，请刷新页面重试'));
        return;
    }

    const responseId = window.lastResponseId
        || sessionStorage.getItem(`shareResponseId:${shareCode}`)
        || localStorage.getItem(responseIdKey);
    
    console.log('DEBUG - final responseId:', responseId);
    
    if (!responseId) {
        console.error('DEBUG - responseId is empty!');
        alert(t('submit_failed', '请先提交回答'));
        return;
    }

    const submitBtn = document.getElementById('submitContactBtn');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = t('submitting', '提交中...');
    }

    try {
        const response = await fetch('/api/tests/share/responder-contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                shareCode: shareCode,
                responseId: responseId,
                contactMethod: contactMethod,
                contactInfo: contactInfo,
                nickname: nickname || t('anonymous_user', '匿名'),
                note: note
            })
        });

        const responseData = await response.json().catch(() => ({}));
        if (!response.ok) {
            const errorMessage = responseData.message
                || responseData.error?.message
                || responseData.error?.error?.message
                || '提交失败';
            throw new Error(errorMessage);
        }

        // 显示成功消息
        showSuccessMessage();
    } catch (error) {
        console.error('提交联系方式失败:', error);
        alert(error.message || t('submit_failed', '提交失败，请重试'));
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = t('submit_contact', '提交联系方式');
        }
    }
}

// 跳过联系方式
function skipResponderContact() {
    showSuccessMessage();
}

// 显示成功消息
function showSuccessMessage() {
    const contactForm = document.getElementById('contactFormContainer');
    const successMsg = document.getElementById('successMessage');
    
    if (contactForm) contactForm.classList.add('hidden');
    if (successMsg) successMsg.classList.remove('hidden');
    
    // 应用国际化
    if (typeof i18n !== 'undefined' && typeof i18n.applyLanguage === 'function') {
        i18n.applyLanguage();
    }
}
