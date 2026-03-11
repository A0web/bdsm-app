/**
 * BDSM喜好测试网站 - 前端JavaScript核心功能
 * 包含测试逻辑、数据管理、UI交互等完整功能
 */

// 初始化事件绑定
document.addEventListener('DOMContentLoaded', () => {
    // 强制绑定自定义测试页面的按钮事件
    const btnReset = document.getElementById('btnResetCustomTest');
    const btnSave = document.getElementById('btnSaveAndShare');

    if (btnReset) {
        btnReset.addEventListener('click', (e) => {
            e.preventDefault();
            if (typeof window.resetCustomTest === 'function') {
                window.resetCustomTest();
            } else {
                console.error('resetCustomTest not found');
            }
        });
    }

    if (btnSave) {
        btnSave.addEventListener('click', (e) => {
            e.preventDefault();
            if (typeof window.saveAndShare === 'function') {
                window.saveAndShare();
            } else {
                console.error('saveAndShare not found');
            }
        });
    }
});

// 全局状态管理
const AppState = {
    currentSection: 'home',
    currentQuestion: 0,
    testAnswers: {},
    testResults: {},
    testMetrics: {},
    customTests: [],
    isTestInProgress: false,
    currentTestType: 'standard', // 'standard', 'custom', 'bottle', 'category'
    currentCategory: null, // 专项测试时的类别
    subItemRatings: {}, // 每类瓶子的子项涂色百分比
    lastPersistedResultId: null,
    standardQuestionSet: [],
    lastAutoAdvanceAt: 0,
    uiSettings: {
        shareSingleBottleEnabled: true
    }
};

function clearSavedResultReference() {
    AppState.lastPersistedResultId = null;
    localStorage.removeItem('lastTestResultId');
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

// 标准测试问题配置
// StandardQuestions will be loaded from backend
let StandardQuestions = [];


// 瓶子类型配置
// BottleTypes will be loaded from backend
let BottleTypes = {};


// BottleSubItems will be loaded from backend
let BottleSubItems = {};

function formatSubItemKeyFallback(key) {
    if (!key) {
        return '';
    }
    return String(key)
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getLocalizedSubItemLabel(subItem) {
    const normalized = (subItem && typeof subItem === 'object')
        ? subItem
        : { key: String(subItem || '') };
    const key = String(normalized.key || '').trim();
    const explicitLabel = String(normalized.label || normalized.name || '').trim();
    if (explicitLabel) {
        return explicitLabel;
    }
    if (key && typeof i18n !== 'undefined' && typeof i18n.tSubItem === 'function') {
        const translated = i18n.tSubItem(key);
        if (translated && translated !== key) {
            return translated;
        }
    }
    return formatSubItemKeyFallback(key) || key;
}

function normalizeSubItemsForCategory(categoryKey, rawSubItems) {
    if (!Array.isArray(rawSubItems) || rawSubItems.length === 0) {
        return [];
    }
    return rawSubItems.map((item) => {
        if (item && typeof item === 'object') {
            const keyCandidate = item.key || item.subitem_key || item.id || item.name || '';
            const key = String(keyCandidate).trim();
            const label = getLocalizedSubItemLabel({ key, label: item.label, name: item.name });
            return {
                ...item,
                key,
                label
            };
        }
        const key = String(item || '').trim();
        return {
            key,
            label: getLocalizedSubItemLabel({ key })
        };
    }).filter((item) => item.key);
}

function normalizeAllBottleSubItems(rawBottleSubItems) {
    if (!rawBottleSubItems || typeof rawBottleSubItems !== 'object') {
        return {};
    }
    const normalized = {};
    Object.keys(rawBottleSubItems).forEach((categoryKey) => {
        normalized[categoryKey] = normalizeSubItemsForCategory(categoryKey, rawBottleSubItems[categoryKey]);
    });
    return normalized;
}


// 语言切换函数
async function loadBackendConfig() {
    try {
        console.log('Fetching configuration from backend...');
        const response = await fetch('/api/tests/config');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result = await response.json();
        
        // Fix: apiResponse returns { success: true, data: ... }, not { code: 200, data: ... }
        if ((result.success === true || result.code === 200) && result.data) {
            StandardQuestions = result.data.questions || [];
            BottleTypes = result.data.bottleTypes || {};
            BottleSubItems = normalizeAllBottleSubItems(result.data.bottleSubItems || {});

            updateStandardQuestionCountInputs(false);
            
            console.log('Configuration loaded successfully:', {
                questions: StandardQuestions.length,
                types: Object.keys(BottleTypes).length,
                subItems: Object.keys(BottleSubItems).length
            });
        } else {
            console.error('Invalid configuration data format:', result);
        }
    } catch (error) {
        console.error('Failed to load backend configuration:', error);
    }
}

function getStandardQuestionCountInputs() {
    return [
        document.getElementById('standardQuestionCount'),
        document.getElementById('standardQuestionCountInTest')
    ].filter(Boolean);
}

function clampStandardQuestionCount(value, total, showTip = false) {
    const maxCount = total || 40;
    let normalized = Number(value || 40);
    if (Number.isNaN(normalized)) {
        normalized = 40;
    }
    if (maxCount > 0 && normalized > maxCount) {
        normalized = maxCount;
        if (showTip) {
            showNotification(i18n.t('standard_question_max_tip'), 'info');
        }
    }
    const minCount = Math.min(40, maxCount || 40);
    if (normalized < minCount) {
        normalized = minCount;
        if (showTip) {
            showNotification(i18n.t('standard_question_min_tip'), 'info');
        }
    }
    return normalized;
}

function updateStandardQuestionCountInputs(showTip = false) {
    const inputs = getStandardQuestionCountInputs();
    if (!inputs.length) {
        return;
    }
    const maxCount = StandardQuestions.length || 40;
    const baseValue = clampStandardQuestionCount(inputs[0].value, maxCount, showTip);
    inputs.forEach(input => {
        input.max = String(maxCount);
        input.value = String(baseValue);
    });
    updatePrestartProgress();
}

function updatePrestartProgress() {
    const total = StandardQuestions.length ? clampStandardQuestionCount(getStandardQuestionCountInputs()[0]?.value, StandardQuestions.length, false) : 0;
    const progressFill = document.getElementById('progressFill');
    const currentQuestion = document.getElementById('currentQuestion');
    const totalQuestions = document.getElementById('totalQuestions');
    if (progressFill) {
        progressFill.style.width = '0%';
    }
    if (currentQuestion) {
        currentQuestion.textContent = '0';
    }
    if (totalQuestions) {
        totalQuestions.textContent = total ? String(total) : '0';
    }
}

function switchLanguage(langCode) {
    console.log('switchLanguage called with:', langCode);
    console.log('i18n object exists:', typeof i18n !== 'undefined');
    
    if (typeof i18n !== 'undefined') {
        console.log('Calling i18n.setLanguage with:', langCode);
        const result = i18n.setLanguage(langCode);
        console.log('i18n.setLanguage result:', result);
        
        // Update page title and meta description
        if (i18n.t) {
             document.title = i18n.t('page_title');
             const metaDesc = document.querySelector('meta[name="description"]');
             if (metaDesc) {
                 metaDesc.setAttribute('content', i18n.t('meta_description'));
             }
        }
        
        // 更新语言选择器
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.value = langCode;
            console.log('Language select value updated to:', langCode);
        }

        // 重新渲染动态内容
        updateBottleDisplay().then(() => {
            // 确保新生成的瓶子元素被翻译
            if (typeof i18n !== 'undefined' && i18n.applyLanguage) {
                i18n.applyLanguage();
            }
        });

        if (AppState.currentSection === 'results') {
            displayResultsAnalysis();
        }
        if (AppState.currentSection === 'custom') {
            renderCustomTestList();
            // 如果在自定义测试编辑器页面，也更新问题列表
            const questionsContainer = document.getElementById('questionsContainer');
            if (questionsContainer && questionsContainer.offsetParent !== null) {
                updateQuestionsList();
                updatePreview();
            }
        }
        if (AppState.currentSection === 'bottle-management') {
            loadCategories();
            loadCategorySelect();
            loadSubItems();
        }
        
        // 如果正在测试中，重新显示当前问题以更新语言
        if (AppState.isTestInProgress) {
            displayQuestion();
        }

        // 最后再次应用语言，确保所有动态生成的内容（特别是带有 data-i18n 的标准题目）都被翻译
        if (typeof i18n !== 'undefined' && i18n.applyLanguage) {
            i18n.applyLanguage();
        }
    } else {
        console.error('ERROR: i18n object is not defined!');
        console.error('Check if i18n.js is loaded correctly.');
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', async function() {
    await loadBackendConfig(); // Load standard config from backend first
    await loadAllBottleTypes(); // Then merge custom types
    initializeApp();
    loadSavedData();
    setupEventListeners();
    await optimizeContactQrDisplay();
    await updateBottleDisplay();
    
    // 初始化语言选择器
    console.log('Initializing language selector...');
    console.log('i18n object available in DOMContentLoaded:', typeof i18n !== 'undefined');
    
    if (typeof i18n !== 'undefined') {
        const savedLang = localStorage.getItem('bdsm_test_language') || 'zh-CN';
        console.log('Saved language from localStorage:', savedLang);
        
        const languageSelect = document.getElementById('languageSelect');
        console.log('Language select element found:', !!languageSelect);
        
        if (languageSelect) {
            // 设置初始值
            languageSelect.value = savedLang;
            console.log('Initial language select value set to:', savedLang);
            
            // 动态绑定事件监听器
            console.log('Binding change event listener to language select...');
            languageSelect.addEventListener('change', function(event) {
                console.log('Language select change event fired!');
                console.log('Selected value:', event.target.value);
                switchLanguage(event.target.value);
            });
            
            console.log('Event listener bound successfully.');
        } else {
            console.error('ERROR: Language select element not found!');
            console.error('Check if the element with id "languageSelect" exists in the HTML.');
        }
    } else {
        console.error('ERROR: i18n object is not available in DOMContentLoaded!');
        console.error('Check if i18n.js is loaded before script.js.');
    }
});

/**
 * 初始化应用程序
 */
function initializeApp() {
    console.log('BDSM测试应用初始化中...');
    
    // 检查URL参数是否包含分享的测试
    const urlParams = new URLSearchParams(window.location.search);
    const sharedTest = urlParams.get('test');
    
    if (sharedTest) {
        try {
            const testData = JSON.parse(decodeURIComponent(sharedTest));
            loadSharedTest(testData);
        } catch (error) {
            console.error('加载分享测试失败:', error);
            showNotification(i18n.t('invalid_share_link'), 'error');
            showSection('home');
        }
    } else {
        // 设置默认显示的页面
        showSection('home');
    }
}

/**
 * 从本地存储加载保存的数据
 */
function loadSavedData() {
    try {
        // 加载统一的测试数据
        const savedData = localStorage.getItem('bdsmTestData');
        if (savedData) {
            const data = JSON.parse(savedData);
            
            // 加载子项涂色数据
            if (data.subItemRatings) {
                AppState.subItemRatings = data.subItemRatings;
            }

            // 加载测试结果
            if (data.testResults) {
                AppState.testResults = data.testResults;
            }

            const hasSubItemRatings = Object.values(AppState.subItemRatings || {}).some(categoryRatings =>
                categoryRatings && Object.keys(categoryRatings).length > 0
            );
            if (hasSubItemRatings) {
                AppState.currentTestType = 'bottle';
                const bottleResult = calculateBottleScientificResults(AppState.testResults);
                AppState.testResults = bottleResult.results;
                AppState.testMetrics = {
                    ...(AppState.testMetrics || {}),
                    ...bottleResult.metrics
                };
            }
            updateBottleDisplay();
            
            // 加载自定义测试
            if (data.customTests) {
                AppState.customTests = data.customTests;
            }

            if (data.settings && typeof data.settings.shareSingleBottleEnabled === 'boolean') {
                AppState.uiSettings.shareSingleBottleEnabled = data.settings.shareSingleBottleEnabled;
            }
        }
        
        // 兼容旧版本数据格式
        const oldCustomTests = localStorage.getItem('customTests');
        if (oldCustomTests && !AppState.customTests.length) {
            AppState.customTests = JSON.parse(oldCustomTests);
        }
        
        const oldResults = localStorage.getItem('lastTestResults');
        if (oldResults && Object.keys(AppState.testResults).length === 0) {
            AppState.testResults = JSON.parse(oldResults);
            updateBottleDisplay();
        }
        
        // 如果没有保存的测试结果，初始化所有瓶子为0%
        if (Object.keys(AppState.testResults).length === 0) {
            Object.keys(BottleTypes).forEach(cat => {
                if (!BottleTypes[cat].isCustom) {
                    AppState.testResults[cat] = 0;
                }
            });
            updateBottleDisplay();
        }
    } catch (error) {
        console.error('加载保存数据失败:', error);
        // 出错时也初始化为0%
        Object.keys(BottleTypes).forEach(cat => {
            if (!BottleTypes[cat].isCustom) {
                AppState.testResults[cat] = 0;
            }
        });
        updateBottleDisplay();
    }
}

/**
 * 设置事件监听器
 */
function setupEventListeners() {
    // 检查性能优化工具是否可用
    const optimizer = window.performanceOptimizer;
    const shareSingleBottleToggle = document.getElementById('shareSingleBottleToggle');
    if (shareSingleBottleToggle) {
        shareSingleBottleToggle.checked = isShareSingleBottleEnabled();
        shareSingleBottleToggle.addEventListener('change', () => {
            setShareSingleBottleEnabled(shareSingleBottleToggle.checked);
        });
    }
    
    // 语言切换器
    const languageSelect = document.getElementById('languageSelect');
    if (languageSelect) {
        languageSelect.addEventListener('change', function(e) {
            switchLanguage(this.value);
        });
    }

    const standardCountInputs = getStandardQuestionCountInputs();
    if (standardCountInputs.length) {
        standardCountInputs.forEach(input => {
            const handleCountChange = function() {
                const maxCount = StandardQuestions.length || 40;
                const normalized = clampStandardQuestionCount(this.value, maxCount, true);
                standardCountInputs.forEach(target => {
                    target.max = String(maxCount);
                    target.value = String(normalized);
                });
                updatePrestartProgress();
            };
            if (optimizer) {
                optimizer.addEventListener(input, 'change', handleCountChange);
                optimizer.addEventListener(input, 'blur', handleCountChange);
            } else {
                input.addEventListener('change', handleCountChange);
                input.addEventListener('blur', handleCountChange);
            }
        });
    }
    
    // 导航链接点击事件委托
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        const handleNavClick = function(e) {
            const link = e.target.closest('.nav-link');
            if (link) {
                e.preventDefault();
                const target = link.getAttribute('href').substring(1);
                
                switch(target) {
                    case 'test':
                        showStandardTestPrestart();
                        break;
                    case 'bottle-management':
                        showBottleManagement();
                        break;
                    case 'custom':
                        showCustomTest();
                        break;
                    default:
                        showSection(target);
                        updateNavigation(target);
                }
            }
        };
        
        if (optimizer) {
            optimizer.addEventListener(navMenu, 'click', handleNavClick);
        } else {
            navMenu.addEventListener('click', handleNavClick);
        }
    }
    
    // 瓶子点击事件 - 使用事件委托处理动态创建的瓶子
    const handleBottleClick = async function(e) {
        const bottleItem = e.target.closest('.bottle-item');
        if (bottleItem) {
            const bottleType = bottleItem.getAttribute('data-type');
            console.log('瓶子点击事件触发:', bottleType); // 调试信息
            if (bottleType) {
                try {
                    await showBottleDetails(bottleType);
                } catch (error) {
                    console.error('显示瓶子详情失败:', error);
                    showNotification(i18n.t('error'), 'error');
                }
            }
        }
    };
    
    if (optimizer) {
        optimizer.addEventListener(document, 'click', handleBottleClick);
    } else {
        document.addEventListener('click', handleBottleClick);
    }
    
    // 键盘导般支持
    const handleKeyDown = function(e) {
        if (AppState.isTestInProgress) {
            if (e.key === 'ArrowLeft') {
                previousQuestion();
            } else if (e.key === 'ArrowRight') {
                if (shouldIgnoreManualAdvance()) {
                    return;
                }
                nextQuestion();
            }
        }
    };
    
    if (optimizer) {
        optimizer.addEventListener(document, 'keydown', handleKeyDown);
    } else {
        document.addEventListener('keydown', handleKeyDown);
    }

    // 欢迎页按钮点击事件
    const startTestButton = document.getElementById('startStandardTestBtn');
    if (startTestButton) {
        const handleStartTest = function(e) {
            e.preventDefault();
            showStandardTestPrestart();
        };
        
        if (optimizer) {
            optimizer.addEventListener(startTestButton, 'click', handleStartTest);
        } else {
            startTestButton.addEventListener('click', handleStartTest);
        }
    }

    const startStandardTestConfirmBtn = document.getElementById('startStandardTestConfirmBtn');
    if (startStandardTestConfirmBtn) {
        const handleStartStandardConfirm = function(e) {
            e.preventDefault();
            startStandardTest();
        };
        
        if (optimizer) {
            optimizer.addEventListener(startStandardTestConfirmBtn, 'click', handleStartStandardConfirm);
        } else {
            startStandardTestConfirmBtn.addEventListener('click', handleStartStandardConfirm);
        }
    }
    
    const startBottleTestButton = document.getElementById('startBottleTestBtn');
    if (startBottleTestButton) {
        const handleStartBottleTest = function(e) {
            e.preventDefault();
            startBottleTest();
        };
        
        if (optimizer) {
            optimizer.addEventListener(startBottleTestButton, 'click', handleStartBottleTest);
        } else {
            startBottleTestButton.addEventListener('click', handleStartBottleTest);
        }
    }
    
    const customTestButton = document.getElementById('createCustomTestBtn');
    if (customTestButton) {
        const handleCustomTest = function(e) {
            e.preventDefault();
            showCustomTest();
        };
        
        if (optimizer) {
            optimizer.addEventListener(customTestButton, 'click', handleCustomTest);
        } else {
            customTestButton.addEventListener('click', handleCustomTest);
        }
    }

    // 自定义测试-添加问题按钮
    const btnAddQuestion = document.getElementById('btnAddQuestion');
    if (btnAddQuestion) {
        const handleAddQuestion = function(e) {
            e.preventDefault();
            addNewQuestion();
        };
        
        if (optimizer) {
            optimizer.addEventListener(btnAddQuestion, 'click', handleAddQuestion);
        } else {
            btnAddQuestion.addEventListener('click', handleAddQuestion);
        }
    }

    // 测试区导般按钮
    const prevBtn = document.getElementById('prevBtn');
    if (prevBtn) {
        const handlePrevious = function(e) {
            e.preventDefault();
            previousQuestion();
        };
        
        if (optimizer) {
            optimizer.addEventListener(prevBtn, 'click', handlePrevious);
        } else {
            prevBtn.addEventListener('click', handlePrevious);
        }
    }
    
    const nextBtn = document.getElementById('nextBtn');
    if (nextBtn) {
        const handleNext = function(e) {
            e.preventDefault();
            if (shouldIgnoreManualAdvance()) {
                return;
            }
            nextQuestion();
        };
        
        if (optimizer) {
            optimizer.addEventListener(nextBtn, 'click', handleNext);
        } else {
            nextBtn.addEventListener('click', handleNext);
        }
    }

    // 瓶子详情弹窗及各类模态框按钮事件委托
    const handleModalClick = function(e) {
        const target = e.target;
        const action = target.getAttribute('data-action') || target.closest('[data-action]')?.getAttribute('data-action');
        
        if (!action) {
            // 点击背景关闭
            if (target.classList.contains('bottle-modal')) {
                closeBottleModal();
                closeBottleTestModal();
            }
            return;
        }

        switch (action) {
            case 'start-test':
                e.preventDefault();
                closeBottleModal();
                startTest();
                break;
            case 'start-category-test':
                e.preventDefault();
                const testCategory = target.getAttribute('data-category') || target.closest('[data-category]').getAttribute('data-category');
                closeBottleModal();
                startTest(testCategory);
                break;
            case 'retake-test':
                e.preventDefault();
                closeBottleModal();
                retakeTest();
                break;
            case 'close-modal':
            case 'close-bottle-test':
                e.preventDefault();
                closeBottleModal();
                closeBottleTestModal();
                break;
            case 'save-sub-ratings':
                e.preventDefault();
                const saveCat = target.getAttribute('data-category') || target.closest('[data-category]').getAttribute('data-category');
                saveSubItemRatings(saveCat);
                break;
            case 'reset-sub-ratings':
                e.preventDefault();
                const resetCat = target.getAttribute('data-category') || target.closest('[data-category]').getAttribute('data-category');
                resetSubItemRatings(resetCat);
                break;
            case 'start-bottle-test':
                e.preventDefault();
                closeBottleTestModal();
                showNotification(i18n.t('click_bottle_to_start'), 'info');
                break;
        }
    };
    
    if (optimizer) {
        optimizer.addEventListener(document, 'click', handleModalClick);
    } else {
        document.addEventListener('click', handleModalClick);
    }

    // 迷你瓶子涂色交互事件
    let isDragging = false;
    let currentSubItem = null;

    const handleMouseDown = function(e) {
        const miniBottle = e.target.closest('.mini-bottle');
        if (miniBottle) {
            e.preventDefault();
            isDragging = true;
            currentSubItem = miniBottle.closest('.sub-item');
            updateMiniBottleLiquid(e, currentSubItem);
        }
    };

    const handleMouseMove = optimizer ? optimizer.throttle(function(e) {
        if (isDragging && currentSubItem) {
            e.preventDefault();
            updateMiniBottleLiquid(e, currentSubItem);
        }
    }, 16) : function(e) {  // 60fps
        if (isDragging && currentSubItem) {
            e.preventDefault();
            updateMiniBottleLiquid(e, currentSubItem);
        }
    };

    const handleMouseUp = function(e) {
        if (isDragging) {
            const activeCategory = currentSubItem ? currentSubItem.getAttribute('data-category') : null;
            isDragging = false;
            currentSubItem = null;
            if (activeCategory) {
                refreshBottleResults({
                    persist: false,
                    refreshAnalysis: AppState.currentSection === 'results'
                });
            }
        }
    };

    if (optimizer) {
        optimizer.addEventListener(document, 'mousedown', handleMouseDown);
        optimizer.addEventListener(document, 'mousemove', handleMouseMove);
        optimizer.addEventListener(document, 'mouseup', handleMouseUp);
    } else {
        document.addEventListener('mousedown', handleMouseDown);
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }

    // 触摸设备支持
    const handleTouchStart = function(e) {
        const miniBottle = e.target.closest('.mini-bottle');
        if (miniBottle) {
            e.preventDefault();
            isDragging = true;
            currentSubItem = miniBottle.closest('.sub-item');
            const touch = e.touches[0];
            updateMiniBottleLiquid(touch, currentSubItem);
        }
    };

    const handleTouchMove = optimizer ? optimizer.throttle(function(e) {
        if (isDragging && currentSubItem) {
            e.preventDefault();
            const touch = e.touches[0];
            updateMiniBottleLiquid(touch, currentSubItem);
        }
    }, 16) : function(e) {  // 60fps
        if (isDragging && currentSubItem) {
            e.preventDefault();
            const touch = e.touches[0];
            updateMiniBottleLiquid(touch, currentSubItem);
        }
    };

    const handleTouchEnd = function(e) {
        if (isDragging) {
            const activeCategory = currentSubItem ? currentSubItem.getAttribute('data-category') : null;
            isDragging = false;
            currentSubItem = null;
            if (activeCategory) {
                refreshBottleResults({
                    persist: false,
                    refreshAnalysis: AppState.currentSection === 'results'
                });
            }
        }
    };

    if (optimizer) {
        optimizer.addEventListener(document, 'touchstart', handleTouchStart, { passive: false });
        optimizer.addEventListener(document, 'touchmove', handleTouchMove, { passive: false });
        optimizer.addEventListener(document, 'touchend', handleTouchEnd);
    } else {
        document.addEventListener('touchstart', handleTouchStart, { passive: false });
        document.addEventListener('touchmove', handleTouchMove, { passive: false });
        document.addEventListener('touchend', handleTouchEnd);
    }

    // 预览按钮
    const previewTestBtn = document.getElementById('previewTestBtn');
    if (previewTestBtn) {
        if (optimizer) optimizer.addEventListener(previewTestBtn, 'click', previewTest);
        else previewTestBtn.addEventListener('click', previewTest);
    }

    // 编辑类别模态框
    const closeEditCategoryModal = document.getElementById('closeEditCategoryModal');
    if (closeEditCategoryModal) {
        if (optimizer) optimizer.addEventListener(closeEditCategoryModal, 'click', () => closeModal('editCategoryModal'));
        else closeEditCategoryModal.addEventListener('click', () => closeModal('editCategoryModal'));
    }

    const deleteCategoryBtn = document.getElementById('deleteCategoryBtn');
    if (deleteCategoryBtn) {
        if (optimizer) optimizer.addEventListener(deleteCategoryBtn, 'click', deleteCategory);
        else deleteCategoryBtn.addEventListener('click', deleteCategory);
    }

    const cancelEditCategoryBtn = document.getElementById('cancelEditCategoryBtn');
    if (cancelEditCategoryBtn) {
        if (optimizer) optimizer.addEventListener(cancelEditCategoryBtn, 'click', () => closeModal('editCategoryModal'));
        else cancelEditCategoryBtn.addEventListener('click', () => closeModal('editCategoryModal'));
    }

    const updateCategoryBtn = document.getElementById('updateCategoryBtn');
    if (updateCategoryBtn) {
        if (optimizer) optimizer.addEventListener(updateCategoryBtn, 'click', updateCategory);
        else updateCategoryBtn.addEventListener('click', updateCategory);
    }

    // 编辑子项模态框
    const closeEditSubItemModal = document.getElementById('closeEditSubItemModal');
    if (closeEditSubItemModal) {
        if (optimizer) optimizer.addEventListener(closeEditSubItemModal, 'click', () => closeModal('editSubItemModal'));
        else closeEditSubItemModal.addEventListener('click', () => closeModal('editSubItemModal'));
    }

    const deleteSubItemBtn = document.getElementById('deleteSubItemBtn');
    if (deleteSubItemBtn) {
        if (optimizer) optimizer.addEventListener(deleteSubItemBtn, 'click', deleteSubItem);
        else deleteSubItemBtn.addEventListener('click', deleteSubItem);
    }

    const cancelEditSubItemBtn = document.getElementById('cancelEditSubItemBtn');
    if (cancelEditSubItemBtn) {
        if (optimizer) optimizer.addEventListener(cancelEditSubItemBtn, 'click', () => closeModal('editSubItemModal'));
        else cancelEditSubItemBtn.addEventListener('click', () => closeModal('editSubItemModal'));
    }

    const updateSubItemBtn = document.getElementById('updateSubItemBtn');
    if (updateSubItemBtn) {
        if (optimizer) optimizer.addEventListener(updateSubItemBtn, 'click', updateSubItem);
        else updateSubItemBtn.addEventListener('click', updateSubItem);
    }

    // 联系方式
    const submitContactBtn = document.getElementById('submitContactBtn');
    if (submitContactBtn) {
        if (optimizer) optimizer.addEventListener(submitContactBtn, 'click', submitContact);
        else submitContactBtn.addEventListener('click', submitContact);
    }

    const skipContactBtn = document.getElementById('skipContactBtn');
    if (skipContactBtn) {
        if (optimizer) optimizer.addEventListener(skipContactBtn, 'click', skipContact);
        else skipContactBtn.addEventListener('click', skipContact);
    }

    // 结果页
    const shareResultsBtn = document.getElementById('shareResultsBtn');
    if (shareResultsBtn) {
        if (optimizer) optimizer.addEventListener(shareResultsBtn, 'click', shareResults);
        else shareResultsBtn.addEventListener('click', shareResults);
    }

    const shareResultsImageBtn = document.getElementById('shareResultsImageBtn');
    if (shareResultsImageBtn) {
        if (optimizer) optimizer.addEventListener(shareResultsImageBtn, 'click', exportResultsImage);
        else shareResultsImageBtn.addEventListener('click', exportResultsImage);
    }

    const retakeTestBtn = document.getElementById('retakeTestBtn');
    if (retakeTestBtn) {
        if (optimizer) optimizer.addEventListener(retakeTestBtn, 'click', retakeTest);
        else retakeTestBtn.addEventListener('click', retakeTest);
    }
}

/**
 * 显示瓶子详细信息
 * @param {string} bottleType - 瓶子类型
 */
async function showBottleDetails(bottleType) {
    console.log('showBottleDetails 被调用，瓶子类型:', bottleType); // 调试信息
    
    // 显示加载状态
    showNotification(i18n.t('loading_bottle_details'), 'info');
    
    const bottleInfo = BottleTypes[bottleType];
    if (!bottleInfo) {
        console.error('未找到瓶子类型:', bottleType);
        showNotification(i18n.t('category_not_found') + ': ' + bottleType, 'error');
        return;
    }
    
    // 获取当前测试结果中该类型的分数
    const currentScore = Number(AppState.testResults[bottleType] || 0);
    const percentage = Math.round(currentScore);
    
    // 确定解释级别
    let interpretationLevel = 'low';
    if (percentage >= 70) {
        interpretationLevel = 'high';
    } else if (percentage >= 40) {
        interpretationLevel = 'medium';
    }
    
    const interpretation = bottleInfo.interpretations[interpretationLevel];
    
    // 获取该类别的子项列表 - 支持自定义瓶子类别
    let subItems = normalizeSubItemsForCategory(bottleType, BottleSubItems[bottleType] || []);
    
    // 如果是自定义瓶子类别，从后端获取子项
    if (!BottleSubItems[bottleType]) {
        try {
            const response = await fetch(`/api/admin/categories/${bottleType}/sub-items`);
            if (response.ok) {
                const responseData = await response.json().catch(() => ({}));
                const payload = responseData?.data || responseData || {};
                subItems = normalizeSubItemsForCategory(
                    bottleType,
                    payload.subItems || payload.subitems || []
                );
            }
        } catch (error) {
            console.error('获取自定义瓶子子项失败:', error);
        }
    }
    
    // 获取当前类别的子项涂色数据
    const categoryRatings = AppState.subItemRatings[bottleType] || {};
    
    // 生成子项涂色网格HTML
    const generateSubItemsGrid = () => {
        if (subItems.length === 0) {
            return '<div class="sub-items-empty" data-i18n="no_subitems">该类别暂无子项</div>';
        }
        
        return subItems.map(subItem => {
            const rating = categoryRatings[subItem.key] || 0;
            return `
                <div class="sub-item" data-category="${bottleType}" data-sub-key="${subItem.key}">
                    <div class="mini-bottle">
                        <div class="mini-bottle-liquid" style="height: ${rating}%; background: ${bottleInfo.color};"></div>
                    </div>
                    <div class="sub-item-label" data-i18n="subItems.${subItem.key}">${getLocalizedSubItemLabel(subItem)}</div>
                    <div class="sub-item-percentage">${rating}%</div>
                </div>
            `;
        }).join('');
    };
    
    // 创建详情弹窗
    const modal = document.createElement('div');
    modal.className = 'bottle-modal';
    
    // 翻译静态文本
    // 注意：有了 data-i18n 后，这里的翻译只是作为默认值
    let translatedName = bottleInfo.name;
    let translatedDescription = bottleInfo.description;
    let translatedInterpretation = interpretation;
    
    if (typeof window.i18n !== 'undefined' && !bottleInfo.isCustom) {
        translatedName = window.i18n.t(`categories.${bottleType}`);
        translatedDescription = window.i18n.t(`category_descriptions.${bottleType}`);
        translatedInterpretation = window.i18n.t(`interpretations.${bottleType}.${interpretationLevel}`);
    }
    
    modal.innerHTML = `
        <div class="bottle-modal-content">
            <div class="bottle-modal-header">
                <h3 data-i18n="categories.${bottleType}">${translatedName}</h3>
                <button class="bottle-modal-close" data-action="close-modal" aria-label="Close">
                    <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="bottle-modal-body">
                <div class="bottle-detail-display">
                    <div class="bottle-large-wrapper">
                        <div class="bottle-large">
                            <div class="bottle-liquid-large" style="height: ${percentage}%; background: ${bottleInfo.color};"></div>
                        </div>
                        <div class="bottle-label-large" data-i18n="categories.${bottleType}">${translatedName}</div>
                    </div>
                    <div class="bottle-info">
                        <h4 data-i18n="category_descriptions.${bottleType}">${translatedDescription}</h4>
                        <div class="bottle-score">
                            <span class="score-label" data-i18n="current_score">当前分数:</span>
                            <span class="score-value" style="color: ${bottleInfo.color};">${percentage}%</span>
                        </div>
                        <div class="bottle-interpretation">
                            <h5 data-i18n="explanation">解释说明:</h5>
                            <p data-i18n="interpretations.${bottleType}.${interpretationLevel}">${translatedInterpretation}</p>
                        </div>
                        <div class="bottle-modal-primary-action">
                            <button class="btn btn-primary btn-block" data-action="start-category-test" data-category="${bottleType}" data-i18n="start_specific_test">开始专项测试</button>
                        </div>
                        ${percentage === 0 ? 
                            `<div class="bottle-suggestion"><p data-i18n="suggestion_complete_test">💡 建议先完成测试以获得准确的分析结果</p></div>` : 
                            ''
                        }
                    </div>
                </div>
                
                <!-- 子项涂色区域 -->
                <div class="sub-items-section">
                    <div class="sub-items-header">
                        <h4 data-i18n="subitem_coloring">子项涂色</h4>
                        <p class="sub-items-instruction" data-i18n="subitem_coloring_instruction">点击或拖动迷你瓶子调节液体高度，表示接受程度（0-100%）</p>
                    </div>
                    <div class="sub-items-grid">
                        ${generateSubItemsGrid()}
                    </div>
                    <div class="sub-items-actions">
                        <button class="btn btn-primary" data-action="save-sub-ratings" data-category="${bottleType}" data-i18n="save_coloring">保存涂色</button>
                        <button class="btn btn-secondary" data-action="reset-sub-ratings" data-category="${bottleType}" data-i18n="reset_coloring">重置涂色</button>
                    </div>
                </div>
                
                <div class="bottle-modal-actions">
                    <button class="btn btn-finish-exit" data-action="close-modal" data-i18n="close">完成退出</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // 翻译动态生成的内容
    if (typeof window.i18n !== 'undefined') {
        console.log('Translating dynamic bottle details...');
        // 保存原始文本并应用当前语言
        window.i18n.saveOriginalTexts();
        window.i18n.applyLanguage();
    }
    
    // 添加动画效果
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
}

/**
 * 关闭瓶子详情弹窗
 */
/**
 * Close bottle details modal safely 安全关闭瓶子详情模态框
 * - Removes CSS class then removes DOM node only if parent exists
 */
function closeBottleModal() {
    const modal = document.querySelector('.bottle-modal');
    if (!modal) {
        return;
    }
    modal.classList.remove('show');
    setTimeout(() => {
        if (modal.parentNode) {
            modal.parentNode.removeChild(modal);
        }
    }, 300);
}

/**
 * 显示指定的页面区域
 * @param {string} sectionId - 要显示的区域ID
 */
function showSection(sectionId) {
    // 隐藏所有区域
    document.querySelectorAll('section').forEach(section => {
        section.classList.remove('active');
    });
    
    // 显示目标区域
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        AppState.currentSection = sectionId;
    }
}

/**
 * 更新导航栏状态
 * @param {string} activeSection - 当前活跃的区域
 */
function updateNavigation(activeSection) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${activeSection}`) {
            link.classList.add('active');
        }
    });
}

function setStandardTestView(isInProgress) {
    const prestart = document.getElementById('standardTestPrestart');
    const questionContainer = document.getElementById('questionContainer');
    const testNavigation = document.querySelector('.test-navigation');
    if (prestart) {
        prestart.classList.toggle('is-hidden', isInProgress);
    }
    if (questionContainer) {
        questionContainer.classList.toggle('is-hidden', !isInProgress);
    }
    if (testNavigation) {
        testNavigation.classList.toggle('is-hidden', !isInProgress);
    }
}

function showStandardTestPrestart() {
    if (StandardQuestions.length === 0) {
        showNotification(i18n.t('loading_data'), 'info');
        loadBackendConfig().then(() => {
            if (StandardQuestions.length > 0) {
                showStandardTestPrestart();
            } else {
                showNotification(i18n.t('error_loading_data'), 'error');
            }
        });
        return;
    }
    AppState.currentQuestion = 0;
    AppState.testAnswers = {};
    AppState.isTestInProgress = false;
    AppState.currentTestType = 'standard';
    AppState.currentCategory = null;
    AppState.standardQuestionSet = [];
    showSection('test');
    updateNavigation('test');
    setStandardTestView(false);
    updateStandardQuestionCountInputs(false);
    updatePrestartProgress();
}

function startStandardTest() {
    if (StandardQuestions.length === 0) {
        showNotification(i18n.t('loading_data'), 'info');
        loadBackendConfig().then(() => {
            if (StandardQuestions.length > 0) {
                startStandardTest();
            } else {
                showNotification(i18n.t('error_loading_data'), 'error');
            }
        });
        return;
    }
    AppState.currentQuestion = 0;
    AppState.testAnswers = {};
    clearSavedResultReference();
    AppState.isTestInProgress = true;
    AppState.currentTestType = 'standard';
    AppState.currentCategory = null;
    AppState.standardQuestionSet = buildStandardQuestionSet();
    showSection('test');
    updateNavigation('test');
    setStandardTestView(true);
    displayQuestion();
    updateProgress();
}

function startTest(category = null) {
    if (!category) {
        showStandardTestPrestart();
        return;
    }
    if (StandardQuestions.length === 0) {
        showNotification(i18n.t('loading_data'), 'info');
        loadBackendConfig().then(() => {
            if (StandardQuestions.length > 0) {
                startTest(category);
            } else {
                showNotification(i18n.t('error_loading_data'), 'error');
            }
        });
        return;
    }
    AppState.currentQuestion = 0;
    AppState.testAnswers = {};
    clearSavedResultReference();
    AppState.isTestInProgress = true;
    AppState.currentTestType = 'category';
    AppState.currentCategory = category;
    AppState.standardQuestionSet = [];
    showSection('test');
    updateNavigation('test');
    setStandardTestView(true);
    displayQuestion();
    updateProgress();
}

function buildStandardQuestionSet() {
    const total = StandardQuestions.length;
    if (total === 0) {
        return [];
    }
    const desired = getDesiredStandardQuestionCount(total);
    if (desired >= total) {
        const fullSet = StandardQuestions.slice();
        for (let i = fullSet.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [fullSet[i], fullSet[j]] = [fullSet[j], fullSet[i]];
        }
        return fullSet;
    }

    const groupedQuestions = {};
    StandardQuestions.forEach((question) => {
        const category = question?.category || 'uncategorized';
        if (!groupedQuestions[category]) {
            groupedQuestions[category] = [];
        }
        groupedQuestions[category].push(question);
    });

    const categories = Object.keys(groupedQuestions);
    const allocationMeta = categories.map((category) => {
        const poolSize = groupedQuestions[category].length;
        const exact = desired * (poolSize / total);
        const base = Math.min(poolSize, Math.floor(exact));
        return {
            category,
            poolSize,
            exact,
            base,
            assigned: base
        };
    });

    let assignedTotal = allocationMeta.reduce((sum, item) => sum + item.assigned, 0);
    let remaining = desired - assignedTotal;
    if (remaining > 0) {
        const byFraction = allocationMeta
            .slice()
            .sort((a, b) => {
                const fracDiff = (b.exact - b.base) - (a.exact - a.base);
                if (Math.abs(fracDiff) > 1e-9) {
                    return fracDiff;
                }
                return b.poolSize - a.poolSize;
            });
        for (let i = 0; i < byFraction.length && remaining > 0; i += 1) {
            if (byFraction[i].assigned < byFraction[i].poolSize) {
                byFraction[i].assigned += 1;
                remaining -= 1;
            }
        }
    }

    if (remaining > 0) {
        const bySpare = allocationMeta
            .slice()
            .sort((a, b) => (b.poolSize - b.assigned) - (a.poolSize - a.assigned));
        for (let i = 0; i < bySpare.length && remaining > 0; i += 1) {
            const spare = bySpare[i].poolSize - bySpare[i].assigned;
            if (spare <= 0) {
                continue;
            }
            const take = Math.min(spare, remaining);
            bySpare[i].assigned += take;
            remaining -= take;
        }
    }

    const selected = [];
    allocationMeta.forEach((meta) => {
        const pool = groupedQuestions[meta.category].slice();
        for (let i = pool.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        selected.push(...pool.slice(0, meta.assigned));
    });

    for (let i = selected.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [selected[i], selected[j]] = [selected[j], selected[i]];
    }
    return selected.slice(0, desired);
}

function getDesiredStandardQuestionCount(total) {
    const testInput = document.getElementById('standardQuestionCountInTest');
    const homeInput = document.getElementById('standardQuestionCount');
    const input = testInput || homeInput;
    let value = Number(input?.value || 40);
    if (Number.isNaN(value)) {
        value = 40;
    }
    if (total > 0 && value > total) {
        value = total;
        getStandardQuestionCountInputs().forEach(target => {
            target.value = String(value);
        });
        showNotification(i18n.t('standard_question_max_tip'), 'info');
    }
    if (value < 40) {
        value = Math.min(40, total || 40);
        getStandardQuestionCountInputs().forEach(target => {
            target.value = String(value);
        });
        showNotification(i18n.t('standard_question_min_tip'), 'info');
    }
    return value;
}

/**
 * 开始瓶子测试 - 独立的瓶子涂色测试流程
 */
function startBottleTest() {
    console.log('startBottleTest 函数被调用'); // 调试信息
    // 设置当前测试类型为瓶子测试
    AppState.currentTestType = 'bottle';
    AppState.isTestInProgress = false;
    
    // 重置瓶子测试结果为0（瓶子测试独立于标准测试）
    const bottleTestResults = {};
    Object.keys(BottleTypes).forEach(cat => {
        if (!BottleTypes[cat].isCustom) {
            bottleTestResults[cat] = 0;
        }
    });
    AppState.testResults = bottleTestResults;
    
    // 清空涂色数据（开始新的瓶子测试）
    AppState.subItemRatings = {};
    
    // 同步清除localStorage中的旧数据，确保初始显示0%
    try {
        const savedData = JSON.parse(localStorage.getItem('bdsmTestData') || '{}');
        savedData.testResults = bottleTestResults;
        savedData.subItemRatings = {};
        localStorage.setItem('bdsmTestData', JSON.stringify(savedData));
    } catch (e) {
        console.error('清除localStorage数据失败:', e);
    }
    
    // 立即更新瓶子显示为0%
    updateBottlesInContainer('.bottles-container');
    
    // 显示瓶子测试说明
    const modal = document.createElement('div');
    modal.className = 'bottle-modal';
    modal.innerHTML = `
        <div class="bottle-modal-content">
            <div class="bottle-modal-header">
                <h3 data-i18n="bottle_test_title">瓶子测试</h3>
                <button class="bottle-modal-close" data-action="close-bottle-test" aria-label="Close">
                    <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="bottle-modal-body">
                <div class="bottle-test-intro">
                    <h4 data-i18n="what_is_bottle_test">什么是瓶子测试？</h4>
                    <p data-i18n="bottle_test_intro_1">瓶子测试是一种直观的自我评估方式，通过为每个BDSM类别的具体子项进行"涂色"（设置接受程度百分比），来详细了解你的偏好。</p>
                    
                    <h4 data-i18n="how_to_take_test">如何进行测试？</h4>
                    <ul>
                        <li data-i18n="bottle_test_step_1">点击任意瓶子开始该类别的子项测试</li>
                        <li data-i18n="bottle_test_step_2">拖动或点击迷你瓶子调节液体高度（0-100%）</li>
                        <li data-i18n="bottle_test_step_3">百分比代表你对该子项的接受程度或兴趣度</li>
                        <li data-i18n="bottle_test_step_4">完成后记得保存你的涂色结果</li>
                    </ul>
                    
                    <h4 data-i18n="diff_from_standard">与标准测试的区别</h4>
                    <p data-i18n="bottle_test_intro_2">标准测试通过问卷形式评估整体倾向，而瓶子测试让你直接对具体的活动和偏好进行精确评分，更加个性化和详细。</p>
                </div>
                
                <div class="bottle-modal-actions">
                    <button class="btn btn-primary" data-action="start-bottle-test" data-i18n="start_bottle_test">开始瓶子测试</button>
                    <button class="btn btn-secondary" data-action="close-bottle-test" data-i18n="cancel">取消</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // 应用翻译
    if (typeof window.i18n !== 'undefined' && window.i18n.applyLanguage) {
        window.i18n.applyLanguage();
    }
    
    // 添加动画效果
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
}

/**
 * 关闭瓶子测试模态框
 */
function closeBottleTestModal() {
    const modal = document.querySelector('.bottle-modal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

/**
 * 获取当前使用的题目列表
 */
function getCurrentQuestions() {
    if (AppState.currentTestType === 'custom_execution' && AppState.activeCustomTest) {
        return AppState.activeCustomTest.questions;
    }
    
    if (AppState.currentTestType === 'category' && AppState.currentCategory) {
        return StandardQuestions.filter(q => q.category === AppState.currentCategory);
    }
    if (AppState.currentTestType === 'standard' && AppState.standardQuestionSet.length) {
        return AppState.standardQuestionSet;
    }
    return StandardQuestions;
}

function shouldIgnoreManualAdvance() {
    if (!AppState.lastAutoAdvanceAt) {
        return false;
    }
    return Date.now() - AppState.lastAutoAdvanceAt < 350;
}

/**
 * 显示当前问题
 */
function displayQuestion() {
    const questions = getCurrentQuestions();
    const question = questions[AppState.currentQuestion];
    const container = document.getElementById('questionContainer');
    
    if (!question) {
        finishTest();
        return;
    }

    // 处理题目文本多语言
    const questionText = getQuestionText(question.text);
    const isMultiLang = typeof question.text === 'object';
    
    const currentLang = (typeof i18n !== 'undefined' && i18n.currentLanguage) ? i18n.currentLanguage : 'zh-CN';
    const resolveQuestionLabel = (labels, index) => {
        const fallbackKey = index === 0 ? 'completely_disagree' : 'completely_agree';
        const translatedFallback = typeof i18n !== 'undefined' ? i18n.t(fallbackKey) : (index === 0 ? '完全不同意' : '完全同意');
        if (!labels) {
            return translatedFallback;
        }
        if (Array.isArray(labels)) {
            const labelItem = labels[index] ?? labels[0];
            if (typeof labelItem === 'object' && labelItem !== null) {
                return labelItem[currentLang] || labelItem['zh-CN'] || labelItem['en-US'] || Object.values(labelItem)[0] || translatedFallback;
            }
            if (typeof labelItem === 'string') {
                if (labelItem === '完全不同意' || labelItem === '完全同意') {
                    return translatedFallback;
                }
                return labelItem;
            }
            return translatedFallback;
        }
        if (typeof labels === 'object') {
            const localizedLabels = labels[currentLang] || labels['zh-CN'] || labels['en-US'] || Object.values(labels)[0];
            if (Array.isArray(localizedLabels)) {
                return localizedLabels[index] || localizedLabels[0] || translatedFallback;
            }
        }
        return translatedFallback;
    };

    // 构建HTML
    let html = '<div class="question">';
    html += '<div class="question-meta">';
    
    // Category Chip
    if (question.category === 'custom') {
        const customLabel = typeof i18n !== 'undefined' ? i18n.t('custom') : '自定义';
        html += `<span class="category-chip" data-i18n="custom">${customLabel}</span>`;
    } else {
        const catName = (BottleTypes[question.category] && BottleTypes[question.category].name) || question.category;
        html += `<span class="category-chip" data-i18n="categories.${question.category}">${catName}</span>`;
    }
    html += '</div>';

    // Question Text
    if (isMultiLang || question.category === 'custom') {
        // 自定义题目或多语言对象，直接显示文本，不使用 data-i18n
        html += `<h3>${questionText}</h3>`;
    } else {
        // 标准题目，使用 data-i18n
        html += `<h3 data-i18n="questions.${question.id}.text">${questionText}</h3>`;
    }

    if (question.type === 'text') {
        const answer = AppState.testAnswers[question.id] || '';
        html += `
            <div class="text-answer-container">
                <textarea 
                    class="question-textarea" 
                    id="questionTextAnswer" 
                    rows="4" 
                    placeholder="请输入您的回答..."
                    data-i18n-placeholder="input_answer_placeholder"
                >${answer}</textarea>
            </div>
        `;
    } else {
        html += `
            <div class="slider-container">
                <input type="range" 
                       class="slider" 
                       id="questionSlider"
                       min="${question.min}" 
                       max="${question.max}" 
                       value="${AppState.testAnswers[question.id] || 0}">
                <div class="slider-labels">
        `;

        // Labels
        if (question.category === 'custom' || isMultiLang) {
            const minLabelText = resolveQuestionLabel(question.labels, 0);
            const maxLabelText = resolveQuestionLabel(question.labels, 1);
            html += `<span>${minLabelText}</span><span>${maxLabelText}</span>`;
        } else {
            html += `
                <span data-i18n="questions.${question.id}.label_min">${question.labels[0]}</span>
                <span data-i18n="questions.${question.id}.label_max">${question.labels[1]}</span>
            `;
        }

        html += `
                </div>
                <div class="hint-text" data-i18n="slider_hint">拖动滑块选择偏好强度（1-10），右边更强烈</div>
                <div class="slider-value" id="sliderValue">
                    ${AppState.testAnswers[question.id] || 0}
                </div>
            </div>
        `;
    }
    
    html += '</div>'; // End question div
    
    container.innerHTML = html;
    
    // 绑定事件
    if (question.type === 'text') {
        const textarea = document.getElementById('questionTextAnswer');
        if (textarea) {
            textarea.addEventListener('input', function() {
                AppState.testAnswers[question.id] = this.value;
            });
        }
    } else {
        // 绑定滑块事件
        const slider = document.getElementById('questionSlider');
        if (slider) {
            slider.addEventListener('input', function() {
                updateSliderValue(this.value);
            });
            slider.addEventListener('change', function() {
                updateSliderValue(this.value);
                if (AppState.currentTestType === 'standard') {
                    AppState.lastAutoAdvanceAt = Date.now();
                    nextQuestion();
                }
            });
        }
    }
    
    // 更新按钮状态
    document.getElementById('prevBtn').disabled = AppState.currentQuestion === 0;
    const nextBtn = document.getElementById('nextBtn');
    if (nextBtn) {
        const isLastQuestion = AppState.currentQuestion === questions.length - 1;
        const nextText = typeof i18n !== 'undefined' ? i18n.t('next') : '下一题';
        const finishText = typeof i18n !== 'undefined' ? i18n.t('finish') : '完成';
        nextBtn.textContent = isLastQuestion ? finishText : nextText;
        nextBtn.setAttribute('data-i18n', isLastQuestion ? 'finish' : 'next');
    }
        
    // 如果有i18n，应用翻译（主要针对 hint-text 和 标准题目的 data-i18n）
    if (typeof i18n !== 'undefined' && i18n.applyLanguage) {
        i18n.applyLanguage();
    }
}

/**
 * 更新滑块值显示
 * @param {number} value - 滑块当前值
 */
function updateSliderValue(value) {
    document.getElementById('sliderValue').textContent = value;
    
    // 保存当前答案
    const questions = getCurrentQuestions();
    const question = questions[AppState.currentQuestion];
    AppState.testAnswers[question.id] = parseInt(value);
}

/**
 * 上一题
 */
function previousQuestion() {
    if (AppState.currentQuestion > 0) {
        AppState.currentQuestion--;
        displayQuestion();
        updateProgress();
    }
}

/**
 * 下一题
 */
function nextQuestion() {
    // 保存当前答案
    const slider = document.getElementById('questionSlider');
    const textarea = document.getElementById('questionTextAnswer');
    const questions = getCurrentQuestions();
    const question = questions[AppState.currentQuestion];
    
    if (slider) {
        AppState.testAnswers[question.id] = parseInt(slider.value);
    } else if (textarea) {
        AppState.testAnswers[question.id] = textarea.value;
    }
    
    if (AppState.currentQuestion < questions.length - 1) {
        AppState.currentQuestion++;
        displayQuestion();
        updateProgress();
    } else {
        finishTest();
    }
}

/**
 * 更新进度条
 */
function updateProgress() {
    const questions = getCurrentQuestions();
    const progress = ((AppState.currentQuestion + 1) / questions.length) * 100;
    document.getElementById('progressFill').style.width = `${progress}%`;
    document.getElementById('currentQuestion').textContent = AppState.currentQuestion + 1;
    document.getElementById('totalQuestions').textContent = questions.length;
}

function clampPercentage(value) {
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
        return 0;
    }
    return Math.max(0, Math.min(100, numericValue));
}

function normalizeQuestionAnswerScore(question, answer) {
    const minValue = Number(question?.min ?? 1);
    const maxValue = Number(question?.max ?? 10);
    const numericAnswer = Number(answer);
    if (!Number.isFinite(minValue) || !Number.isFinite(maxValue) || !Number.isFinite(numericAnswer) || maxValue <= minValue) {
        return null;
    }
    const normalizedAnswer = question.reverse ? (maxValue + minValue - numericAnswer) : numericAnswer;
    const boundedAnswer = Math.min(maxValue, Math.max(minValue, normalizedAnswer));
    const scorePercent = ((boundedAnswer - minValue) / (maxValue - minValue)) * 100;
    return clampPercentage(scorePercent);
}

function getScoreStats(values) {
    const sanitized = (Array.isArray(values) ? values : [])
        .map(value => Number(value))
        .filter(value => Number.isFinite(value))
        .map(clampPercentage);
    if (sanitized.length === 0) {
        return {
            count: 0,
            mean: 50,
            stdDev: 35,
            consistency: 0.5,
            peak: 50
        };
    }
    const mean = sanitized.reduce((acc, value) => acc + value, 0) / sanitized.length;
    const variance = sanitized.reduce((acc, value) => {
        const diff = value - mean;
        return acc + diff * diff;
    }, 0) / sanitized.length;
    const stdDev = Math.sqrt(variance);
    const consistency = 1 - Math.min(1, stdDev / 35);
    const peak = sanitized.reduce((maxValue, value) => Math.max(maxValue, value), 0);
    return {
        count: sanitized.length,
        mean,
        stdDev,
        consistency,
        peak
    };
}

function buildScientificScoreModel(values, options = {}) {
    const baseline = clampPercentage(options.baseline ?? 50);
    const priorWeight = Math.max(0, Number(options.priorWeight ?? 2));
    const coverageRaw = Number(options.coverage ?? 1);
    const coverage = Math.max(0, Math.min(1, Number.isFinite(coverageRaw) ? coverageRaw : 1));
    const minTrust = Math.max(0.2, Math.min(0.9, Number(options.minTrust ?? 0.35)));
    const stats = getScoreStats(values);
    const denominator = stats.count + priorWeight;
    const shrunkMean = denominator > 0 ? ((stats.mean * stats.count) + (baseline * priorWeight)) / denominator : baseline;
    const consistencyEffect = (stats.consistency - 0.5) * 14;
    const peakEffect = Math.max(0, stats.peak - 75) * 0.06;
    const coverageEffect = (coverage - 1) * 24;
    const confidence = clampPercentage(((coverage * 0.7) + (stats.consistency * 0.3)) * 100);
    const trust = Math.max(minTrust, confidence / 100);
    const rawScore = shrunkMean + consistencyEffect + peakEffect + coverageEffect;
    const score = clampPercentage((rawScore * trust) + (baseline * (1 - trust)));
    return {
        score: Math.round(score),
        confidence: Math.round(confidence),
        mean: Math.round(stats.mean * 100) / 100,
        stdDev: Math.round(stats.stdDev * 100) / 100,
        consistency: Math.round(stats.consistency * 1000) / 1000,
        answeredCount: stats.count
    };
}

function calculateStandardScientificResults(questions) {
    const categoryValues = {};
    const categoryTotals = {};
    const globalValues = [];
    (questions || []).forEach(question => {
        if (!question || !question.category) {
            return;
        }
        const category = question.category;
        categoryTotals[category] = (categoryTotals[category] || 0) + 1;
        const answer = AppState.testAnswers[question.id];
        if (answer === undefined) {
            return;
        }
        const scorePercent = normalizeQuestionAnswerScore(question, answer);
        if (scorePercent === null) {
            return;
        }
        if (!categoryValues[category]) {
            categoryValues[category] = [];
        }
        categoryValues[category].push(scorePercent);
        globalValues.push(scorePercent);
    });
    const baselineStats = getScoreStats(globalValues);
    const baseline = baselineStats.count > 0 ? baselineStats.mean : 50;
    const categorySet = new Set([
        ...Object.keys(BottleTypes || {}),
        ...Object.keys(categoryTotals),
        ...Object.keys(categoryValues)
    ]);
    const results = {};
    const metrics = {};
    categorySet.forEach(category => {
        const values = categoryValues[category] || [];
        const total = categoryTotals[category] || values.length;
        if (values.length === 0) {
            results[category] = 0;
            metrics[category] = {
                method: 'standard-scientific-v2',
                score: 0,
                confidence: 0,
                coverage: total > 0 ? 0 : 100,
                answeredCount: 0,
                totalCount: total
            };
            return;
        }
        const coverage = total > 0 ? values.length / total : 1;
        const model = buildScientificScoreModel(values, {
            baseline,
            priorWeight: 3,
            coverage,
            minTrust: 0.4
        });
        results[category] = model.score;
        metrics[category] = {
            ...model,
            method: 'standard-scientific-v2',
            coverage: Math.round(clampPercentage(coverage * 100)),
            totalCount: total
        };
    });
    return { results, metrics };
}

function calculateBottleScientificResults(baseResults = {}) {
    const results = { ...baseResults };
    const metrics = {};
    const categorySet = new Set([
        ...Object.keys(BottleTypes || {}),
        ...Object.keys(AppState.subItemRatings || {})
    ]);
    categorySet.forEach(category => {
        const ratings = AppState.subItemRatings[category] || {};
        const ratedValues = Object.values(ratings)
            .map(value => Number(value))
            .filter(value => Number.isFinite(value))
            .map(clampPercentage);
        const definedSubItems = Array.isArray(BottleSubItems[category]) ? BottleSubItems[category].length : 0;
        const totalCount = definedSubItems > 0 ? definedSubItems : ratedValues.length;
        if (totalCount <= 0) {
            return;
        }
        const ratedCount = ratedValues.length;
        if (ratedCount === 0) {
            return;
        }
        const coverage = totalCount > 0 ? ratedCount / totalCount : 0;
        const neutralPaddingCount = Math.max(0, totalCount - ratedCount);
        const scoringValues = neutralPaddingCount > 0
            ? ratedValues.concat(new Array(neutralPaddingCount).fill(50))
            : ratedValues;
        const model = buildScientificScoreModel(scoringValues, {
            baseline: 50,
            priorWeight: 2.5,
            coverage,
            minTrust: 0.3
        });
        results[category] = model.score;
        metrics[category] = {
            ...model,
            method: 'bottle-scientific-v2',
            coverage: Math.round(clampPercentage(coverage * 100)),
            ratedCount,
            totalCount
        };
    });
    return { results, metrics };
}

/**
 * 完成测试并计算结果
 */
function finishTest() {
    console.log('finishTest called from:', new Error().stack);
    AppState.isTestInProgress = false;
    calculateResults();
    showResults();
    saveResults();
}

/**
 * 计算测试结果
 */
function calculateResults() {
    const results = {};
    const questions = getCurrentQuestions();
    const metrics = {};

    if (AppState.currentTestType === 'custom_execution') {
        const testName = AppState.activeCustomTest.name;
        const resultKey = 'custom_' + AppState.activeCustomTest.id;

        if (!BottleTypes[resultKey]) {
            BottleTypes[resultKey] = {
                name: testName,
                description: AppState.activeCustomTest.description,
                color: '#8b5cf6', // Default purple
                interpretations: {
                    low: typeof i18n !== 'undefined' ? i18n.t('low_match') : '低匹配度',
                    medium: typeof i18n !== 'undefined' ? i18n.t('medium_match') : '中等匹配度',
                    high: typeof i18n !== 'undefined' ? i18n.t('high_match') : '高匹配度'
                },
                isCustom: true
            };
        }

        const values = [];
        questions.forEach(question => {
            const answer = AppState.testAnswers[question.id];
            if (answer !== undefined) {
                const scorePercent = normalizeQuestionAnswerScore(question, answer);
                if (scorePercent === null) {
                    return;
                }
                values.push(scorePercent);
            }
        });

        if (values.length > 0) {
            const coverage = questions.length > 0 ? values.length / questions.length : 1;
            const model = buildScientificScoreModel(values, {
                baseline: 50,
                priorWeight: 1.5,
                coverage,
                minTrust: 0.35
            });
            results[resultKey] = model.score;
            metrics[resultKey] = {
                ...model,
                method: 'custom-scientific-v2',
                coverage: Math.round(clampPercentage(coverage * 100)),
                totalCount: questions.length
            };
        } else {
            results[resultKey] = 0;
            metrics[resultKey] = {
                method: 'custom-scientific-v2',
                score: 0,
                confidence: 0,
                coverage: 0,
                answeredCount: 0,
                totalCount: questions.length
            };
        }
    } else if (AppState.currentTestType === 'bottle') {
        const bottleResult = calculateBottleScientificResults(results);
        Object.assign(results, bottleResult.results);
        Object.assign(metrics, bottleResult.metrics);
    } else {
        const standardResult = calculateStandardScientificResults(questions);
        Object.assign(results, standardResult.results);
        Object.assign(metrics, standardResult.metrics);
    }

    AppState.testResults = results;
    AppState.testMetrics = metrics;
}

/**
 * 显示测试结果
 */
function showResults() {
    showSection('results');
    updateNavigation('results');
    
    // 更新瓶子显示
    updateBottleDisplay();
    bindResultBottleShareActions();
    syncShareSingleBottleToggle();
    
    // 显示结果分析
    displayResultsAnalysis();
    
    // 在瓶子测试上下文隐藏试卷重新测试按钮
    const retakeBtn = document.querySelector('button[onclick="retakeTest()"]');
    if (retakeBtn) {
        if (AppState.currentTestType === 'bottle') {
            retakeBtn.classList.add('hidden');
        } else {
            retakeBtn.classList.remove('hidden');
            retakeBtn.classList.add('show');
        }
    }
    
    // 显示联系方式表单
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.classList.remove('hidden');
        contactForm.classList.add('show');
    }
}

/**
 * 获取分享图片专用标题文案
 * @returns {{distributionTitle: string, top3Title: string, qrTitle: string}}
 */
function getShareImageLabels() {
    const lang = typeof i18n !== 'undefined' ? i18n.currentLanguage : 'zh-CN';
    if (lang === 'en-US') {
        return {
            distributionTitle: 'Preference Breakdown',
            top3Title: 'Top 3 Preferences',
            qrTitle: 'Contact QR'
        };
    }
    if (lang === 'ja-JP') {
        return {
            distributionTitle: '好みの分布',
            top3Title: '上位3つの好み',
            qrTitle: '連絡先QR'
        };
    }
    if (lang === 'zh-TW') {
        return {
            distributionTitle: '偏好分佈',
            top3Title: '前三偏好',
            qrTitle: '聯絡方式 QR'
        };
    }
    return {
        distributionTitle: '偏好分布',
        top3Title: '你的前三偏好',
        qrTitle: '联系方式 QR'
    };
}

/**
 * 构建分享结果图片的HTML内容
 * @param {string} bottlesHtml - 瓶子区域HTML
 * @param {string} analysisHtml - 分析区域HTML
 * @param {string} titleText - 标题文本
 * @param {string} scanText - 扫描提示文本
 * @param {string} telegramText - Telegram文案
 * @param {string} xText - X文案
 * @returns {string}
 */
function buildShareImageHtml(bottlesHtml, analysisHtml, titleText, scanText, telegramText, xText, options = {}) {
    const isMobile = !!options.isMobile;
    const outerPadding = isMobile ? 16 : 24;
    const sectionPadding = isMobile ? 16 : 24;
    const titleFontSize = isMobile ? 24 : 28;
    const cardTitleFontSize = isMobile ? 16 : 18;
    const labels = getShareImageLabels();
    return `
        <div style="background: #0b1020; border-radius: 0; padding: ${outerPadding}px; color: #e2e8f0;">
            <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); border-radius: 16px; padding: ${sectionPadding}px; color: #ffffff; text-align: center; box-shadow: 0 12px 18px -6px rgba(0, 0, 0, 0.4), 0 4px 8px -2px rgba(0, 0, 0, 0.2);">
                <div style="font-size: ${titleFontSize}px; font-weight: 800; letter-spacing: -0.025em; margin-bottom: 4px;">${titleText}</div>
                <div style="font-size: 13px; opacity: 0.9; font-weight: 500;">${new Date().toLocaleString()}</div>
            </div>
            
            <div style="margin-top: 24px; background: #111827; border-radius: 16px; box-shadow: 0 6px 10px -2px rgba(0, 0, 0, 0.35), 0 3px 6px -2px rgba(0, 0, 0, 0.2); padding: ${sectionPadding}px; border: 1px solid #334155;">
                <div style="font-size: ${cardTitleFontSize}px; font-weight: 700; color: #e2e8f0; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                    <span style="display: block; width: 4px; height: 20px; background: #60a5fa; border-radius: 2px;"></span>
                    ${labels.distributionTitle}
                </div>
                <div class="results-share-bottles-grid" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(${isMobile ? 140 : 120}px, 1fr)); gap: ${isMobile ? 10 : 12}px;">${bottlesHtml}</div>
            </div>

            <div style="margin-top: 24px; background: #111827; border-radius: 16px; box-shadow: 0 6px 10px -2px rgba(0, 0, 0, 0.35), 0 3px 6px -2px rgba(0, 0, 0, 0.2); padding: ${sectionPadding}px; border: 1px solid #334155;">
                <div style="font-size: ${cardTitleFontSize}px; font-weight: 700; color: #e2e8f0; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                    <span style="display: block; width: 4px; height: 20px; background: #60a5fa; border-radius: 2px;"></span>
                    ${labels.top3Title}
                </div>
                <div id="shareAnalysisContainer" style="color:#e2e8f0;">${analysisHtml}</div>
            </div>

            <div style="margin-top: 24px; background: #111827; border-radius: 16px; border: 1px solid #334155; padding: ${sectionPadding}px;">
                <div style="display:flex; justify-content: space-between; align-items:center; margin-bottom: 16px;">
                    <div style="font-size: 16px; font-weight: 700; color: #e2e8f0;">${labels.qrTitle}</div>
                    <div style="font-size: 12px; color: #94a3b8;">${scanText}</div>
                </div>
                <div style="display:flex; gap: 24px; justify-content:center;">
                    <div style="display:flex; flex-direction:column; align-items:center;">
                        <div style="width:100px; height:100px; background:#1f2937; border-radius: 12px; border:1px solid #334155; display:flex; align-items:center; justify-content:center; font-size:14px; color:#cbd5e1; font-weight: 500;">TG</div>
                        <span style="margin-top:8px; font-size:12px; color:#cbd5e1; font-weight: 500;">${telegramText}</span>
                    </div>
                    <div style="display:flex; flex-direction:column; align-items:center;">
                        <div style="width:100px; height:100px; background:#1f2937; border-radius: 12px; border:1px solid #334155; display:flex; align-items:center; justify-content:center; font-size:14px; color:#cbd5e1; font-weight: 500;">X</div>
                        <span style="margin-top:8px; font-size:12px; color:#cbd5e1; font-weight: 500;">${xText}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function getShareImageRenderConfig() {
    const isMobile = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
    return {
        isMobile,
        width: isMobile ? 720 : 1080,
        scale: isMobile ? 1.6 : 2
    };
}

async function triggerImageDownload(canvas, filename) {
    if (!canvas) {
        return;
    }
    const renderConfig = getShareImageRenderConfig();
    const isMobile = renderConfig.isMobile;
    const blob = await new Promise((resolve) => {
        if (!canvas.toBlob) {
            resolve(null);
            return;
        }
        canvas.toBlob((targetBlob) => resolve(targetBlob), 'image/png');
    });

    if (blob && isMobile && typeof navigator !== 'undefined' && navigator.share) {
        try {
            const file = typeof File !== 'undefined' ? new File([blob], filename, { type: 'image/png' }) : null;
            if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: filename
                });
                return;
            }
        } catch (error) {
            console.warn('移动端系统分享失败，回退到浏览器方式:', error);
        }
    }

    if (blob) {
        const blobUrl = URL.createObjectURL(blob);
        if (isMobile) {
            const mobilePreview = window.open(blobUrl, '_blank');
            if (!mobilePreview) {
                const link = document.createElement('a');
                link.href = blobUrl;
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
            setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
            return;
        }
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
        return;
    }

    const dataUrl = canvas.toDataURL('image/png');
    if (isMobile) {
        window.open(dataUrl, '_blank');
        return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Export results as image 导出测试结果为图片
 * - Captures current results (bottles + analysis) into a single PNG
 * - Appends QR code section (WeChat / QQ / Telegram) at bottom
 */
async function exportResultsImage() {
    try {
        // 若 html2canvas 可用，使用DOM截图；否则回退到Canvas绘制
        if (typeof html2canvas === 'function') {
            const bottlesHtml = document.getElementById('resultsBottles')?.innerHTML || '';
            const analysisHtml = (document.getElementById('resultsAnalysis')?.innerHTML || '')
                .replace(/id="mainTraitRadar"/g, 'id="shareTraitRadar"');
            const renderConfig = getShareImageRenderConfig();
            
            // 获取翻译文本
            const titleText = typeof i18n !== 'undefined' ? i18n.t('test_results') : 'BDSM 测试结果';
            const scanText = typeof i18n !== 'undefined' ? i18n.t('scan_qr_contact') : '扫描二维码联系我（图片内可替换为真实二维码）';
            const telegramText = typeof i18n !== 'undefined' ? i18n.t('telegram') : 'Telegram';
            const xText = 'X';
            
            const wrapper = document.createElement('div');
            wrapper.className = 'results-share-wrapper';
            wrapper.style.position = 'fixed';
            wrapper.style.left = '-9999px';
            wrapper.style.top = '0';
            wrapper.style.background = 'transparent';
            wrapper.style.color = '#111827';
            wrapper.style.fontFamily = 'Noto Sans SC, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif';
            wrapper.style.width = `${renderConfig.width}px`;
            wrapper.style.padding = '0';
            wrapper.style.boxSizing = 'border-box';
            wrapper.innerHTML = buildShareImageHtml(
                bottlesHtml,
                analysisHtml,
                titleText,
                scanText,
                telegramText,
                xText,
                { isMobile: renderConfig.isMobile }
            );
            document.body.appendChild(wrapper);
            styleShareImageBottles(wrapper);
            const mainTraitValues = getMainTraitValues(AppState.testResults);
            renderRadarChart('shareTraitRadar', mainTraitValues);
            const canvas = await html2canvas(wrapper, {
                backgroundColor: '#0b1020',
                scale: renderConfig.scale,
                useCORS: true
            });
            await triggerImageDownload(canvas, `BDSM-Results-${Date.now()}.png`);
            document.body.removeChild(wrapper);
            return;
        }
        // Canvas回退：按当前结果手绘图像
        await exportResultsImageCanvas();
    } catch (error) {
        console.error('导出结果图片失败:', error);
        showNotification(i18n.t('export_image_error'), 'error');
    }
}

/**
 * 优化分享图片中的瓶子布局与样式
 * @param {HTMLElement} wrapper - 分享图片容器
 */
function styleShareImageBottles(wrapper) {
    if (!wrapper) return;
    const shareButtons = wrapper.querySelectorAll('.bottle-share-btn');
    shareButtons.forEach(button => button.remove());
    
    // 移除提示文字
    const hints = wrapper.querySelectorAll('.report-section-hint');
    hints.forEach(hint => hint.style.display = 'none');

    const bottleItems = wrapper.querySelectorAll('.bottle-item');
    bottleItems.forEach(item => {
        item.style.background = '#0f172a';
        item.style.borderRadius = '10px';
        item.style.padding = '10px 8px';
        item.style.border = '1px solid #64748b';
        item.style.boxShadow = '0 6px 16px 0 rgba(0, 0, 0, 0.45)';
        item.style.display = 'flex';
        item.style.flexDirection = 'column';
        item.style.alignItems = 'center';
        item.style.gap = '6px';
    });
    
    // 强制分析内容颜色
    const analysisContainer = wrapper.querySelector('#shareAnalysisContainer');
    if (analysisContainer) {
        // 设置整体文字颜色为浅色
        analysisContainer.style.color = '#e2e8f0';
        
        // 标题
        const headers = analysisContainer.querySelectorAll('h4, .report-title, .report-section-header');
        headers.forEach(el => {
            el.style.color = '#e2e8f0';
            if (el.tagName === 'H4' || el.classList.contains('report-title')) {
                el.style.fontWeight = '700';
                el.style.fontSize = '18px';
                el.style.marginBottom = '12px';
            }
        });
        
        // 描述文字
        const notes = analysisContainer.querySelectorAll('.report-note, .report-by');
        notes.forEach(el => {
            el.style.color = '#94a3b8';
            el.style.fontSize = '14px';
        });

        // 徽章
        const badges = analysisContainer.querySelectorAll('.trait-badge');
        badges.forEach(el => {
            el.style.background = '#0f172a';
            el.style.border = '1px solid #64748b';
            el.style.borderRadius = '6px';
            el.style.color = '#e2e8f0';
            el.style.fontWeight = '500';
            el.style.padding = '4px 8px';
            // 确保徽章内的文字也是浅色
            const label = el.querySelector('.badge-label');
            if (label) label.style.color = '#e2e8f0';
        });

        // 进度条标签和数值
        const barLabels = analysisContainer.querySelectorAll('.bar-label, .bar-value, .distribution-name, .distribution-score, .trait-desc');
        barLabels.forEach(el => {
            el.style.color = '#e2e8f0';
            el.style.fontWeight = '500';
            el.style.fontSize = '14px';
        });

        // 进度条轨道背景
        const barTracks = analysisContainer.querySelectorAll('.bar-track, .distribution-bar');
        barTracks.forEach(el => {
            el.style.background = '#0b1220';
            el.style.border = '1px solid #64748b';
            el.style.borderRadius = '4px';
            el.style.height = '12px';
        });
        
        // 进度条填充颜色增强
        const bars = analysisContainer.querySelectorAll('.bar-track span, .distribution-bar span');
        bars.forEach(el => {
            el.style.opacity = '1'; 
            el.style.borderRadius = '4px';
        });

        // 雷达图标签
        const radarLabels = analysisContainer.querySelectorAll('.radar-label');
        radarLabels.forEach(el => {
            el.style.color = '#ffffff'; // 使用纯白以确保对比度
            el.style.fontWeight = '700';
            el.style.background = 'transparent'; // 移除背景以匹配网页版
            el.style.padding = '0';
            el.style.borderRadius = '0';
            el.style.fontSize = '20px'; // 明确使用 px，避免 rem 计算问题 (1.2rem approx 19.2px)
            el.style.textShadow = '0 0 4px rgba(0, 0, 0, 0.8)'; // 添加阴影提高可读性
            el.style.boxShadow = 'none';
            // 确保定位属性被保留，有时 html2canvas 需要明确的定位上下文
            el.style.position = 'absolute'; 
            el.style.zIndex = '100';
        });
    }

    const labels = wrapper.querySelectorAll('.bottle-label-top');
    labels.forEach(label => {
        label.style.fontSize = '12px';
        label.style.fontWeight = '600';
        label.style.color = '#e2e8f0';
    });
    const descriptions = wrapper.querySelectorAll('.bottle-description');
    descriptions.forEach(desc => {
        desc.style.fontSize = '11px';
        desc.style.color = '#94a3b8';
        desc.style.textAlign = 'center';
        desc.style.minHeight = '24px';
        desc.style.lineHeight = '1.3';
    });
    const percentages = wrapper.querySelectorAll('.bottle-percentage');
    percentages.forEach(percent => {
        percent.style.fontSize = '12px';
        percent.style.fontWeight = '600';
        percent.style.color = '#a5b4fc';
    });
    const bottles = wrapper.querySelectorAll('.bottle');
    bottles.forEach(bottle => {
        bottle.style.background = 'linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(15, 23, 42, 0.85) 100%)';
        bottle.style.border = '2px solid rgba(226, 232, 240, 0.85)';
        bottle.style.borderRadius = '14px 14px 10px 10px';
        bottle.style.boxShadow = 'inset 0 2px 10px rgba(255, 255, 255, 0.18), inset 0 -6px 12px rgba(0, 0, 0, 0.6), 0 10px 20px rgba(0, 0, 0, 0.45)';
        bottle.style.transform = 'scale(0.92)';
        bottle.style.marginBottom = '-2px';
    });

    const bottleLiquids = wrapper.querySelectorAll('.bottle-liquid');
    bottleLiquids.forEach(liquid => {
        liquid.style.borderTop = '2px solid rgba(255, 255, 255, 0.8)';
        liquid.style.filter = 'brightness(1.2) saturate(1.2)';
        liquid.style.boxShadow = 'inset 0 2px 8px rgba(255, 255, 255, 0.35), 0 -2px 8px rgba(0, 0, 0, 0.3)';
    });

    const badgeCircles = wrapper.querySelectorAll('.badge-circle');
    badgeCircles.forEach(circle => {
        let accent = '#22c55e'; // 亮绿色
        
        // 从父元素获取 --value 变量 (因为变量定义在 .trait-badge 上)
        const parentBadge = circle.closest('.trait-badge');
        let value = '0';
        
        if (parentBadge) {
             // 优先尝试从内联样式获取
             value = parentBadge.style.getPropertyValue('--value')?.trim();
             // 如果内联没有，尝试计算样式
             if (!value) {
                 value = getComputedStyle(parentBadge).getPropertyValue('--value')?.trim();
             }
        }
        
        if (!value) value = '0';
        // 移除可能存在的百分号
        value = value.replace('%', '');

        // html2canvas 对 conic-gradient 支持不佳，改用 SVG 绘制圆环进度
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        const size = 48; // badge-circle 大小
        const strokeWidth = 4;
        const radius = (size - strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (parseFloat(value) / 100) * circumference;

        svg.setAttribute("width", "100%");
        svg.setAttribute("height", "100%");
        svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
        svg.style.position = "absolute";
        svg.style.top = "0";
        svg.style.left = "0";
        svg.style.transform = "rotate(-90deg)"; // 从12点方向开始

        // 背景圆环
        const bgCircle = document.createElementNS(ns, "circle");
        bgCircle.setAttribute("cx", size / 2);
        bgCircle.setAttribute("cy", size / 2);
        bgCircle.setAttribute("r", radius);
        bgCircle.setAttribute("fill", "none");
        bgCircle.setAttribute("stroke", "rgba(226, 232, 240, 0.2)");
        bgCircle.setAttribute("stroke-width", strokeWidth);
        svg.appendChild(bgCircle);

        // 进度圆环
        const progressCircle = document.createElementNS(ns, "circle");
        progressCircle.setAttribute("cx", size / 2);
        progressCircle.setAttribute("cy", size / 2);
        progressCircle.setAttribute("r", radius);
        progressCircle.setAttribute("fill", "none");
        progressCircle.setAttribute("stroke", accent);
        progressCircle.setAttribute("stroke-width", strokeWidth);
        progressCircle.setAttribute("stroke-dasharray", circumference);
        progressCircle.setAttribute("stroke-dashoffset", offset);
        progressCircle.setAttribute("stroke-linecap", "round");
        svg.appendChild(progressCircle);

        // 清除旧的背景和阴影
        circle.style.backgroundImage = 'none';
        circle.style.backgroundColor = '#0f172a'; // 保持深色背景
        circle.style.boxShadow = 'none';
        circle.style.border = 'none';
        
        // 插入 SVG
        circle.appendChild(svg);
        
        // 确保 icon 在 SVG 之上
        const icon = circle.querySelector('.badge-icon');
        if (icon) {
            icon.style.position = 'relative';
            icon.style.zIndex = '1';
        }
    });

    const badgeIcons = wrapper.querySelectorAll('.badge-icon');
    badgeIcons.forEach(icon => {
        icon.style.color = '#f8fafc';
        icon.style.textShadow = '0 2px 6px rgba(0, 0, 0, 0.6)';
        icon.style.fontSize = '1.8rem';
    });

    const radarCanvases = wrapper.querySelectorAll('canvas#shareTraitRadar');
    radarCanvases.forEach(canvas => {
        canvas.style.background = 'rgba(15, 23, 42, 0.7)';
        canvas.style.border = '1px solid #64748b';
        canvas.style.borderRadius = '12px';
        canvas.style.boxShadow = '0 6px 14px rgba(0, 0, 0, 0.45)';
    });

    const radarLabels = wrapper.querySelectorAll('.radar-label');
    radarLabels.forEach(label => {
        // 这里的设置与上方 analysisContainer 重复，但为了保险起见，再次强制设置
        // 并使用 px 单位
        label.style.fontSize = '20px';
        label.style.fontWeight = '700';
        label.style.color = '#ffffff';
        label.style.textShadow = '0 0 4px rgba(0, 0, 0, 0.8)';
        // 确保定位正确
        label.style.position = 'absolute';
        label.style.transform = 'translate(-50%, -50%)';
        label.style.whiteSpace = 'nowrap';
        label.style.zIndex = '10';
    });
}

/**
 * Draw results to Canvas 使用Canvas绘制结果图片（回退方案）
 * - 绘制标题、瓶子分数条、前三偏好、二维码占位符
 */
async function exportResultsImageCanvas() {
    const width = 1080;
    const height = 1200;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    // 获取翻译文本
    const titleText = typeof i18n !== 'undefined' ? i18n.t('test_results') : 'BDSM 测试结果';
    const top3Title = typeof i18n !== 'undefined' ? i18n.t('top_preferences') : '你的前三偏好';
    const scanText = typeof i18n !== 'undefined' ? i18n.t('scan_qr_contact') : '扫描二维码联系我（图片内可替换为真实二维码）';
    const telegramText = typeof i18n !== 'undefined' ? i18n.t('telegram') : 'Telegram';
    const xText = 'X';
    const noDataText = typeof i18n !== 'undefined' ? (i18n.currentLanguage === 'en-US' ? 'No data' : '暂无数据') : '暂无数据';
    const labels = getShareImageLabels();
    
    // 背景
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, 0, width, height);
    
    // 标题区域
    const headerHeight = 140;
    const headerGradient = ctx.createLinearGradient(0, 0, width, headerHeight);
    headerGradient.addColorStop(0, '#7c3aed');
    headerGradient.addColorStop(1, '#9333ea');
    ctx.fillStyle = headerGradient;
    ctx.fillRect(32, 24, width - 64, headerHeight);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Noto Sans SC, Arial';
    ctx.textAlign = 'center';
    ctx.fillText(titleText, width / 2, 24 + 68);
    ctx.font = '15px Noto Sans SC, Arial';
    ctx.globalAlpha = 0.9;
    ctx.fillText(new Date().toLocaleString(), width / 2, 24 + 100);
    ctx.globalAlpha = 1;
    
    // 绘制瓶子分数条（每类一个柱状）
    const categories = Object.keys(BottleTypes);
    const marginLeft = 64;
    const chartTop = 210;
    const chartHeight = 360;
    const gap = 18;
    const barWidth = Math.max(22, Math.floor((width - marginLeft * 2 - gap * (categories.length - 1)) / categories.length));
    let x = marginLeft;
    const cardX = 32;
    const cardWidth = width - 64;
    const distributionCardHeight = 440;
    drawCard(ctx, cardX, 190, cardWidth, distributionCardHeight, 20);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 20px Noto Sans SC, Arial';
    ctx.textAlign = 'left';
    ctx.fillText(labels.distributionTitle, cardX + 24, 190 + 36);
    categories.forEach(type => {
        const level = Number(AppState.testResults[type] || 0);
        const color = BottleTypes[type]?.color || '#6b7280';
        const config = BottleTypes[type];
        
        // 获取名称翻译
        let name = config.name;
        if (!config.isCustom && typeof i18n !== 'undefined') {
            name = i18n.t(`categories.${type}`);
        }
        
        // 轴背景
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(x, chartTop + 30, barWidth, chartHeight);
        // 分数填充
        const h = Math.max(0, Math.min(chartHeight, Math.round(chartHeight * (level / 100))));
        ctx.fillStyle = color;
        ctx.fillRect(x, chartTop + 30 + (chartHeight - h), barWidth, h);
        // 标签与百分比
        ctx.fillStyle = '#e2e8f0';
        ctx.textAlign = 'center';
        ctx.font = '12px Noto Sans SC, Arial';
        ctx.fillText(name, x + barWidth / 2, chartTop + chartHeight + 60);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 13px Noto Sans SC, Arial';
        ctx.fillText(`${level}%`, x + barWidth / 2, chartTop + chartHeight + 80);
        x += barWidth + gap;
    });
    
    // 前三偏好
    const sorted = categories.slice().sort((a,b)=> (AppState.testResults[b]||0)-(AppState.testResults[a]||0));
    const top3 = sorted.slice(0,3).map(t=> {
        const config = BottleTypes[t];
        let name = config.name;
        if (!config.isCustom && typeof i18n !== 'undefined') {
            name = i18n.t(`categories.${t}`);
        }
        return `${name} ${AppState.testResults[t]||0}%`;
    }).join('、');
    
    const top3CardY = 660;
    drawCard(ctx, cardX, top3CardY, cardWidth, 120, 18);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f9fafb';
    ctx.font = 'bold 20px Noto Sans SC, Arial';
    ctx.fillText(labels.top3Title, cardX + 24, top3CardY + 34);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px Noto Sans SC, Arial';
    ctx.fillText(top3 || noDataText, cardX + 24, top3CardY + 68);
    
    // 二维码占位符
    const qrCardY = 810;
    drawCard(ctx, cardX, qrCardY, cardWidth, 300, 18);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 20px Noto Sans SC, Arial';
    ctx.textAlign = 'left';
    ctx.fillText(labels.qrTitle, cardX + 24, qrCardY + 34);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px Noto Sans SC, Arial';
    ctx.textAlign = 'right';
    ctx.fillText(scanText, cardX + cardWidth - 24, qrCardY + 34);
    const qrY = qrCardY + 70;
    const qrW = 130, qrH = 130;
    const qrGap = 36;
    const qrStartX = Math.floor((width - (qrW * 2 + qrGap)) / 2);
    const qrLabels = [telegramText, xText];
    for (let i=0;i<2;i++) {
        const qx = qrStartX + i * (qrW + qrGap);
        // 占位框
        ctx.fillStyle = '#1f2937';
        drawRoundedRect(ctx, qx, qrY, qrW, qrH, 16);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([]);
        ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '14px Noto Sans SC, Arial';
        ctx.textAlign = 'center';
        ctx.fillText(qrLabels[i], qx + qrW/2, qrY + qrH/2 + 6);
        // 标签
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '13px Noto Sans SC, Arial';
        ctx.fillText(qrLabels[i], qx + qrW/2, qrY + qrH + 22);
    }
    
    // 下载
    await triggerImageDownload(canvas, `BDSM-Results-${Date.now()}.png`);
}

/**
 * 绘制圆角矩形路径
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {number} x - 起点X
 * @param {number} y - 起点Y
 * @param {number} width - 宽度
 * @param {number} height - 高度
 * @param {number} radius - 圆角半径
 */
function drawRoundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
}

/**
 * 绘制卡片样式容器
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {number} x - 起点X
 * @param {number} y - 起点Y
 * @param {number} width - 宽度
 * @param {number} height - 高度
 * @param {number} radius - 圆角半径
 */
function drawCard(ctx, x, y, width, height, radius) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    drawRoundedRect(ctx, x, y, width, height, radius);
    ctx.fillStyle = '#111827';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
}

/**
 * 更新瓶子显示
 */
async function updateBottleDisplay() {
    // 获取所有瓶子类别（包括自定义的）
    await loadAllBottleTypes();
    
    // 如果当前是瓶子测试，根据涂色数据计算类别分数
    if (AppState.currentTestType === 'bottle') {
        const bottleResult = calculateBottleScientificResults(AppState.testResults);
        AppState.testResults = bottleResult.results;
        AppState.testMetrics = {
            ...(AppState.testMetrics || {}),
            ...bottleResult.metrics
        };
    }
    
    // 更新主页瓶子
    updateBottlesInContainer('.bottles-container');
    
    // 更新结果页瓶子
    updateBottlesInContainer('#resultsBottles');
    
    // 确保结果页分享按钮事件已绑定
    bindResultBottleShareActions();
}

function bindResultBottleShareActions() {
    const container = document.getElementById('resultsBottles');
    if (!container || container.dataset.bound) return;
    container.addEventListener('click', (event) => {
        const target = event.target.closest('[data-action="share-bottle"]');
        if (!target) return;
        event.stopPropagation(); // 阻止事件冒泡，防止触发瓶子详情弹窗
        const type = target.dataset.type;
        if (!type) return;
        shareSingleBottle(type);
    });
    container.dataset.bound = 'true';
}

function syncShareSingleBottleToggle() {
    const toggle = document.getElementById('shareSingleBottleToggle');
    if (toggle) {
        toggle.checked = isShareSingleBottleEnabled();
    }
}

function isShareSingleBottleEnabled() {
    return !!AppState.uiSettings?.shareSingleBottleEnabled;
}

function setShareSingleBottleEnabled(enabled) {
    AppState.uiSettings.shareSingleBottleEnabled = enabled;
    try {
        const savedData = JSON.parse(localStorage.getItem('bdsmTestData') || '{}');
        savedData.settings = {
            ...(savedData.settings || {}),
            shareSingleBottleEnabled: enabled
        };
        localStorage.setItem('bdsmTestData', JSON.stringify(savedData));
    } catch (error) {
        console.error('保存设置失败:', error);
    }
    updateBottleDisplay();
}

/**
 * 加载所有瓶子类别（包括自定义的）
 */
async function loadAllBottleTypes() {
    // 1. 从 LocalStorage 加载自定义类别
    try {
        const customBottleTypes = JSON.parse(localStorage.getItem('customBottleTypes') || '{}');
        Object.keys(customBottleTypes).forEach(key => {
            if (!BottleTypes[key]) {
                BottleTypes[key] = {
                    ...customBottleTypes[key],
                    isCustom: true
                };
            }
        });
        
        // 2. 从 LocalStorage 加载自定义子项
        const customSubItems = JSON.parse(localStorage.getItem('customBottleSubItems') || '{}');
        Object.keys(customSubItems).forEach(key => {
            BottleSubItems[key] = customSubItems[key];
        });
        
    } catch (e) {
        console.error('从 LocalStorage 加载自定义数据失败:', e);
    }

    // 3. 尝试从 API 加载（可选）
    try {
        // 模拟 API 延迟，确保本地存储优先
        // const response = await fetch('/api/admin/categories'); 
        // 静态部署环境下 API 不可用，跳过
    } catch (error) {
        // API 不可用是正常的（静态部署），仅记录日志
        console.log('API加载自定义瓶子类别不可用 (可能为静态模式)');
    }
}

/**
 * 更新指定容器中的瓶子
 * @param {string} containerSelector - 容器选择器
 */
function updateBottlesInContainer(containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    
    // 如果是结果页面，重新生成瓶子
    if (containerSelector === '#resultsBottles') {
        container.innerHTML = '';
        const shareEnabled = isShareSingleBottleEnabled();
        Object.keys(BottleTypes).forEach(type => {
            const bottleConfig = BottleTypes[type];
            const level = AppState.testResults[type] || 0;
            const shareLabel = typeof i18n !== 'undefined' ? i18n.t('share_single_bottle') : '单独分享';
            
            let bottleName = bottleConfig.name;
            let bottleDesc = bottleConfig.description;
            
            if (typeof i18n !== 'undefined' && !bottleConfig.isCustom) {
                const nameKey = 'categories.' + type;
                const descKey = 'category_descriptions.' + type;
                const nameTrans = i18n.t(nameKey);
                const descTrans = i18n.t(descKey);
                
                if (nameTrans && nameTrans !== nameKey) bottleName = nameTrans;
                if (descTrans && descTrans !== descKey) bottleDesc = descTrans;
            }
            
            const bottleElement = document.createElement('div');
            bottleElement.className = 'bottle-item';
            bottleElement.setAttribute('data-type', type);
            bottleElement.innerHTML = `
                <div class="bottle-label-top" data-i18n="categories.${type}">${bottleName}</div>
                <div class="bottle">
                    <div class="bottle-liquid" data-level="${level}" style="height: ${level}%; background-color: ${bottleConfig.color}"></div>
                </div>
                <div class="bottle-description" data-i18n="category_descriptions.${type}">${bottleDesc}</div>
                <div class="bottle-percentage">${level}%</div>
                ${shareEnabled ? `<button class="bottle-share-btn" type="button" data-action="share-bottle" data-type="${type}" data-i18n="share_single_bottle">${shareLabel}</button>` : ''}
            `;
            
            container.appendChild(bottleElement);
        });
    } else {
        // 更新现有瓶子或添加新的自定义瓶子
        Object.keys(BottleTypes).forEach(type => {
            const bottleConfig = BottleTypes[type];
            let bottleItem = container.querySelector(`[data-type="${type}"]`);
            
            // 如果瓶子元素不存在，则创建新的瓶子元素（支持从后端动态加载的新类别）
            if (!bottleItem) {
                let bottleName = bottleConfig.name;
                let bottleDesc = bottleConfig.description;
                
                if (typeof i18n !== 'undefined' && !bottleConfig.isCustom) {
                    const nameKey = 'categories.' + type;
                    const descKey = 'category_descriptions.' + type;
                    const nameTrans = i18n.t(nameKey);
                    const descTrans = i18n.t(descKey);
                    
                    if (nameTrans && nameTrans !== nameKey) bottleName = nameTrans;
                    if (descTrans && descTrans !== descKey) bottleDesc = descTrans;
                }

                bottleItem = document.createElement('div');
                bottleItem.className = 'bottle-item';
                bottleItem.setAttribute('data-type', type);
                bottleItem.innerHTML = `
                    <div class="bottle-label-top" data-i18n="categories.${type}">${bottleName}</div>
                    <div class="bottle">
                        <div class="bottle-liquid" data-level="0" style="height: 0%; background-color: ${bottleConfig.color}"></div>
                    </div>
                    <div class="bottle-description" data-i18n="category_descriptions.${type}">${bottleDesc}</div>
                    <div class="bottle-percentage">0%</div>
                `;
                
                // 为新创建的瓶子添加点击事件监听器
                bottleItem.addEventListener('click', async function() {
                    await showBottleDetails(type);
                });
                
                container.appendChild(bottleItem);
            }
            
            // 更新瓶子液体高度和颜色
            if (bottleItem) {
                const liquid = bottleItem.querySelector('.bottle-liquid');
                const percentage = bottleItem.querySelector('.bottle-percentage');
                const level = AppState.testResults[type] || 0;
                
                if (liquid) {
                    liquid.style.height = `${level}%`;
                    liquid.style.backgroundColor = bottleConfig.color;
                    liquid.setAttribute('data-level', level);
                }
                
                if (percentage) {
                    percentage.textContent = `${level}%`;
                }
            }
        });
    }
}

/**
 * 显示结果分析
 */
function renderAnalysis(containerId, radarId, options = {}) {
    const analysisContainer = document.getElementById(containerId);
    if (!analysisContainer) return;
    const resultSource = options.results || AppState.testResults || {};
    const subItemSource = options.subItemRatings || AppState.subItemRatings || {};
    const showMainTraits = options.showMainTraits !== false;
    const reportTitle = i18n.t('personality_report');
    const reportBy = i18n.t('report_by');
    const reportAuthor = i18n.t('report_author') || i18n.t('bdsm_test_platform');
    const reportNote = i18n.t('report_note');
    const mainTitle = i18n.t('main_traits');
    const mainHint = i18n.t('main_traits_hint');
    const detailTitle = i18n.t('detailed_traits');
    const detailHint = i18n.t('detailed_traits_hint');
    const playTitle = i18n.t('possible_plays');
    const playHint = i18n.t('possible_plays_hint');
    const showAllText = i18n.t('show_all');
    const collapseText = i18n.t('collapse');
    const noDataText = i18n.t('no_data');

    const sortedTypes = Object.keys(BottleTypes).sort((a, b) => {
        const la = resultSource[a] || 0;
        const lb = resultSource[b] || 0;
        return lb - la;
    });

    const getTypeName = (type) => {
        const config = BottleTypes[type];
        let name = config.name;
        if (!config.isCustom && typeof i18n !== 'undefined') {
            name = i18n.t(`categories.${type}`);
        }
        return name;
    };

    const getInterpretation = (type, level) => {
        const config = BottleTypes[type];
        let levelKey = 'high';
        if (level < 30) {
            levelKey = 'low';
        } else if (level < 70) {
            levelKey = 'medium';
        }
        if (config.isCustom) {
            return config.interpretations[levelKey];
        }
        if (typeof i18n !== 'undefined') {
            return i18n.t(`interpretations.${type}.${levelKey}`);
        }
        return config.interpretations[levelKey];
    };

    const topTypes = sortedTypes.slice(0, 3).map(type => {
        const level = resultSource[type] || 0;
        return { type, level, name: getTypeName(type), interpretation: getInterpretation(type, level) };
    });

    const detailItems = sortedTypes.map(type => {
        const level = resultSource[type] || 0;
        return { type, level, name: getTypeName(type), interpretation: getInterpretation(type, level) };
    });

    const distributionItems = detailItems.map(item => `
        <button class="distribution-item" type="button" data-action="toggle-trait">
            <div class="distribution-header">
                <span class="distribution-name">${item.name}</span>
                <span class="distribution-score">${item.level}%</span>
            </div>
            <div class="distribution-bar"><span style="width:${item.level}%"></span></div>
            <div class="trait-desc">${item.interpretation}</div>
        </button>
    `).join('');

    const playItems = [];
    Object.keys(subItemSource).forEach(category => {
        const ratings = subItemSource[category] || {};
        Object.keys(ratings).forEach(key => {
            const value = Number(ratings[key]) || 0;
            if (value <= 0) return;
            const label = typeof i18n !== 'undefined' ? i18n.tSubItem(key) : key;
            playItems.push({
                key,
                value,
                label,
                category,
                categoryName: getTypeName(category)
            });
        });
    });
    playItems.sort((a, b) => b.value - a.value);

    let finalPlays = playItems;
    if (finalPlays.length === 0) {
        const fallbackPlays = [];
        sortedTypes.slice(0, 3).forEach(type => {
            const items = BottleSubItems[type] || [];
            items.slice(0, 4).forEach(item => {
                const label = typeof i18n !== 'undefined' ? i18n.tSubItem(item.key) : item.key;
                fallbackPlays.push({
                    label,
                    categoryName: getTypeName(type)
                });
            });
        });
        finalPlays = fallbackPlays;
    }

    const traitBadges = detailItems.slice(0, 3);
    const playValues = finalPlays.map(item => ({
        ...item,
        value: item.value !== undefined ? item.value : (item.category && resultSource[item.category]) || 0
    })).sort((a, b) => b.value - a.value);
    const playBadges = playValues.slice(0, 3);

    const mainTraitValues = getMainTraitValues(resultSource);
    const mainTraits = [
        { key: 'switch', label: i18n.t('trait_switch'), value: mainTraitValues[0] },
        { key: 'm', label: i18n.t('trait_m'), value: mainTraitValues[1] },
        { key: 'sub', label: i18n.t('trait_sub'), value: mainTraitValues[2] },
        { key: 'dom', label: i18n.t('trait_dom'), value: mainTraitValues[3] },
        { key: 's', label: i18n.t('trait_s'), value: mainTraitValues[4] }
    ];

    const getTraitIcon = (type) => {
        const iconMap = {
            sm: '⚡',
            sp: '🖐️',
            bondage: '🪢',
            roleplay: '🎭',
            sensory: '✨',
            psychological: '🧠',
            fetish: '👠',
            exhibition: '🎥'
        };
        return iconMap[type] || '●';
    };

    const escapeText = (text) => {
        if (typeof window.SecurityUtils !== 'undefined' && typeof SecurityUtils.escapeHtml === 'function') {
            return SecurityUtils.escapeHtml(text);
        }
        if (typeof window.DOMSecurity !== 'undefined' && typeof DOMSecurity.escapeHTML === 'function') {
            return DOMSecurity.escapeHTML(text);
        }
        return String(text ?? '').replace(/[&<>"']/g, (char) => {
            const map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#x27;'
            };
            return map[char] || char;
        });
    };

    const buildCategoryLabel = (item) => {
        const label = escapeText(item.name);
        const type = escapeText(item.type);
        return `<button type="button" class="trait-link" data-trait-type="category" data-key="${type}">${label}</button>`;
    };

    const buildSubItemLabel = (item) => {
        const label = escapeText(item.label);
        if (!item.key || !item.category) {
            return `<span class="bar-label-text">${label}</span>`;
        }
        const key = escapeText(item.key);
        const category = escapeText(item.category);
        return `<button type="button" class="trait-link" data-trait-type="subitem" data-key="${key}" data-category="${category}">${label}</button>`;
    };

    let analysisHTML = `
        <div class="report-card">
            <div class="report-title">${reportTitle}</div>
            <div class="report-by">${reportBy} ${reportAuthor}</div>
            <div class="report-note">${reportNote}</div>
            ${showMainTraits ? `<div class="report-section">
                <div class="report-section-header">
                    <h4>${mainTitle}</h4>
                    <span class="report-section-hint">${mainHint}</span>
                </div>
                <div class="radar-wrapper" style="position: relative; width: 360px; margin: 0 auto;">
                    <canvas id="${radarId}" width="360" height="300"></canvas>
                    <span class="radar-label" style="top: 25px; left: 180px; transform: translate(-50%, -50%); text-align: center;">${mainTraits[0].label}</span>
                    <span class="radar-label" style="top: 119px; left: 308px; transform: translate(0, -50%); text-align: left;">${mainTraits[1].label}</span>
                    <span class="radar-label" style="top: 269px; left: 259px; transform: translate(0, -50%); text-align: left;">${mainTraits[2].label}</span>
                    <span class="radar-label" style="top: 269px; left: 101px; transform: translate(-100%, -50%); text-align: right;">${mainTraits[3].label}</span>
                    <span class="radar-label" style="top: 119px; left: 52px; transform: translate(-100%, -50%); text-align: right;">${mainTraits[4].label}</span>
                </div>
            </div>` : ''}
            <div class="report-section">
                <div class="report-section-header">
                    <h4>${detailTitle}</h4>
                    <span class="report-section-hint">${detailHint}</span>
                </div>
                <div class="badge-row">
                    ${traitBadges.length ? traitBadges.map(item => `
                        <div class="trait-badge" style="--value:${item.level};--accent:${BottleTypes[item.type]?.color || '#7c3aed'};">
                            <div class="badge-circle"><span class="badge-icon">${getTraitIcon(item.type)}</span></div>
                            <div class="badge-label">${item.name} ${item.level}%</div>
                        </div>
                    `).join('') : `<div class="report-empty">${noDataText}</div>`}
                </div>
                <div class="bar-list">
                    ${detailItems.length ? detailItems.map(item => `
                        <div class="bar-item">
                            <span class="bar-label">${buildCategoryLabel(item)}</span>
                            <div class="bar-track"><span style="width:${item.level}%"></span></div>
                            <span class="bar-value">${item.level}%</span>
                        </div>
                    `).join('') : `<div class="report-empty">${noDataText}</div>`}
                </div>
            </div>
            <div class="report-section">
                <div class="report-section-header">
                    <h4>${playTitle}</h4>
                    <span class="report-section-hint">${playHint}</span>
                </div>
                <div class="badge-row">
                    ${playBadges.length ? playBadges.map(item => `
                        <div class="trait-badge" style="--value:${item.value};--accent:#22c55e;">
                            <div class="badge-circle"><span class="badge-icon">★</span></div>
                            <div class="badge-label">${item.label} ${item.value}%</div>
                        </div>
                    `).join('') : `<div class="report-empty">${noDataText}</div>`}
                </div>
                <div class="bar-list">
                    ${playValues.length ? playValues.map(item => `
                        <div class="bar-item">
                            <span class="bar-label">${buildSubItemLabel(item)}</span>
                            <div class="bar-track"><span style="width:${item.value}%"></span></div>
                            <span class="bar-value">${item.value}%</span>
                        </div>
                    `).join('') : `<div class="report-empty">${noDataText}</div>`}
                </div>
            </div>
        </div>
    `;

    analysisContainer.innerHTML = analysisHTML;
    bindTraitInfoEvents(analysisContainer);
    if (showMainTraits) {
        renderRadarChart(radarId, mainTraits.map(item => item.value));
    }
}

function displayResultsAnalysis() {
    renderAnalysis('resultsAnalysis', 'mainTraitRadar');
}

function bindSharePageActions(container) {
    if (!container || container.dataset.shareBound) {
        return;
    }
    container.addEventListener('click', (event) => {
        const closeBtn = event.target.closest('[data-action="share-close"]');
        if (closeBtn) {
            event.preventDefault();
            closeSharePage();
            return;
        }

        const copyBtn = event.target.closest('[data-action="share-copy"]');
        if (copyBtn) {
            event.preventDefault();
            copySingleShareLink();
            return;
        }

        const toggleCard = event.target.closest('[data-action="share-toggle"]');
        if (toggleCard) {
            event.preventDefault();
            toggleSubItems(toggleCard);
        }
    });
    container.dataset.shareBound = 'true';
}

function getCategoryExplanation(categoryKey) {
    const category = BottleTypes[categoryKey];
    if (!category) {
        return null;
    }
    const score = Number(AppState.testResults[categoryKey] || 0);
    let level = 'low';
    if (score >= 70) {
        level = 'high';
    } else if (score >= 40) {
        level = 'medium';
    }
    const interpretation = category.interpretations ? category.interpretations[level] : '';
    return {
        title: category.name || categoryKey,
        description: category.description || '',
        interpretation: interpretation || ''
    };
}

function getSubItemExplanation(categoryKey, subItemKey) {
    const items = BottleSubItems[categoryKey] || [];
    const match = items.find(item => item.key === subItemKey || item.name === subItemKey || item.label === subItemKey);
    if (!match) {
        return null;
    }
    return {
        title: match.name || match.label || subItemKey,
        description: match.description || match.label || match.name || subItemKey,
        interpretation: ''
    };
}

function openTraitModal(title, description, interpretation) {
    const existing = document.querySelector('.modal-overlay.trait-modal');
    if (existing) {
        existing.remove();
    }
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay show trait-modal';
    const safeTitle = (typeof window.SecurityUtils !== 'undefined' && SecurityUtils.escapeHtml)
        ? SecurityUtils.escapeHtml(title)
        : title;
    const safeDescription = (typeof window.SecurityUtils !== 'undefined' && SecurityUtils.escapeHtml)
        ? SecurityUtils.escapeHtml(description)
        : description;
    const safeInterpretation = (typeof window.SecurityUtils !== 'undefined' && SecurityUtils.escapeHtml)
        ? SecurityUtils.escapeHtml(interpretation)
        : interpretation;
    overlay.innerHTML = `
        <div class="modal-content" role="dialog" aria-modal="true">
            <div class="modal-header">
                <h3>${safeTitle}</h3>
                <button class="modal-close" type="button" data-action="close-trait-modal">&times;</button>
            </div>
            <div class="modal-body">
                <p>${safeDescription || '-'}</p>
                ${safeInterpretation ? `<p>${safeInterpretation}</p>` : ''}
            </div>
        </div>
    `;
    overlay.addEventListener('click', (event) => {
        if (event.target === overlay || event.target.closest('[data-action="close-trait-modal"]')) {
            overlay.remove();
        }
    });
    document.body.appendChild(overlay);
}

function bindTraitInfoEvents(container) {
    if (!container || container.dataset.traitBound) {
        return;
    }
    container.addEventListener('click', (event) => {
        const target = event.target.closest('.trait-link');
        if (!target) {
            return;
        }
        event.preventDefault();
        const traitType = target.dataset.traitType;
        if (traitType === 'category') {
            const key = target.dataset.key;
            const info = getCategoryExplanation(key);
            if (info) {
                openTraitModal(target.textContent.trim() || info.title, info.description, info.interpretation);
            }
            return;
        }
        if (traitType === 'subitem') {
            const key = target.dataset.key;
            const category = target.dataset.category;
            const info = getSubItemExplanation(category, key);
            if (info) {
                openTraitModal(target.textContent.trim() || info.title, info.description, info.interpretation);
            }
        }
    });
    container.dataset.traitBound = 'true';
}

function renderRadarChart(canvasId, values) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const safeValues = (Array.isArray(values) && values.length ? values : [0, 0, 0, 0, 0]).map((value) => {
        const numericValue = Number(value);
        if (!Number.isFinite(numericValue)) {
            return 0;
        }
        return Math.max(0, Math.min(100, Math.round(numericValue)));
    });
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    const centerX = width / 2;
    const centerY = height / 2 + 10;
    const radius = Math.min(width, height) * 0.35;
    const sides = safeValues.length;
    const angleStep = (Math.PI * 2) / sides;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)';
    ctx.lineWidth = 1.4;
    for (let ring = 1; ring <= 5; ring++) {
        const r = (radius / 5) * ring;
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
            const angle = -Math.PI / 2 + i * angleStep;
            const x = centerX + r * Math.cos(angle);
            const y = centerY + r * Math.sin(angle);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.95)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < sides; i++) {
        const angle = -Math.PI / 2 + i * angleStep;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.stroke();
    }

    ctx.beginPath();
    safeValues.forEach((value, index) => {
        const r = (radius * value) / 100;
        const angle = -Math.PI / 2 + index * angleStep;
        const x = centerX + r * Math.cos(angle);
        const y = centerY + r * Math.sin(angle);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(99, 102, 241, 0.45)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(165, 180, 252, 1)';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    if (safeValues.some(value => value > 0)) {
        ctx.fillStyle = 'rgba(196, 181, 253, 1)';
        safeValues.forEach((value, index) => {
            const r = (radius * value) / 100;
            const angle = -Math.PI / 2 + index * angleStep;
            const x = centerX + r * Math.cos(angle);
            const y = centerY + r * Math.sin(angle);
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
        });
    }
}

/**
 * 保存测试结果
 */
function saveResults() {
    try {
        localStorage.setItem('lastTestResults', JSON.stringify(AppState.testResults));
        void persistResultsToBackend();
        console.log('测试结果已保存');
    } catch (error) {
        console.error('保存测试结果失败:', error);
    }
}

async function persistResultsToBackend() {
    if (!AppState.testResults || Object.keys(AppState.testResults).length === 0) {
        return null;
    }
    if (AppState.lastPersistedResultId) {
        return AppState.lastPersistedResultId;
    }

    try {
        const response = await fetch('/api/tests/results', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                results: AppState.testResults,
                testType: AppState.currentTestType || 'standard'
            })
        });

        const responseData = await response.json().catch(() => ({}));
        if (!response.ok || responseData.success === false) {
            throw new Error(
                responseData.message ||
                responseData.error?.message ||
                responseData.error?.error?.message ||
                i18n.t('save_test_failed')
            );
        }

        const resultId = responseData.data?.resultId || responseData.resultId || null;
        if (resultId) {
            AppState.lastPersistedResultId = resultId;
            localStorage.setItem('lastTestResultId', resultId);
        }
        return resultId;
    } catch (error) {
        console.error('提交测试结果失败:', error);
        return null;
    }
}

/**
 * 提交联系方式
 */
async function submitContact() {
    const contactMethod = document.getElementById('contactMethod').value;
    const contactInfo = document.getElementById('contactInfo').value.trim();
    const contactNote = document.getElementById('contactNote').value.trim();
    
    if (!contactMethod || !contactInfo) {
        showNotification(i18n.t('contact_warning'), 'warning');
        return;
    }
    
    const persistedResultId = AppState.lastPersistedResultId || await persistResultsToBackend();
    const contactData = {
        method: contactMethod,
        info: contactInfo,
        note: contactNote,
        testResultId: persistedResultId || null,
        testResults: persistedResultId ? undefined : AppState.testResults,
        timestamp: new Date().toISOString()
    };
    
    try {
        const response = await fetch('/api/tests/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(contactData)
        });

        const responseData = await response.json().catch(() => ({}));
        if (!response.ok || responseData.success === false) {
            const errorMessage = responseData.message
                || responseData.error?.message
                || responseData.error?.error?.message
                || i18n.t('submit_failed');
            throw new Error(errorMessage);
        }

        showNotification(i18n.t('contact_success'), 'success');
        document.getElementById('contactForm').style.display = 'none';
    } catch (error) {
        console.error('提交联系方式失败:', error);
        showNotification(error.message || i18n.t('contact_error'), 'error');
    }
}

/**
 * 跳过联系方式提交
 */
function skipContact() {
    document.getElementById('contactForm').style.display = 'none';
    showNotification(i18n.t('skip_contact_success'), 'success');
}

/**
 * 分享测试结果
 */
function shareResults() {
    const shareData = {
        results: AppState.testResults,
        subItemRatings: AppState.subItemRatings,
        timestamp: new Date().toISOString(),
        creator: 'Liam' // 可以让用户输入
    };
    
    // 生成分享URL
    const shareUrl = `${window.location.origin}${window.location.pathname}?test=${encodeURIComponent(JSON.stringify(shareData))}`;
    
    // 显示分享页面
    generateSharePage(shareData, shareUrl);
    showSection('share');
}

function shareSingleBottle(type) {
    if (!isShareSingleBottleEnabled()) {
        showNotification(i18n.t('share_single_bottle_disabled'), 'warning');
        return;
    }
    const config = BottleTypes[type];
    if (!config) return;
    const shareData = {
        results: {
            [type]: AppState.testResults[type] || 0
        },
        subItemRatings: {
            [type]: AppState.subItemRatings[type] || {}
        },
        timestamp: new Date().toISOString(),
        creator: 'Liam',
        focusType: type
    };
    const shareUrl = `${window.location.origin}${window.location.pathname}?test=${encodeURIComponent(JSON.stringify(shareData))}`;
    generateSharePage(shareData, shareUrl);
    showSection('share');
}

/**
 * 生成分享页面内容
 * @param {Object} shareData - 分享数据
 * @param {string} shareUrl - 分享URL
 */
function generateSharePage(shareData, shareUrl) {
    const shareContainer = document.getElementById('shareContent');
    const creatorName = shareData.creator || '匿名用户';
    const focusType = shareData.focusType;
    const typesToShow = focusType && BottleTypes[focusType] ? [focusType] : Object.keys(BottleTypes);
    const focusTitle = focusType && BottleTypes[focusType] ? BottleTypes[focusType].name : '';
    const singleTitle = typeof i18n !== 'undefined' ? i18n.t('share_single_bottle_title') : '单瓶子结果分享';
    const singleHint = typeof i18n !== 'undefined' ? i18n.t('share_single_bottle_hint') : '仅展示该瓶子类别的结果';
    const headerTitle = focusTitle ? `${focusTitle} · ${singleTitle}` : 'BDSM 喜好测试结果';
    
    let shareHTML = `
        <div class="single-share">
            <button class="single-share-close" data-action="share-close" aria-label="Close">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
            <div class="single-share-header">
                <h1 class="single-share-title">${headerTitle}</h1>
                ${focusTitle ? `<p class="single-share-hint">${singleHint}</p>` : ''}
                <p class="single-share-time">测试时间: ${new Date(shareData.timestamp).toLocaleString()}</p>
            </div>
            
            <div class="single-share-grid">
    `;
    
    typesToShow.forEach(type => {
        const level = shareData.results[type] || 0;
        const config = BottleTypes[type];
        const bottleColor = config.color || '#7c3aed';
        
        let subItemsHTML = '';
        let hasSubItems = false;
        
        if (shareData.subItemRatings && shareData.subItemRatings[type]) {
            const subItems = shareData.subItemRatings[type];
            const subItemKeys = Object.keys(subItems);
            
            if (subItemKeys.length > 0) {
                hasSubItems = true;
                // Get all defined sub-items for this type to map names correctly
                const definedSubItems = normalizeSubItemsForCategory(type, BottleSubItems[type] || []);
                const subItemMap = {};
                definedSubItems.forEach((item) => {
                    subItemMap[item.key] = getLocalizedSubItemLabel(item);
                });
                
                subItemsHTML = '<div class="single-share-subitems hidden">';
                subItemKeys.forEach(key => {
                    const val = subItems[key];
                    let name = subItemMap[key] || getLocalizedSubItemLabel({ key });
                    
                    subItemsHTML += `
                        <div class="single-share-subitem">
                            <div class="single-share-subitem-label">
                                <span>${name}</span>
                                <span>${val}%</span>
                            </div>
                            <div class="single-share-subitem-bar-bg">
                                <div class="single-share-subitem-bar-fill" style="width: ${val}%; background-color: ${bottleColor}"></div>
                            </div>
                        </div>
                    `;
                });
                subItemsHTML += '</div>';
            }
        }

        shareHTML += `
            <div class="single-share-card ${hasSubItems ? 'clickable' : ''}" ${hasSubItems ? 'data-action="share-toggle"' : ''}>
                <div class="single-share-bottle">
                    <div class="single-share-liquid" style="height: ${level}%; background: ${bottleColor}; box-shadow: 0 0 10px ${bottleColor}80;"></div>
                </div>
                <h4 class="single-share-name">${config.name}</h4>
                <p class="single-share-desc">${config.description}</p>
                <p class="single-share-score" style="color: ${bottleColor}">${level}%</p>
                ${subItemsHTML}
            </div>
        `;
    });
    
    shareHTML += `
            </div>
            
            <div id="shareAnalysis" class="share-analysis-container"></div>
            
            <div class="single-share-link">
                <h3 class="single-share-link-title">${typeof i18n !== 'undefined' ? i18n.t('share_link_title') : '分享链接'}</h3>
                <div class="single-share-link-row">
                    <input type="text" value="${shareUrl}" readonly class="single-share-input" onclick="this.select()">
                    <button class="btn btn-primary single-share-copy" data-action="share-copy">
                        ${typeof i18n !== 'undefined' ? i18n.t('copy_link') : '复制链接'}
                    </button>
                </div>
            </div>
        </div>
    `;
    
    shareContainer.innerHTML = shareHTML;
    renderAnalysis('shareAnalysis', 'shareTraitRadar', {
        showMainTraits: !focusType,
        results: shareData.results,
        subItemRatings: shareData.subItemRatings
    });
    bindSharePageActions(shareContainer);
    
    const creatorNameEl = document.getElementById('creatorName');
    if (creatorNameEl) {
        creatorNameEl.textContent = creatorName;
    }
}

/**
 * 计算主人格五维雷达图数值
 * @param {Object} results - 分类分数对象
 * @returns {number[]} 五维人格分值数组（0-100）
 */
function getMainTraitValues(results) {
    const source = results || {};
    const normalize = (value) => {
        const numericValue = Number(value);
        if (!Number.isFinite(numericValue)) {
            return 0;
        }
        return Math.max(0, Math.min(100, Math.round(numericValue)));
    };

    const categoryValues = {
        sm: normalize(source.sm),
        sp: normalize(source.sp),
        bondage: normalize(source.bondage),
        roleplay: normalize(source.roleplay),
        sensory: normalize(source.sensory),
        psychological: normalize(source.psychological),
        fetish: normalize(source.fetish),
        exhibition: normalize(source.exhibition)
    };

    const traitWeights = {
        switch: { psychological: 0.34, roleplay: 0.28, sensory: 0.16, bondage: 0.1, exhibition: 0.07, fetish: 0.05 },
        m: { sp: 0.46, bondage: 0.28, sm: 0.14, sensory: 0.12 },
        sub: { roleplay: 0.35, sensory: 0.25, exhibition: 0.2, psychological: 0.12, fetish: 0.08 },
        dom: { psychological: 0.38, roleplay: 0.24, sm: 0.16, fetish: 0.12, exhibition: 0.1 },
        s: { sm: 0.46, bondage: 0.22, fetish: 0.17, sensory: 0.08, psychological: 0.07 }
    };

    const traitOrder = ['switch', 'm', 'sub', 'dom', 's'];
    const rawTraitValues = traitOrder.map((traitKey) => {
        const weights = traitWeights[traitKey];
        let total = 0;
        let totalWeight = 0;
        Object.entries(weights).forEach(([category, weight]) => {
            const value = categoryValues[category];
            if (!Number.isFinite(value)) {
                return;
            }
            total += value * weight;
            totalWeight += weight;
        });
        if (totalWeight <= 0) {
            return 0;
        }
        return total / totalWeight;
    });

    const answeredCount = Object.values(categoryValues).filter((value) => value > 0).length;
    const confidence = answeredCount / Math.max(1, Object.keys(categoryValues).length);
    const blendedWithNeutral = rawTraitValues.map((value) => (value * confidence) + (50 * (1 - confidence)));
    const mean = blendedWithNeutral.reduce((sum, value) => sum + value, 0) / blendedWithNeutral.length;
    const contrasted = blendedWithNeutral.map((value) => mean + ((value - mean) * 1.15));

    return contrasted.map(normalize);
}

/**
 * 关闭分享页面
 */
function closeSharePage() {
    // 如果有测试结果，返回结果页，否则返回首页
    if (AppState.testResults && Object.keys(AppState.testResults).length > 0) {
        showResults();
    } else {
        showSection('home');
    }
}

/**
 * 切换子项显示
 * @param {HTMLElement} card - 卡片元素
 */
function toggleSubItems(card) {
    const subItems = card.querySelector('.single-share-subitems');
    if (subItems) {
        subItems.classList.toggle('hidden');
        card.classList.toggle('expanded');
    }
}

/**
 * 复制分享链接
 */
function copySingleShareLink() {
    const input = document.querySelector('.single-share-input');
    if (input && input.value) {
        copyToClipboard(input.value);
    } else {
        showNotification(i18n.t('copy_failed'), 'error');
    }
}

// 导出分享页面相关函数到全局
window.closeSharePage = closeSharePage;
window.toggleSubItems = toggleSubItems;
window.copySingleShareLink = copySingleShareLink;

/**
 * 复制到剪贴板
 * @param {string} text - 要复制的文本
 */
function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification(i18n.t('link_copied'), 'success');
        }).catch((err) => {
            console.error('Clipboard API failed:', err);
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";  // Avoid scrolling to bottom
    textArea.style.left = "-9999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showNotification(i18n.t('link_copied'), 'success');
        } else {
            showNotification(i18n.t('copy_failed'), 'error');
        }
    } catch (err) {
        console.error('Fallback copy failed:', err);
        showNotification(i18n.t('copy_failed'), 'error');
    }
    
    document.body.removeChild(textArea);
}

/**
 * 重新开始测试
 */
function retakeTest() {
    AppState.testAnswers = {};
    AppState.testResults = {};
    clearSavedResultReference();
    
    // 重置所有瓶子为0%
    Object.keys(BottleTypes).forEach(cat => {
        if (!BottleTypes[cat].isCustom) {
            AppState.testResults[cat] = 0;
        }
    });
    
    updateBottleDisplay();
    startTest();
}

/**
 * 显示自定义测试创建页面
 */
function showCustomTest() {
    showSection('custom');
    updateNavigation('custom');
    initCustomTestPage();
}

// 设置自定义表单监听器
function setupCustomFormListeners() {
    // 字符计数
    const nameInput = document.getElementById('customBottleName');
    const descInput = document.getElementById('customBottleDesc');
    const colorInput = document.getElementById('customBottleColor');
    
    if (nameInput) {
        nameInput.addEventListener('input', function() {
            const count = this.value.length;
            document.getElementById('nameCharCount').textContent = `${count}/50`;
        });
    }
    
    if (descInput) {
        descInput.addEventListener('input', function() {
            const count = this.value.length;
            document.getElementById('descCharCount').textContent = `${count}/200`;
        });
    }
    
    if (colorInput) {
        colorInput.addEventListener('input', function() {
            document.querySelector('.color-value').textContent = this.value;
        });
    }
}

/**
 * 添加自定义问题
 */
function addQuestion() {
    const questionsContainer = document.getElementById('customQuestions');
    const questionIndex = questionsContainer.children.length;
    
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-item';
    questionDiv.dataset.index = questionIndex;
    
    // 获取翻译
    const placeholderText = typeof i18n !== 'undefined' ? i18n.t('enter_question_content') : '输入问题内容';
    const labelMinText = typeof i18n !== 'undefined' ? i18n.t('label_min_placeholder') : '最小值标签';
    const labelMaxText = typeof i18n !== 'undefined' ? i18n.t('label_max_placeholder') : '最大值标签';
    const typeSliderText = typeof i18n !== 'undefined' ? i18n.t('type_slider') : '滑块 (1-10)';
    const typeYesNoText = typeof i18n !== 'undefined' ? i18n.t('type_yesno') : '是/否';
    const typeScaleText = typeof i18n !== 'undefined' ? i18n.t('type_scale') : '量表 (1-5)';
    const questionTypeText = typeof i18n !== 'undefined' ? i18n.t('question_type') : '问题类型';
    const deleteQuestionText = typeof i18n !== 'undefined' ? i18n.t('delete_question') : '删除问题';
    
    questionDiv.innerHTML = `
        <div class="question-number">${questionIndex + 1}</div>
        <div class="question-content">
            <div class="question-main">
                <input type="text" class="custom-question-input" placeholder="${placeholderText}" data-i18n-placeholder="enter_question_content" maxlength="200">
                <div class="question-type-selector">
                    <label class="sr-only" for="questionType${questionIndex}" data-i18n="question_type">${questionTypeText}</label>
                    <select class="question-type" id="questionType${questionIndex}" title="${questionTypeText}" onchange="handleQuestionTypeChange(this)">
                        <option value="slider">${typeSliderText}</option>
                        <option value="yesno">${typeYesNoText}</option>
                        <option value="scale">${typeScaleText}</option>
                    </select>
                </div>
            </div>
            <div class="question-labels slider-labels">
                <input type="text" class="label-min" placeholder="${labelMinText}" value="${typeof i18n !== 'undefined' ? i18n.t('completely_disagree') : '完全不同意'}" data-i18n-placeholder="label_min_placeholder">
                <span class="label-arrow">→</span>
                <input type="text" class="label-max" placeholder="${labelMaxText}" value="${typeof i18n !== 'undefined' ? i18n.t('completely_agree') : '完全同意'}" data-i18n-placeholder="label_max_placeholder">
            </div>
        </div>
        <button type="button" class="btn-remove-question" onclick="removeQuestion(this)" title="${deleteQuestionText}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
        </button>
    `;
    
    questionsContainer.appendChild(questionDiv);
    updateQuestionCounter();
    
    // 滚动到新添加的问题
    questionDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// 处理问题类型变化
function handleQuestionTypeChange(select) {
    const questionItem = select.closest('.question-item');
    const labelsContainer = questionItem.querySelector('.question-labels');
    
    if (select.value === 'yesno') {
        labelsContainer.style.display = 'none';
    } else {
        labelsContainer.style.display = 'flex';
        if (window.innerWidth <= 768) {
            labelsContainer.style.flexDirection = 'column';
        }
    }
}

/**
 * 删除自定义问题
 * @param {HTMLElement} button - 删除按钮元素
 */
function removeQuestion(button) {
    const questionsContainer = document.getElementById('customQuestions');
    
    // 确保至少保留一个问题
    if (questionsContainer.children.length <= 1) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('at_least_one_question') : '至少需要保留一个问题', 'warning');
        return;
    }

    // 添加删除确认
    if (!confirm(typeof i18n !== 'undefined' ? i18n.t('confirm_delete_question') : '确定要删除这个问题吗？')) {
        return;
    }
    
    const questionItem = button.closest('.question-item');
    questionItem.style.animation = 'slideOut 0.3s ease';
    
    setTimeout(() => {
        questionItem.remove();
        renumberQuestions();
        updateQuestionCounter();
    }, 300);
}

// 重新编号问题
function renumberQuestions() {
    const questions = document.querySelectorAll('.question-item');
    questions.forEach((question, index) => {
        question.dataset.index = index;
        question.querySelector('.question-number').textContent = index + 1;
        const typeSelect = question.querySelector('.question-type');
        if (typeSelect) {
            typeSelect.id = `questionType${index}`;
        }
    });
}

// 更新问题计数器
function updateQuestionCounter() {
    const count = document.querySelectorAll('.question-item').length;
    const counter = document.getElementById('questionCounter');
    if (counter) {
        const questionText = typeof i18n !== 'undefined' ? i18n.t('questions_count') || '个问题' : '个问题';
        counter.textContent = `${count} ${questionText}`;
    }
}

// 重置表单
function resetCustomForm(showConfirm = true) {
    if (!showConfirm || confirm(typeof i18n !== 'undefined' ? i18n.t('confirm_reset_form') : '确定要重置表单吗？所有已输入的内容将丢失。')) {
        document.getElementById('customBottleName').value = '';
        document.getElementById('customBottleDesc').value = '';
        document.getElementById('customBottleCategory').value = 'custom';
        document.getElementById('customBottleColor').value = '#667eea';
        document.getElementById('customDifficulty').value = 'intermediate';
        
        const colorValue = document.querySelector('.color-value');
        if (colorValue) colorValue.textContent = '#667eea';
        
        const nameCharCount = document.getElementById('nameCharCount');
        if (nameCharCount) nameCharCount.textContent = '0/50';
        
        const descCharCount = document.getElementById('descCharCount');
        if (descCharCount) descCharCount.textContent = '0/200';
        
        // 重置问题列表
        const questionsContainer = document.getElementById('customQuestions');
        questionsContainer.innerHTML = '';
        addQuestion();
        updateQuestionCounter();
        
        if (showConfirm) {
            showNotification(typeof i18n !== 'undefined' ? i18n.t('form_reset_success') : '表单已重置', 'success');
        }
    }
}

// 加载已保存的自定义测试
function loadSavedCustomTests() {
    try {
        const saved = localStorage.getItem('customTests');
        if (saved) {
            AppState.customTests = JSON.parse(saved);
            renderCustomTestList();
        }
    } catch (error) {
        console.error('加载自定义测试失败:', error);
    }
}

// 添加slideOut动画样式
const slideOutStyle = document.createElement('style');
slideOutStyle.textContent = `
    @keyframes slideOut {
        to {
            opacity: 0;
            transform: translateX(20px);
        }
    }
`;
document.head.appendChild(slideOutStyle);

function detectQuestionLanguage(text) {
    if (/[\u3040-\u30ff\u31f0-\u31ff]/.test(text)) {
        return 'ja-JP';
    }
    if (/[\u4e00-\u9fff]/.test(text)) {
        return 'zh-CN';
    }
    return 'en-US';
}

/**
 * 获取问题的本地化文本
 * @param {string|object} text 问题文本
 * @returns {string} 本地化后的文本
 */
function getQuestionText(text) {
    if (!text) return '';
    if (typeof text === 'string') return text;
    
    const currentLang = (typeof i18n !== 'undefined' && i18n.currentLanguage) ? i18n.currentLanguage : 'zh-CN';
    return text[currentLang] || text['zh-CN'] || text['en-US'] || Object.values(text)[0] || '';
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
    
    // 自动补全简繁体
    if (languageKey === 'zh-CN') {
        localizedText['zh-TW'] = normalizedText; // 后端会进一步精确转换
    } else if (languageKey === 'zh-TW') {
        localizedText['zh-CN'] = normalizedText;
    }
    
    // 占位翻译生成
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

/**
 * 保存自定义测试
 */
async function saveCustomTest() {
    const bottleName = document.getElementById('customBottleName').value.trim();
    const bottleDesc = document.getElementById('customBottleDesc').value.trim();
    const bottleCategory = document.getElementById('customBottleCategory').value;
    const bottleColor = document.getElementById('customBottleColor').value;
    const difficulty = document.getElementById('customDifficulty').value;
    
    // 获取所有问题项
    const questionItems = document.querySelectorAll('.question-item');
    
    if (!bottleName || !bottleDesc) {
        showNotification(i18n.t('please_fill_all_fields'), 'warning');
        return;
    }
    
    if (bottleName.length < 2) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('name_too_short') : '名称至少需要2个字符', 'warning');
        return;
    }
    
    const questions = [];
    
    // 显示正在保存
    showNotification(i18n.t('sharing_generating_translations'), 'info');

    for (let i = 0; i < questionItems.length; i++) {
        const item = questionItems[i];
        const input = item.querySelector('.custom-question-input');
        const typeSelect = item.querySelector('.question-type');
        const labelMin = item.querySelector('.label-min');
        const labelMax = item.querySelector('.label-max');
        
        if (input && input.value.trim()) {
            const originalText = input.value.trim();
            const questionType = typeSelect ? typeSelect.value : 'slider';
            
            // 构建问题对象
            const questionObj = {
                id: i + 1,
                text: buildLocalizedQuestionText(originalText),
                category: bottleCategory,
                type: questionType,
                created: new Date().toISOString()
            };
            
            // 根据问题类型设置参数
            if (questionType === 'slider') {
                questionObj.min = 1;
                questionObj.max = 10;
                questionObj.labels = [
                    labelMin ? labelMin.value : (typeof i18n !== 'undefined' ? i18n.t('completely_disagree') : '完全不同意'),
                    labelMax ? labelMax.value : (typeof i18n !== 'undefined' ? i18n.t('completely_agree') : '完全同意')
                ];
            } else if (questionType === 'scale') {
                questionObj.min = 1;
                questionObj.max = 5;
                questionObj.labels = [
                    labelMin ? labelMin.value : '1',
                    labelMax ? labelMax.value : '5'
                ];
            } else if (questionType === 'yesno') {
                questionObj.labels = [typeof i18n !== 'undefined' ? i18n.t('no') : '否', typeof i18n !== 'undefined' ? i18n.t('yes') : '是'];
            }
            
            questions.push(questionObj);
        }
    }
    
    if (questions.length === 0) {
        showNotification(i18n.t('sharing_at_least_one_question'), 'warning');
        return;
    }
    
    const customTest = {
        id: Date.now(),
        name: bottleName,
        description: bottleDesc,
        category: bottleCategory,
        color: bottleColor,
        difficulty: difficulty,
        questions: questions,
        created: new Date().toISOString(),
        updated: new Date().toISOString()
    };
    
    AppState.customTests.push(customTest);
    
    try {
        localStorage.setItem('customTests', JSON.stringify(AppState.customTests));
        showNotification(i18n.t('sharing_saved_success'), 'success');
        
        // 重置表单
        resetCustomForm(false); // false表示不显示确认对话框
        
        // 显示已保存的测试区域
        const savedSection = document.getElementById('savedTestsSection');
        if (savedSection) {
            savedSection.style.display = 'block';
        }
        
        // 刷新自定义测试列表
        renderCustomTestList();
    } catch (error) {
        console.error('保存自定义测试失败:', error);
        showNotification(i18n.t('sharing_saved_error'), 'error');
    }
}

/**
 * 渲染自定义测试列表
 */
function renderCustomTestList() {
    const container = document.getElementById('savedCustomTests');
    const savedSection = document.getElementById('savedTestsSection');
    
    if (!container) return;
    
    // 显示或隐藏已保存测试区域
    if (savedSection) {
        savedSection.style.display = AppState.customTests.length > 0 ? 'block' : 'none';
    }
    
    if (AppState.customTests.length === 0) {
        container.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:2rem;">${typeof i18n !== 'undefined' ? i18n.t('no_saved_tests') : '暂无保存的自定义测试'}</p>`;
        return;
    }

    let html = '';
    
    AppState.customTests.forEach(test => {
        const difficultyClass = `difficulty-${test.difficulty || 'intermediate'}`;
        const difficultyText = {
            'beginner': typeof i18n !== 'undefined' ? i18n.t('difficulty_beginner') : '入门',
            'intermediate': typeof i18n !== 'undefined' ? i18n.t('difficulty_intermediate') : '中级',
            'advanced': typeof i18n !== 'undefined' ? i18n.t('difficulty_advanced') : '高级'
        }[test.difficulty || 'intermediate'];
        
        html += `
            <div class="saved-test-card" data-test-id="${test.id}">
                <div class="test-info">
                    <div class="test-header-row">
                        <h4>${test.name}</h4>
                        <span class="difficulty-badge ${difficultyClass}">${difficultyText}</span>
                    </div>
                    <p>${test.description}</p>
                    <div class="test-meta">
                        <span class="question-count">${test.questions.length} ${typeof i18n !== 'undefined' ? i18n.t('questions_count') : '个问题'}</span>
                        <span class="category-tag" style="background:${test.color || '#667eea'}">${typeof i18n !== 'undefined' ? i18n.t(`categories.${test.category}`) : test.category}</span>
                    </div>
                </div>
                <div class="test-actions">
                    <button onclick="startCustomTestExecution(${test.id})" class="btn btn-primary" title="${typeof i18n !== 'undefined' ? i18n.t('start_test') : '开始测试'}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;">
                            <polygon points="5 3 19 12 5 21 5 3"/>
                        </svg>
                    </button>
                    <button onclick="editCustomTest(${test.id})" class="btn btn-secondary" title="${typeof i18n !== 'undefined' ? i18n.t('edit') : '编辑'}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button onclick="shareCustomTest(${test.id})" class="btn btn-secondary" title="${typeof i18n !== 'undefined' ? i18n.t('share_test') : '分享测试'}" style="background: linear-gradient(135deg, #10b981, #059669);">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;">
                            <circle cx="18" cy="5" r="3"/>
                            <circle cx="6" cy="12" r="3"/>
                            <circle cx="18" cy="19" r="3"/>
                            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                        </svg>
                    </button>
                    <button onclick="deleteCustomTest(${test.id})" class="btn btn-danger" title="${typeof i18n !== 'undefined' ? i18n.t('delete') : '删除'}" style="background:var(--primary-red);">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// 编辑自定义测试
function editCustomTest(testId) {
    const test = AppState.customTests.find(t => t.id === testId);
    if (!test) return;
    
    // 切换到自定义测试页面
    showCustomTest();

    // 填充新版表单
    const titleInput = document.getElementById('testTitle');
    const descInput = document.getElementById('testDesc');
    
    if (titleInput) titleInput.value = test.name || '';
    if (descInput) descInput.value = test.description || '';
    
    // 转换问题格式并填充
    // 兼容旧版的多语言对象格式和新版的纯文本格式
    currentQuestions = (test.questions || []).map(q => {
        return {
            id: q.id || Date.now() + Math.floor(Math.random() * 1000),
            text: getQuestionText(q.text) || '',
            type: q.type || 'text'
        };
    });
    
    // 更新界面
    if (typeof updateQuestionsList === 'function') {
        updateQuestionsList();
    }
    
    if (typeof updatePreview === 'function') {
        updatePreview();
    }
    
    showNotification(typeof i18n !== 'undefined' ? i18n.t('test_loaded_for_edit') : '测试已加载，您可以修改后生成分享链接', 'info');
}

/**
 * 删除自定义测试
 */
async function deleteCustomTest(id) {
    const confirmMsg = typeof i18n !== 'undefined' ? i18n.t('confirm_delete_test') : '确定要删除此测试吗？';
    if (!(await confirmDeleteTwice(confirmMsg))) return;
    AppState.customTests = AppState.customTests.filter(t => t.id !== id);
    localStorage.setItem('customTests', JSON.stringify(AppState.customTests));
    renderCustomTestList();
    showNotification(i18n.t('test_deleted'), 'success');
}

function requestDeleteConfirmation(message) {
    if (window.loadingManager && typeof window.loadingManager.showConfirm === 'function') {
        return window.loadingManager.showConfirm(message);
    }
    return Promise.resolve(window.confirm(message));
}

async function confirmDeleteTwice(message) {
    if (!(await requestDeleteConfirmation(message))) {
        return false;
    }
    return requestDeleteConfirmation('请再次确认删除，删除后将无法恢复。');
}

/**
 * 开始执行自定义测试
 */
function startCustomTestExecution(id) {
    const test = AppState.customTests.find(t => t.id === id);
    if (!test) return;

    AppState.currentQuestion = 0;
    AppState.testAnswers = {};
    clearSavedResultReference();
    AppState.isTestInProgress = true;
    AppState.currentTestType = 'custom_execution';
    AppState.activeCustomTest = test; // 保存当前正在进行的自定义测试对象
    
    showSection('test');
    updateNavigation('test');
    displayQuestion();
    updateProgress();
}

/**
 * 预览自定义测试
 */
function previewCustomTest() {
    const bottleName = document.getElementById('customBottleName').value;
    const bottleDesc = document.getElementById('customBottleDesc').value;
    
    if (!bottleName || !bottleDesc) {
        showNotification(i18n.t('please_fill_all_fields'), 'warning');
        return;
    }
    
    showNotification(i18n.t('preview_in_development'), 'warning');
}

/**
 * 加载分享的测试
 * @param {Object} testData - 分享的测试数据
 */
function loadSharedTest(testData) {
    if (testData.results) {
        AppState.testResults = testData.results;
        
        if (testData.subItemRatings) {
            AppState.subItemRatings = testData.subItemRatings;
        }
        
        updateBottleDisplay();
        
        // 生成并显示分享页面
        generateSharePage(testData, window.location.href);
        
        // 确保结果页面也准备好（用于点击关闭时显示）
        displayResultsAnalysis();
        
        showSection('share');
        
        showNotification(i18n.t('shared_results_loaded') || '已加载分享的测试结果', 'success');
    }
}

/**
 * 显示通知消息
 * @param {string} message - 通知消息
 * @param {string} type - 通知类型 ('success', 'error', 'warning')
 */
function showNotification(message, type = 'success') {
    // 移除现有通知
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // 创建新通知
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

/**
 * 工具函数：防抖
 * @param {Function} func - 要防抖的函数
 * @param {number} wait - 等待时间
 * @returns {Function} 防抖后的函数
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * 节流函数
 * @param {Function} func - 要节流的函数
 * @param {number} limit - 节流时间间隔（毫秒）
 * @returns {Function} 节流后的函数
 */
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * 更新迷你瓶子液体高度
 * @param {Event|Touch} event - 鼠标或触摸事件
 * @param {Element} subItemElement - 子项元素
 */
function updateMiniBottleLiquid(event, subItemElement) {
    const miniBottle = subItemElement.querySelector('.mini-bottle');
    const liquid = subItemElement.querySelector('.mini-bottle-liquid');
    const percentageDisplay = subItemElement.querySelector('.sub-item-percentage');
    
    if (!miniBottle || !liquid || !percentageDisplay) return;
    
    const rect = miniBottle.getBoundingClientRect();
    const y = event.clientY || event.pageY;
    const relativeY = y - rect.top;
    const bottleHeight = rect.height;
    
    // 计算液体高度百分比（从底部开始）
    let percentage = Math.round(((bottleHeight - relativeY) / bottleHeight) * 100);
    percentage = Math.max(0, Math.min(100, percentage));
    
    // 更新液体高度
    liquid.style.height = percentage + '%';
    
    // 更新百分比显示
    percentageDisplay.textContent = percentage + '%';
    
    // 更新内存中的数据
    const category = subItemElement.getAttribute('data-category');
    const subItemKey = subItemElement.getAttribute('data-sub-key');
    
    if (category && subItemKey) {
        if (!AppState.subItemRatings[category]) {
            AppState.subItemRatings[category] = {};
        }
        AppState.subItemRatings[category][subItemKey] = percentage;
        
        // 添加视觉反馈
        subItemElement.classList.add('updating');
        setTimeout(() => {
            subItemElement.classList.remove('updating');
        }, 200);
    }
}

function refreshBottleResults(options = {}) {
    const persist = Boolean(options.persist);
    const refreshAnalysis = Boolean(options.refreshAnalysis);
    AppState.currentTestType = 'bottle';
    const bottleResult = calculateBottleScientificResults(AppState.testResults);
    AppState.testResults = bottleResult.results;
    AppState.testMetrics = {
        ...(AppState.testMetrics || {}),
        ...bottleResult.metrics
    };
    if (persist) {
        const savedData = JSON.parse(localStorage.getItem('bdsmTestData') || '{}');
        savedData.subItemRatings = AppState.subItemRatings;
        savedData.testResults = AppState.testResults;
        localStorage.setItem('bdsmTestData', JSON.stringify(savedData));
    }
    updateBottleDisplay();
    if (refreshAnalysis) {
        displayResultsAnalysis();
    }
    return bottleResult;
}

/**
 * 保存子项涂色数据到 localStorage
 * @param {string} category - 瓶子类别
 */
function saveSubItemRatings(category) {
    try {
        // 显示保存中状态
        showNotification(i18n.t('loading'), 'info');
        
        const categoryRatings = AppState.subItemRatings[category] || {};
        const itemCount = Object.keys(categoryRatings).length;
        
        if (itemCount === 0) {
            showNotification(i18n.t('no_data'), 'warning');
            return;
        }
        
        const savedData = JSON.parse(localStorage.getItem('bdsmTestData') || '{}');
        savedData.subItemRatings = AppState.subItemRatings;
        localStorage.setItem('bdsmTestData', JSON.stringify(savedData));
        
        // 延迟显示成功消息，让用户看到保存过程
        setTimeout(() => {
            refreshBottleResults({
                persist: true,
                refreshAnalysis: true
            });
            
            showNotification(i18n.t('save_coloring_success'), 'success');
        }, 300);
        
    } catch (error) {
        console.error('保存子项涂色数据失败:', error);
        showNotification(i18n.t('save_coloring_error'), 'error');
    }
}

/**
 * 重置子项涂色数据
 * @param {string} category - 瓶子类别
 */
/**
 * Reset sub-item ratings 重置子项涂色
 * @param {string} category - 瓶子类别键（与BottleTypes的key一致）
 */
function resetSubItemRatings(category) {
    // 重置内存中的数据
    if (AppState.subItemRatings[category]) {
        AppState.subItemRatings[category] = {};
    } else {
        AppState.subItemRatings[category] = {};
    }
    AppState.testResults[category] = 0;
    
    // 重置界面显示（修正选择器为当前元素自身带data-category）
    const subItems = document.querySelectorAll(`.sub-item[data-category="${category}"]`);
    subItems.forEach(subItem => {
        const liquid = subItem.querySelector('.mini-bottle-liquid');
        const percentage = subItem.querySelector('.sub-item-percentage');
        
        if (liquid) liquid.style.height = '0%';
        if (percentage) percentage.textContent = '0%';
    });
    
    // 保存到 localStorage
    try {
        const savedData = JSON.parse(localStorage.getItem('bdsmTestData') || '{}');
        savedData.subItemRatings = AppState.subItemRatings;
        localStorage.setItem('bdsmTestData', JSON.stringify(savedData));
        
        refreshBottleResults({
            persist: true,
            refreshAnalysis: true
        });
        
        showNotification(i18n.t('reset_coloring_success'), 'success');
    } catch (error) {
        console.error('重置子项涂色数据失败:', error);
        showNotification(i18n.t('reset_coloring_error'), 'error');
    }
}

// 导出全局函数
// 瓶子管理功能
function showBottleManagement() {
    // 使用统一的区域显示逻辑
    showSection('bottle-management');
    updateNavigation('bottle-management');
    
    // 加载类别数据
    loadCategories();
    loadCategorySelect();
}

// 切换管理标签页
function switchManagementTab(tab) {
    // 更新标签页状态
    document.querySelectorAll('.management-tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`[onclick="switchManagementTab('${tab}')"]`).classList.add('active');
    
    // 更新面板显示
    document.querySelectorAll('.management-panel').forEach(p => p.classList.remove('active'));
    
    if (tab === 'categories') {
        document.getElementById('categoriesPanel').classList.add('active');
        loadCategories();
    } else if (tab === 'subitems') {
        document.getElementById('subitemsPanel').classList.add('active');
        loadCategorySelect();
    }
}

// 加载类别列表
function loadCategories() {
    const grid = document.getElementById('categoriesGrid');
    grid.innerHTML = '';
    
    // 获取自定义类别
    const customCategories = JSON.parse(localStorage.getItem('customBottleTypes') || '{}');
    
    // 显示默认类别
    Object.keys(BottleTypes).forEach(key => {
        const category = BottleTypes[key];
        const subItemsCount = BottleSubItems[key] ? BottleSubItems[key].length : 0;
        
        const typeLabel = typeof i18n !== 'undefined' ? i18n.t('type_label') : '类型';
        const defaultLabel = typeof i18n !== 'undefined' ? i18n.t('type_default') : '默认';
        const subitemCountLabel = typeof i18n !== 'undefined' ? i18n.t('subitem_count') : '子项数量';
        const viewText = typeof i18n !== 'undefined' ? i18n.t('view') : '查看';
        
        // 使用 i18n 翻译名称和描述
        const translatedName = typeof i18n !== 'undefined' ? i18n.t(`categories.${key}`) : category.name;
        const translatedDescription = typeof i18n !== 'undefined' ? i18n.t(`category_descriptions.${key}`) : category.description;
        
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-card-header">
                <div class="category-color" style="background-color: ${category.color}"></div>
                <div class="category-actions">
                    <button onclick="editCategory('${key}', true)" data-i18n="view">${viewText}</button>
                </div>
            </div>
            <h4 data-i18n="categories.${key}">${translatedName}</h4>
            <p data-i18n="category_descriptions.${key}">${translatedDescription}</p>
            <div class="category-stats">
                ${subitemCountLabel}: ${subItemsCount} | ${typeLabel}: ${defaultLabel}
            </div>
        `;
        grid.appendChild(card);
    });
    
    // 显示自定义类别
    Object.keys(customCategories).forEach(key => {
        const category = customCategories[key];
        const customSubItems = JSON.parse(localStorage.getItem('customBottleSubItems') || '{}');
        const subItemsCount = customSubItems[key] ? customSubItems[key].length : 0;
        
        const typeLabel = typeof i18n !== 'undefined' ? i18n.t('type_label') : '类型';
        const customLabel = typeof i18n !== 'undefined' ? i18n.t('type_custom') : '自定义';
        const subitemCountLabel = typeof i18n !== 'undefined' ? i18n.t('subitem_count') : '子项数量';
        const editText = typeof i18n !== 'undefined' ? i18n.t('edit') : '编辑';
        const deleteText = typeof i18n !== 'undefined' ? i18n.t('delete') : '删除';

        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-card-header">
                <div class="category-color" style="background-color: ${category.color}"></div>
                <div class="category-actions">
                    <button onclick="editCategory('${key}', false)" data-i18n="edit">${editText}</button>
                    <button onclick="deleteCategory('${key}')" data-i18n="delete">${deleteText}</button>
                </div>
            </div>
            <h4>${category.name}</h4>
            <p>${category.description}</p>
            <div class="category-stats">
                ${subitemCountLabel}: ${subItemsCount} | ${typeLabel}: ${customLabel}
            </div>
        `;
        grid.appendChild(card);
    });
    
    if (grid.children.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <h4 data-i18n="no_custom_categories">${typeof i18n !== 'undefined' ? i18n.t('no_custom_categories') : '暂无自定义类别'}</h4>
                <p data-i18n="click_to_add_category">${typeof i18n !== 'undefined' ? i18n.t('click_to_add_category') : '点击"新增类别"按钮创建您的第一个自定义瓶子类别'}</p>
            </div>
        `;
    }
}

// 加载类别选择器
function loadCategorySelect() {
    const select = document.getElementById('categorySelect');
    const placeholder = typeof i18n !== 'undefined' ? i18n.t('choose_category') : '请选择类别';
    select.innerHTML = `<option value="" data-i18n="choose_category">${placeholder}</option>`;
    
    const defaultLabel = typeof i18n !== 'undefined' ? i18n.t('type_default') : '默认';
    const customLabel = typeof i18n !== 'undefined' ? i18n.t('type_custom') : '自定义';
    
    // 添加默认类别
    Object.keys(BottleTypes).forEach(key => {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = `${BottleTypes[key].name} (${defaultLabel})`;
        option.dataset.isCustom = 'false';
        select.appendChild(option);
    });
    
    // 添加自定义类别
    const customCategories = JSON.parse(localStorage.getItem('customBottleTypes') || '{}');
    Object.keys(customCategories).forEach(key => {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = `${customCategories[key].name} (${customLabel})`;
        option.dataset.isCustom = 'true';
        select.appendChild(option);
    });
}

// 加载子项列表
function loadSubItems() {
    const select = document.getElementById('categorySelect');
    const selectedCategory = select.value;
    const isCustom = select.selectedOptions[0]?.dataset.isCustom === 'true';
    const grid = document.getElementById('subitemsGrid');
    const addBtn = document.getElementById('addSubItemBtn');
    
    if (!selectedCategory) {
        grid.innerHTML = '';
        addBtn.disabled = true;
        return;
    }
    
    addBtn.disabled = false;
    grid.innerHTML = '';
    
    let subItems = [];
    
    if (isCustom) {
        const customSubItems = JSON.parse(localStorage.getItem('customBottleSubItems') || '{}');
        subItems = customSubItems[selectedCategory] || [];
    } else {
        subItems = BottleSubItems[selectedCategory] || [];
    }
    
    const editText = typeof i18n !== 'undefined' ? i18n.t('edit') : '编辑';
    const deleteText = typeof i18n !== 'undefined' ? i18n.t('delete') : '删除';
    const viewText = typeof i18n !== 'undefined' ? i18n.t('view') : '查看';
    
    subItems.forEach((subItem, index) => {
        const card = document.createElement('div');
        card.className = 'subitem-card';
        card.innerHTML = `
            <div class="subitem-card-header">
                <h4>${subItem.name || subItem.label || subItem}</h4>
                <div class="subitem-actions">
                    ${isCustom ? `
                        <button onclick="editSubItem('${selectedCategory}', ${index})" data-i18n="edit">${editText}</button>
                        <button onclick="deleteSubItem('${selectedCategory}', ${index})" data-i18n="delete">${deleteText}</button>
                    ` : `
                        <button onclick="viewSubItem('${subItem.label || subItem}')" data-i18n="view">${viewText}</button>
                    `}
                </div>
            </div>
            <p>${subItem.description || (typeof i18n !== 'undefined' ? i18n.t('default_subitem') : '默认子项')}</p>
        `;
        grid.appendChild(card);
    });
    
    if (subItems.length === 0) {
        const noSubitemsText = typeof i18n !== 'undefined' ? i18n.t('no_subitems_in_category') : '暂无子项';
        const clickToAddText = typeof i18n !== 'undefined' ? i18n.t('click_to_add_subitem') : '点击"新增子项"按钮为此类别添加子项';
        
        grid.innerHTML = `
            <div class="empty-state">
                <h4 data-i18n="no_subitems_in_category">${noSubitemsText}</h4>
                <p data-i18n="click_to_add_subitem">${clickToAddText}</p>
            </div>
        `;
    }
}

// 显示新增类别模态框
function showAddCategoryModal() {
    document.getElementById('addCategoryModal').style.display = 'block';
    // 清空表单
    document.getElementById('categoryName').value = '';
    document.getElementById('categoryDescription').value = '';
    document.getElementById('categoryColor').value = '#667eea';
    document.getElementById('categoryKey').value = '';
}

// 显示新增子项模态框
function showAddSubItemModal() {
    const selectedCategory = document.getElementById('categorySelect').value;
    if (!selectedCategory) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('please_select_category') : '请先选择一个类别', 'warning');
        return;
    }
    
    document.getElementById('addSubItemModal').style.display = 'block';
    // 清空表单
    document.getElementById('subItemName').value = '';
    document.getElementById('subItemKey').value = '';
    document.getElementById('subItemDescription').value = '';
}

// 关闭模态框
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// 保存新类别
function saveNewCategory() {
    const name = document.getElementById('categoryName').value.trim();
    const description = document.getElementById('categoryDescription').value.trim();
    const color = document.getElementById('categoryColor').value;
    const key = document.getElementById('categoryKey').value.trim();
    
    if (!name || !description || !key) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('please_fill_all_fields') : '请填写所有必填字段', 'warning');
        return;
    }
    
    // 验证key格式
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('invalid_key_format') : '类别标识只能包含英文字母、数字和下划线，且不能以数字开头', 'warning');
        return;
    }
    
    // 检查key是否已存在
    const customCategories = JSON.parse(localStorage.getItem('customBottleTypes') || '{}');
    if (BottleTypes[key] || customCategories[key]) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('key_exists') : '此类别标识已存在，请使用其他标识', 'warning');
        return;
    }
    
    // 保存新类别
    customCategories[key] = {
        name: name,
        description: description,
        color: color,
        explanation: description,
        interpretations: {
            low: typeof i18n !== 'undefined' ? i18n.t('low_interest_template').replace('${name}', name) : `你对${name}的兴趣较低`,
            medium: typeof i18n !== 'undefined' ? i18n.t('medium_interest_template').replace('${name}', name) : `你对${name}有适度的兴趣`,
            high: typeof i18n !== 'undefined' ? i18n.t('high_interest_template').replace('${name}', name) : `你对${name}有很高的兴趣`
        }
    };
    
    localStorage.setItem('customBottleTypes', JSON.stringify(customCategories));
    
    // 更新BottleTypes对象
    BottleTypes[key] = customCategories[key];
    
    // 初始化子项数组
    const customSubItems = JSON.parse(localStorage.getItem('customBottleSubItems') || '{}');
    if (!customSubItems[key]) {
        customSubItems[key] = [];
        localStorage.setItem('customBottleSubItems', JSON.stringify(customSubItems));
        BottleSubItems[key] = [];
    }
    
    closeModal('addCategoryModal');
    loadCategories();
    loadCategorySelect();
    updateBottleDisplay();
    
    showNotification(i18n.t('category_created'), 'success');
}

// 保存新子项
function saveNewSubItem() {
    const selectedCategory = document.getElementById('categorySelect').value;
    const isCustom = document.getElementById('categorySelect').selectedOptions[0]?.dataset.isCustom === 'true';
    const name = document.getElementById('subItemName').value.trim();
    const key = document.getElementById('subItemKey').value.trim();
    const description = document.getElementById('subItemDescription').value.trim();
    
    if (!selectedCategory) {
        showNotification(i18n.t('please_select_category'), 'warning');
        return;
    }
    
    if (!name || !key) {
        showNotification(i18n.t('please_fill_all_fields'), 'warning');
        return;
    }
    
    // 验证key格式
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
        showNotification(i18n.t('invalid_key_format'), 'warning');
        return;
    }
    
    if (!isCustom) {
        showNotification(i18n.t('cannot_add_to_default'), 'warning');
        return;
    }
    
    // 获取现有子项
    const customSubItems = JSON.parse(localStorage.getItem('customBottleSubItems') || '{}');
    if (!customSubItems[selectedCategory]) {
        customSubItems[selectedCategory] = [];
    }
    
    // 检查key是否已存在
    const existingKeys = customSubItems[selectedCategory].map(item => item.key || item);
    if (existingKeys.includes(key)) {
        showNotification(i18n.t('key_exists'), 'warning');
        return;
    }
    
    // 添加新子项
    const newSubItem = {
        name: name,
        key: key,
        label: name,
        description: description || name
    };
    
    customSubItems[selectedCategory].push(newSubItem);
    localStorage.setItem('customBottleSubItems', JSON.stringify(customSubItems));
    
    // 更新BottleSubItems对象
    BottleSubItems[selectedCategory] = customSubItems[selectedCategory];
    
    closeModal('addSubItemModal');
    loadSubItems();
    
    showNotification(typeof i18n !== 'undefined' ? i18n.t('subitem_created') : '子项创建成功！', 'success');
}

// 编辑类别
function editCategory(key, isDefault) {
    if (isDefault) {
        // 默认类别只能查看
        const category = BottleTypes[key];
        const localizedName = i18n.t(`categories.${key}`);
        const localizedDesc = i18n.t(`category_descriptions.${key}`);
        const msg = (typeof i18n !== 'undefined' ? i18n.t('default_category_readonly') : '这是系统默认类别，无法编辑。');
        
        showNotification(`${localizedName}: ${localizedDesc}. ${msg}`, 'info');
        return;
    }
    
    const customCategories = JSON.parse(localStorage.getItem('customBottleTypes') || '{}');
    const category = customCategories[key];
    
    if (!category) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('category_not_found') : '类别不存在', 'error');
        return;
    }
    
    // 填充编辑表单
    document.getElementById('editCategoryId').value = key;
    document.getElementById('editCategoryName').value = category.name;
    document.getElementById('editCategoryDescription').value = category.description;
    document.getElementById('editCategoryColor').value = category.color;
    
    document.getElementById('editCategoryModal').style.display = 'block';
}

// 更新类别
function updateCategory() {
    const key = document.getElementById('editCategoryId').value;
    const name = document.getElementById('editCategoryName').value.trim();
    const description = document.getElementById('editCategoryDescription').value.trim();
    const color = document.getElementById('editCategoryColor').value;
    
    if (!name || !description) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('please_fill_all_fields') : '请填写所有必填字段', 'warning');
        return;
    }
    
    const customCategories = JSON.parse(localStorage.getItem('customBottleTypes') || '{}');
    if (!customCategories[key]) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('category_not_found') : '类别不存在', 'error');
        return;
    }
    
    // 更新类别
    customCategories[key] = {
        ...customCategories[key],
        name: name,
        description: description,
        color: color,
        explanation: description
    };
    
    localStorage.setItem('customBottleTypes', JSON.stringify(customCategories));
    
    // 更新BottleTypes对象
    BottleTypes[key] = customCategories[key];
    
    closeModal('editCategoryModal');
    loadCategories();
    loadCategorySelect();
    updateBottleDisplay();
    
    showNotification(typeof i18n !== 'undefined' ? i18n.t('category_updated') : '类别更新成功！', 'success');
}

// 删除类别
async function deleteCategory(key) {
    if (typeof key === 'undefined') {
        // 从编辑模态框调用
        key = document.getElementById('editCategoryId').value;
    }
    
    const confirmMsg = typeof i18n !== 'undefined' ? i18n.t('confirm_delete_category_long') : '确定要删除此类别吗？删除后将无法恢复，且该类别下的所有子项也会被删除。';
    if (!(await confirmDeleteTwice(confirmMsg))) {
        return;
    }
    
    const customCategories = JSON.parse(localStorage.getItem('customBottleTypes') || '{}');
    const customSubItems = JSON.parse(localStorage.getItem('customBottleSubItems') || '{}');
    
    // 删除类别和子项
    delete customCategories[key];
    delete customSubItems[key];
    delete BottleTypes[key];
    delete BottleSubItems[key];
    
    localStorage.setItem('customBottleTypes', JSON.stringify(customCategories));
    localStorage.setItem('customBottleSubItems', JSON.stringify(customSubItems));
    
    closeModal('editCategoryModal');
    loadCategories();
    loadCategorySelect();
    updateBottleDisplay();
    
    showNotification(typeof i18n !== 'undefined' ? i18n.t('category_deleted') : '类别删除成功！', 'success');
}

// 编辑子项
function editSubItem(categoryKey, index) {
    const customSubItems = JSON.parse(localStorage.getItem('customBottleSubItems') || '{}');
    const subItem = customSubItems[categoryKey][index];
    
    if (!subItem) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('subitem_not_found') : '子项不存在', 'error');
        return;
    }
    
    // 填充编辑表单
    document.getElementById('editSubItemId').value = `${categoryKey}_${index}`;
    document.getElementById('editSubItemName').value = subItem.name || subItem.label || subItem;
    document.getElementById('editSubItemDescription').value = subItem.description || '';
    
    document.getElementById('editSubItemModal').style.display = 'block';
}

// 更新子项
function updateSubItem() {
    const id = document.getElementById('editSubItemId').value;
    const [categoryKey, index] = id.split('_');
    const name = document.getElementById('editSubItemName').value.trim();
    const description = document.getElementById('editSubItemDescription').value.trim();
    
    if (!name) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('please_fill_all_fields') : '请填写子项名称', 'warning');
        return;
    }
    
    const customSubItems = JSON.parse(localStorage.getItem('customBottleSubItems') || '{}');
    if (!customSubItems[categoryKey] || !customSubItems[categoryKey][index]) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('subitem_not_found') : '子项不存在', 'error');
        return;
    }
    
    // 更新子项
    customSubItems[categoryKey][index] = {
        ...customSubItems[categoryKey][index],
        name: name,
        label: name,
        description: description || name
    };
    
    localStorage.setItem('customBottleSubItems', JSON.stringify(customSubItems));
    
    // 更新BottleSubItems对象
    BottleSubItems[categoryKey] = customSubItems[categoryKey];
    
    closeModal('editSubItemModal');
    loadSubItems();
    
    showNotification(typeof i18n !== 'undefined' ? i18n.t('subitem_updated') : '子项更新成功！', 'success');
}

// 删除子项
async function deleteSubItem(categoryKey, index) {
    if (typeof categoryKey === 'undefined') {
        // 从编辑模态框调用
        const id = document.getElementById('editSubItemId').value;
        [categoryKey, index] = id.split('_');
    }
    
    const confirmMsg = typeof i18n !== 'undefined' ? i18n.t('confirm_delete_subitem') : '确定要删除此子项吗？删除后将无法恢复。';
    if (!(await confirmDeleteTwice(confirmMsg))) {
        return;
    }
    
    const customSubItems = JSON.parse(localStorage.getItem('customBottleSubItems') || '{}');
    if (!customSubItems[categoryKey]) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('category_not_found') : '类别不存在', 'error');
        return;
    }
    
    // 删除子项
    customSubItems[categoryKey].splice(index, 1);
    localStorage.setItem('customBottleSubItems', JSON.stringify(customSubItems));
    
    // 更新BottleSubItems对象
    BottleSubItems[categoryKey] = customSubItems[categoryKey];
    
    closeModal('editSubItemModal');
    loadSubItems();
    
    showNotification(typeof i18n !== 'undefined' ? i18n.t('subitem_deleted') : '子项删除成功！', 'success');
}

// 查看默认子项
function viewSubItem(subItem) {
    const defaultMsg = typeof i18n !== 'undefined' ? i18n.t('default_subitem_readonly') : '这是系统默认子项，无法编辑。';
    showNotification(`${subItem}: ${defaultMsg}`, 'info');
}

// 点击模态框外部关闭
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

window.startTest = startTest;
window.startBottleTest = startBottleTest;
window.closeBottleTestModal = closeBottleTestModal;
window.showCustomTest = showCustomTest;
window.previousQuestion = previousQuestion;
window.nextQuestion = nextQuestion;
window.updateSliderValue = updateSliderValue;
window.addQuestion = addQuestion;
window.removeQuestion = removeQuestion;
window.saveCustomTest = saveCustomTest;
window.previewCustomTest = previewCustomTest;
window.resetCustomForm = resetCustomForm;
window.handleQuestionTypeChange = handleQuestionTypeChange;
window.editCustomTest = editCustomTest;
window.submitContact = submitContact;
window.skipContact = skipContact;
window.shareResults = shareResults;
window.exportResultsImage = exportResultsImage;
window.retakeTest = retakeTest;
window.copyToClipboard = copyToClipboard;
window.showBottleManagement = showBottleManagement;
window.switchManagementTab = switchManagementTab;
window.loadSubItems = loadSubItems;
window.showAddCategoryModal = showAddCategoryModal;
window.showAddSubItemModal = showAddSubItemModal;
window.closeModal = closeModal;
window.saveNewCategory = saveNewCategory;
window.saveNewSubItem = saveNewSubItem;
window.editCategory = editCategory;
window.updateCategory = updateCategory;
window.deleteCategory = deleteCategory;
window.editSubItem = editSubItem;
window.updateSubItem = updateSubItem;
window.deleteSubItem = deleteSubItem;
window.viewSubItem = viewSubItem;

// =====================
// 分享自定义测试功能
// =====================

/**
 * 创建分享链接
 */
async function createShare(testId) {
    const test = AppState.customTests.find(t => t.id === testId);
    if (!test) {
        showNotification('测试不存在', 'error');
        return;
    }

    // 显示分享设置模态框
    showShareModal(test);
}

/**
 * 显示分享设置模态框
 */
function showShareModal(test) {
    const title = typeof i18n !== 'undefined' ? i18n.t('share_test_title').replace('${name}', test.name) : `分享 "${test.name}"`;
    const creatorNameLabel = typeof i18n !== 'undefined' ? i18n.t('creator_name') : '你的名称（选填）';
    const creatorNamePlaceholder = typeof i18n !== 'undefined' ? i18n.t('anonymous') : '匿名';
    const creatorContactLabel = typeof i18n !== 'undefined' ? i18n.t('creator_contact') : '联系方式（选填）';
    const contactPlaceholder = typeof i18n !== 'undefined' ? i18n.t('contact_info_placeholder') : '微信/QQ/邮箱等';
    const contactHint = typeof i18n !== 'undefined' ? i18n.t('contact_visible_hint') : '回答者可以看到此联系方式';
    const watermarkLabel = typeof i18n !== 'undefined' ? i18n.t('enable_watermark') : '启用水印保护';
    const maxResponsesLabel = typeof i18n !== 'undefined' ? i18n.t('max_responses_label_hint') : '最大回答数（0表示不限）';
    const expiresInLabel = typeof i18n !== 'undefined' ? i18n.t('expires_in_days') : '有效期（天）';
    const cancelText = typeof i18n !== 'undefined' ? i18n.t('cancel') : '取消';
    const generateLinkText = typeof i18n !== 'undefined' ? i18n.t('generate_share_link') : '生成分享链接';
    
    const day7 = typeof i18n !== 'undefined' ? i18n.t('7_days') : '7天';
    const day30 = typeof i18n !== 'undefined' ? i18n.t('30_days') : '30天';
    const day90 = typeof i18n !== 'undefined' ? i18n.t('90_days') : '90天';
    const year1 = typeof i18n !== 'undefined' ? i18n.t('1_year') : '1年';

    // 创建模态框内容
    const modalHtml = `
        <div class="modal" id="shareModal">
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="closeModal('shareModal')">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="creatorName" data-i18n="creator_name">${creatorNameLabel}</label>
                        <input type="text" id="creatorName" placeholder="${creatorNamePlaceholder}" maxlength="50">
                    </div>
                    <div class="form-group">
                        <label for="creatorContact" data-i18n="creator_contact">${creatorContactLabel}</label>
                        <input type="text" id="creatorContact" placeholder="${contactPlaceholder}" maxlength="100">
                        <small data-i18n="contact_visible_hint">${contactHint}</small>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="watermarkEnabled" checked>
                            <span data-i18n="enable_watermark">${watermarkLabel}</span>
                        </label>
                    </div>
                    <div class="form-group">
                        <label for="maxResponses" data-i18n="max_responses_label_hint">${maxResponsesLabel}</label>
                        <input type="number" id="maxResponses" value="0" min="0" max="1000">
                    </div>
                    <div class="form-group">
                        <label for="expiresInDays" data-i18n="expires_in_days">${expiresInLabel}</label>
                        <select id="expiresInDays">
                            <option value="7" data-i18n="7_days">${day7}</option>
                            <option value="30" selected data-i18n="30_days">${day30}</option>
                            <option value="90" data-i18n="90_days">${day90}</option>
                            <option value="365" data-i18n="1_year">${year1}</option>
                        </select>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeModal('shareModal')" data-i18n="cancel">${cancelText}</button>
                    <button class="btn btn-primary" onclick="submitShare('${test.id}')" data-i18n="generate_share_link">${generateLinkText}</button>
                </div>
            </div>
        </div>
    `;

    // 添加到页面
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    document.getElementById('shareModal').style.display = 'block';
}

/**
 * 提交分享
 */
async function submitShare(testId) {
    const test = AppState.customTests.find(t => t.id == testId);
    if (!test) {
        showNotification('测试不存在', 'error');
        return;
    }

    const creatorName = document.getElementById('creatorName').value.trim();
    const creatorContact = document.getElementById('creatorContact').value.trim();
    const watermarkEnabled = document.getElementById('watermarkEnabled').checked;
    const maxResponses = parseInt(document.getElementById('maxResponses').value) || 0;
    const expiresInDays = parseInt(document.getElementById('expiresInDays').value) || 30;

    try {
        // 先保存测试到服务器
        const questionsData = test.questions.map(q => ({
            id: q.id,
            text: typeof q.text === 'object' && q.text !== null ? q.text : String(q.text || ''),
            type: q.type,
            labels: q.labels
        }));

        const saveResponse = await fetch('/api/tests/custom-test', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: test.name,
                description: test.description,
                questions: questionsData
            })
        });

        const saveData = await saveResponse.json();

        if (!saveResponse.ok || !saveData.success) {
            throw new Error(saveData.message || saveData.error?.message || '保存测试失败');
        }

        const customTestId = saveData.data?.testId || saveData.testId;

        // 创建分享
        const response = await fetch('/api/tests/share/custom-test', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customTestId: customTestId,
                creatorName: creatorName,
                creatorContact: creatorContact,
                watermarkEnabled: watermarkEnabled,
                maxResponses: maxResponses,
                expiresInDays: expiresInDays
            })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            closeModal('shareModal');
            showShareResult(data, test);
        } else {
            showNotification(data.message || data.error?.message || '创建分享失败', 'error');
        }
    } catch (error) {
        console.error('创建分享失败:', error);
        showNotification('创建分享失败，请稍后重试', 'error');
    }
}

/**
 * 显示分享结果
 */
function showShareResult(data, test) {
    const payload = data.data || data;
    if (payload.mode === 'review' && payload.reviewUrl) {
        const reviewTitle = '内容审核中：临时链接已生成';
        const reviewHint = `请先保存临时链接：${payload.reviewUrl}。审核通过后可在该页面生成正式分享链接。`;
        const reviewHtml = `
            <div class="modal" id="shareResultModal">
                <div class="modal-content" style="max-width: 540px;">
                    <div class="modal-header">
                        <h3>${reviewTitle}</h3>
                        <button class="modal-close" onclick="closeModal('shareResultModal')">&times;</button>
                    </div>
                    <div class="modal-body" style="text-align: center;">
                        <p style="margin-bottom: 1rem; color: var(--text-muted); line-height: 1.7;">${reviewHint}</p>
                        <div class="share-url-box" style="margin-bottom: 1rem;">
                            <input type="text" id="shareResultUrl" class="share-url-input" value="${payload.reviewUrl}" readonly aria-label="临时审核链接">
                            <button class="btn-copy" onclick="copyShareResultUrl()">复制</button>
                        </div>
                        <p style="font-size: 0.85rem; color: var(--text-muted);">审核状态：${payload.auditStatus || 'pending'}</p>
                    </div>
                    <div class="modal-footer" style="justify-content: center;">
                        <button class="btn btn-primary" onclick="openShareLink('${payload.reviewUrl}')">打开临时链接</button>
                        <button class="btn btn-secondary" onclick="closeModal('shareResultModal')">关闭</button>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', reviewHtml);
        document.getElementById('shareResultModal').style.display = 'block';
        return;
    }
    const shareUrl = payload.shareUrl || data.shareUrl;
    const shareCode = payload.shareCode || data.shareCode;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}`;
    
    const title = typeof i18n !== 'undefined' ? i18n.t('share_link_generated') : '分享链接已生成';
    const scanHint = typeof i18n !== 'undefined' ? i18n.t('scan_or_copy_hint') : '扫描二维码或复制下方链接';
    const copyText = typeof i18n !== 'undefined' ? i18n.t('copy_link') : '复制';
    const shareCodeLabel = typeof i18n !== 'undefined' ? i18n.t('share_code_label') : '分享码';
    const openText = typeof i18n !== 'undefined' ? i18n.t('open_in_new_window') : '在新窗口打开';
    const closeText = typeof i18n !== 'undefined' ? i18n.t('close') : '关闭';

    const resultHtml = `
        <div class="modal" id="shareResultModal">
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3 data-i18n="share_link_generated">${title}</h3>
                    <button class="modal-close" onclick="closeModal('shareResultModal')">&times;</button>
                </div>
                <div class="modal-body" style="text-align: center;">
                    <div style="margin-bottom: 1.5rem;">
                        <img src="${qrCodeUrl}" alt="二维码" style="width: 150px; height: 150px; border: 3px solid var(--accent-purple); border-radius: 1rem; padding: 10px; background: white;">
                    </div>
                    <p style="color: var(--text-muted); margin-bottom: 1rem;" data-i18n="scan_or_copy_hint">${scanHint}</p>
                    <div class="share-url-box" style="margin-bottom: 1rem;">
                        <input type="text" id="shareResultUrl" class="share-url-input" value="${shareUrl}" readonly aria-label="分享链接">
                        <button class="btn-copy" onclick="copyShareResultUrl()" data-i18n="copy_link">${copyText}</button>
                    </div>
                    <p style="font-size: 0.85rem; color: var(--text-muted);">
                        <span data-i18n="share_code_label">${shareCodeLabel}</span>: <code style="background: var(--accent-bg); padding: 0.25rem 0.5rem; border-radius: 0.25rem;">${shareCode}</code>
                    </p>
                </div>
                <div class="modal-footer" style="justify-content: center;">
                    <button class="btn btn-primary" onclick="openShareLink('${shareUrl}')" data-i18n="open_in_new_window">${openText}</button>
                    <button class="btn btn-secondary" onclick="closeModal('shareResultModal')" data-i18n="close">${closeText}</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', resultHtml);
    document.getElementById('shareResultModal').style.display = 'block';
}

/**
 * 复制分享链接结果
 */
function copyShareResultUrl() {
    const urlInput = document.getElementById('shareResultUrl');
    urlInput.select();
    document.execCommand('copy');

    const btn = document.querySelector('#shareResultModal .btn-copy');
    const originalText = btn.textContent;
    btn.textContent = (typeof i18n !== 'undefined' ? i18n.t('copied') : '已复制!');
    setTimeout(() => {
        btn.textContent = originalText;
    }, 2000);
}

/**
 * 打开分享链接
 */
function openShareLink(url) {
    window.open(url, '_blank');
}

// 导出分享相关函数
window.createShare = createShare;
window.shareCustomTest = createShare;
window.showShareModal = showShareModal;
window.submitShare = submitShare;
window.showShareResult = showShareResult;
window.copyShareResultUrl = copyShareResultUrl;
window.openShareLink = openShareLink;

// =====================
// 新的自定义测试页面管理
// =====================

// 当前编辑的问题列表
let currentQuestions = [];

/**
 * 初始化自定义测试页面
 */
function initCustomTestPage() {
    const questionsContainer = document.getElementById('questionsContainer');
    if (questionsContainer) {
        updateQuestionsList();
    }
    bindPreviewEvents();
}

/**
 * 绑定预览事件
 */
function bindPreviewEvents() {
    const titleInput = document.getElementById('testTitle');
    const descInput = document.getElementById('testDesc');

    [titleInput, descInput].forEach(input => {
        if (input) {
            input.addEventListener('input', debounce(updatePreview, 300));
        }
    });
}

/**
 * 添加新问题
 */
function addNewQuestion() {
    // 使用更可靠的 ID 生成方式
    const newQuestion = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        text: '',
        type: 'text', // Default to text
        minLabel: typeof i18n !== 'undefined' ? i18n.t('fully_disagree') : '完全不同意',
        maxLabel: typeof i18n !== 'undefined' ? i18n.t('fully_agree') : '完全同意'
    };

    currentQuestions.push(newQuestion);
    updateQuestionsList();
    updatePreview();

    // 稍微延迟后打开编辑器
    setTimeout(() => editQuestion(newQuestion.id), 50);
}

/**
 * 更新问题列表显示
 */
function updateQuestionsList() {
    const container = document.getElementById('questionsContainer');
    const emptyState = document.getElementById('emptyQuestions');
    const badge = document.getElementById('questionCountBadge');

    if (!container) return;

    if (badge) {
        const unit = typeof i18n !== 'undefined' ? i18n.t('questions_unit') : '题';
        badge.textContent = `${currentQuestions.length} ${unit}`;
    }

    if (currentQuestions.length === 0) {
        if (emptyState) {
            emptyState.style.display = 'block';
        }
        container.innerHTML = '';
        return;
    }

    if (emptyState) {
        emptyState.style.display = 'none';
    }

    const typeLabels = {
        text: typeof i18n !== 'undefined' ? i18n.t('text_answer_type') : '文本问答'
    };

    const editTitle = typeof i18n !== 'undefined' ? i18n.t('edit') : '编辑';
    const duplicateTitle = typeof i18n !== 'undefined' ? i18n.t('duplicate') : '复制';
    const deleteTitle = typeof i18n !== 'undefined' ? i18n.t('delete') : '删除';
    const notSetText = typeof i18n !== 'undefined' ? i18n.t('content_not_set') : '未设置问题内容';

    let html = '';
    currentQuestions.forEach((q, index) => {
        html += `
            <div class="question-block-item" data-id="${q.id}">
                <div class="question-block-header">
                    <span class="question-block-num">${index + 1}</span>
                    <div class="question-block-actions">
                        <button class="btn-icon-small js-btn-edit" data-id="${q.id}" title="${editTitle}">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                        </button>
                        <button class="btn-icon-small js-btn-duplicate" data-id="${q.id}" title="${duplicateTitle}">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                            </svg>
                        </button>
                        <button class="btn-icon-small js-btn-delete" data-id="${q.id}" title="${deleteTitle}">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="question-block-text">${getQuestionText(q.text) || notSetText}</div>
                <div class="question-block-type">${typeLabels.text}</div>
            </div>
        `;
    });

    container.innerHTML = html;

    // 动态绑定事件，避免内联 onclick 的作用域问题
    container.querySelectorAll('.js-btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            editQuestion(btn.dataset.id);
        });
    });
    container.querySelectorAll('.js-btn-duplicate').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            duplicateQuestion(btn.dataset.id);
        });
    });
    container.querySelectorAll('.js-btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteQuestion(btn.dataset.id);
        });
    });
}

/**
 * 编辑问题
 */
function editQuestion(id) {
    // 转换 id 为数字（如果原来是数字的话），以匹配 currentQuestions 中的类型
    const numericId = Number(id);
    const question = currentQuestions.find(q => q.id === id || q.id === numericId);
    if (!question) return;

    const existingModal = document.querySelector('.question-editor-modal');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.className = 'question-editor-modal'; // 先不加 show，等下加
    
    // 构建模态框结构
    const content = document.createElement('div');
    content.className = 'question-editor-content';
    
    const header = document.createElement('div');
    header.className = 'question-editor-header';
    header.innerHTML = `
        <h3>${typeof i18n !== 'undefined' ? i18n.t('edit_question_title') : '编辑问题'}</h3>
        <button class="btn-icon-small" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
        </button>
    `;
    
    const body = document.createElement('div');
    body.className = 'question-editor-body';
    body.innerHTML = `
        <div class="form-group">
            <label>${typeof i18n !== 'undefined' ? i18n.t('question_content_label') : '问题内容'}</label>
            <textarea id="questionText" rows="3" maxlength="200" placeholder="${typeof i18n !== 'undefined' ? i18n.t('input_question_placeholder') : '输入您的问题...'}"></textarea>
        </div>
        <div class="form-group">
            <label>${typeof i18n !== 'undefined' ? i18n.t('answer_type_label') : '回答类型'}</label>
            <input type="text" value="${typeof i18n !== 'undefined' ? i18n.t('text_answer_type') : '文本问答'}" disabled>
        </div>
    `;
    // 设置 textarea 的值
    body.querySelector('#questionText').value = getQuestionText(question.text);
    
    const footer = document.createElement('div');
    footer.className = 'question-editor-footer';
    footer.innerHTML = `
        <button class="btn btn-secondary" type="button">${typeof i18n !== 'undefined' ? i18n.t('cancel') : '取消'}</button>
        <button class="btn btn-primary" type="button">${typeof i18n !== 'undefined' ? i18n.t('save') : '保存'}</button>
    `;
    
    // 组装
    content.appendChild(header);
    content.appendChild(body);
    content.appendChild(footer);
    modal.appendChild(content);
    document.body.appendChild(modal);

    // 绑定事件
    const closeBtn = header.querySelector('.btn-icon-small');
    const cancelBtn = footer.querySelector('.btn-secondary');
    const saveBtn = footer.querySelector('.btn-primary');
    
    const closeModal = () => {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    };
    
    const save = () => {
        if (typeof window.saveQuestion === 'function') {
            window.saveQuestion(id);
        } else {
            console.error('saveQuestion function not found');
            // Fallback internal logic just in case
            const text = document.getElementById('questionText').value.trim();
            if (!text) {
                showNotification(typeof i18n !== 'undefined' ? i18n.t('question_content_required') : '请输入问题内容', 'warning');
                return;
            }
            question.text = buildLocalizedQuestionText(text);
            question.type = 'text';
            closeModal();
            updateQuestionsList();
            updatePreview();
        }
    };

    closeBtn.onclick = closeModal;
    cancelBtn.onclick = closeModal;
    saveBtn.onclick = save;
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // 显示动画
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
}

/**
 * 关闭问题编辑器
 */
window.closeQuestionEditor = function() {
    const modal = document.querySelector('.question-editor-modal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    }
}

/**
 * 更新问题类型选项显示
 */
function updateQuestionTypeOptions() {
    const typeSelect = document.getElementById('questionType');
    const sliderOptions = document.getElementById('sliderOptions');
    if (!typeSelect || !sliderOptions) {
        return;
    }
    const type = typeSelect.value;
    sliderOptions.style.display = (type === 'yesno' || type === 'text') ? 'none' : 'block';
}

/**
 * 保存问题
 */
window.saveQuestion = function(id) {
    // 转换 id 为数字（如果原来是数字的话），以匹配 currentQuestions 中的类型
    const numericId = Number(id);
    const question = currentQuestions.find(q => q.id === id || q.id === numericId);
    if (!question) return;

    const text = document.getElementById('questionText').value.trim();

    if (!text) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('question_content_required') : '请输入问题内容', 'warning');
        return;
    }

    question.text = buildLocalizedQuestionText(text);
    question.type = 'text';
    question.minLabel = null;
    question.maxLabel = null;

    closeQuestionEditor();
    updateQuestionsList();
    updatePreview();
}

/**
 * 复制问题
 */
window.duplicateQuestion = function(id) {
    const numericId = Number(id);
    const question = currentQuestions.find(q => q.id === id || q.id === numericId);
    if (!question) return;

    const newQuestion = {
        ...question,
        id: Date.now() + Math.floor(Math.random() * 1000),
        text: buildLocalizedQuestionText(getQuestionText(question.text) + (typeof i18n !== 'undefined' ? i18n.t('copy_suffix') : ' (副本)'))
    };

    const index = currentQuestions.findIndex(q => q.id === id || q.id === numericId);
    currentQuestions.splice(index + 1, 0, newQuestion);

    updateQuestionsList();
    updatePreview();
}

/**
 * 删除问题
 */
window.deleteQuestion = async function(id) {
    if (currentQuestions.length <= 1) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('at_least_one_question') : '至少需要保留一个问题', 'warning');
        return;
    }

    if (!(await confirmDeleteTwice(typeof i18n !== 'undefined' ? i18n.t('confirm_delete_question') : '确定删除此问题吗？'))) return;

    const numericId = Number(id);
    currentQuestions = currentQuestions.filter(q => q.id !== id && q.id !== numericId);
    updateQuestionsList();
    updatePreview();
}

/**
 * 更新实时预览
 */
function updatePreview() {
    const container = document.getElementById('previewContent');
    const title = document.getElementById('testTitle')?.value || '';
    const desc = document.getElementById('testDesc')?.value || '';

    if (!container) return;

    if (currentQuestions.length === 0) {
        container.innerHTML = `
            <div class="preview-placeholder">
                <div class="preview-icon">👁️</div>
                <p>${typeof i18n !== 'undefined' ? i18n.t('add_questions_preview') : '添加问题后即可预览'}</p>
            </div>
        `;
        return;
    }

    let questionsHtml = '';
    currentQuestions.forEach((q, index) => {
        if (!q.text) return;

        let inputHtml = '';
        if (q.type === 'slider') {
            inputHtml = `
                <div class="slider-preview">
                    <input type="range" class="preview-question-input" min="1" max="10" value="5">
                    <div class="slider-labels-preview">
                        <span>${q.minLabel}</span>
                        <span>${q.maxLabel}</span>
                    </div>
                </div>
            `;
        } else if (q.type === 'yesno') {
            inputHtml = `
                <div class="yesno-preview">
                    <button class="yesno-btn-preview">${typeof i18n !== 'undefined' ? i18n.t('no') : '否'}</button>
                    <button class="yesno-btn-preview active">${typeof i18n !== 'undefined' ? i18n.t('yes') : '是'}</button>
                </div>
            `;
        } else if (q.type === 'scale') {
            inputHtml = `
                <div class="scale-preview">
                    ${[1,2,3,4,5].map(n => `<button class="scale-btn-preview ${n === 3 ? 'active' : ''}">${n}</button>`).join('')}
                </div>
            `;
        } else if (q.type === 'text') {
            inputHtml = `
                <div class="text-preview">
                    <textarea class="preview-question-input" rows="3" placeholder="${typeof i18n !== 'undefined' ? i18n.t('input_answer_placeholder') : '在此输入您的回答...'}" disabled></textarea>
                </div>
            `;
        }

        questionsHtml += `
            <div class="preview-question">
                <div class="preview-question-num">${typeof i18n !== 'undefined' ? i18n.t('question_num_prefix') : '问题 '}${index + 1}</div>
                <div class="preview-question-text">${getQuestionText(q.text)}</div>
                ${inputHtml}
            </div>
        `;
    });

    container.innerHTML = `
        <div class="preview-test-container">
            ${title ? `<h4 class="preview-title">${title}</h4>` : ''}
            ${desc ? `<p class="preview-desc">${desc}</p>` : ''}
            <div class="preview-questions-list">
                ${questionsHtml}
            </div>
        </div>
    `;
}

/**
 * 全屏预览
 */
function previewTest() {
    if (currentQuestions.length === 0) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('add_question_first') : '请先添加问题', 'warning');
        return;
    }

    const previewContent = document.getElementById('previewContent').innerHTML;

    const overlay = document.createElement('div');
    overlay.className = 'fullscreen-preview-overlay';
    overlay.innerHTML = `
        <div class="fullscreen-preview-content">
            <div class="fullscreen-preview-header">
                <h3>${typeof i18n !== 'undefined' ? i18n.t('full_preview') : '全屏预览'}</h3>
                <button class="btn-icon" onclick="closeFullscreenPreview()">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"/>
                        <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                </button>
            </div>
            <div class="fullscreen-preview-body">
                ${previewContent}
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    const style = document.createElement('style');
    style.textContent = `
        .fullscreen-preview-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            z-index: 3000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem;
            animation: fadeIn 0.3s ease;
        }
        .fullscreen-preview-content {
            background: var(--secondary-bg);
            border-radius: 1.5rem;
            width: 100%;
            max-width: 800px;
            max-height: 90vh;
            overflow-y: auto;
            border: 1px solid var(--border-color);
        }
        .fullscreen-preview-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1.5rem;
            border-bottom: 1px solid var(--border-color);
            position: sticky;
            top: 0;
            background: var(--secondary-bg);
            border-radius: 1.5rem 1.5rem 0 0;
        }
        .fullscreen-preview-body {
            padding: 2rem;
        }
        .preview-title {
            font-size: 1.5rem;
            color: var(--text-primary);
            margin-bottom: 1rem;
        }
        .preview-desc {
            color: var(--text-secondary);
            margin-bottom: 2rem;
            line-height: 1.6;
        }
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}

/**
 * 关闭全屏预览
 */
window.closeFullscreenPreview = function() {
    const overlay = document.querySelector('.fullscreen-preview-overlay');
    if (overlay) {
        overlay.remove();
    }
}

/**
 * 重置自定义测试表单
 */
window.resetCustomTest = function() {
    if (!confirm(typeof i18n !== 'undefined' ? i18n.t('confirm_reset_form') : '确定要重置表单吗？所有已输入的内容将丢失。')) return;

    currentQuestions = [];
    document.getElementById('testTitle').value = '';
    document.getElementById('testDesc').value = '';
    if (document.getElementById('maxResponses')) document.getElementById('maxResponses').value = '0';
    if (document.getElementById('expiresDays')) document.getElementById('expiresDays').value = '30';

    updateQuestionsList();
    updatePreview();

    showNotification(typeof i18n !== 'undefined' ? i18n.t('form_reset_success') : '表单已重置', 'success');
}

/**
 * 保存并生成分享链接
 */
window.saveAndShare = async function() {
    const title = document.getElementById('testTitle')?.value.trim();
    const desc = document.getElementById('testDesc')?.value.trim();

    if (!title) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('test_title_required') : '请输入问卷标题', 'warning');
        return;
    }

    // 尝试从DOM同步问题列表（兼容旧版编辑模式）
    if (!currentQuestions || currentQuestions.length === 0) {
        const domQuestions = [];
        const containerOld = document.getElementById('customQuestions');
        if (containerOld && containerOld.children.length > 0) {
            containerOld.querySelectorAll('.question-item').forEach((item, index) => {
                const input = item.querySelector('.custom-question-input');
                if (input && input.value.trim()) {
                     domQuestions.push({
                        id: index + 1,
                        text: input.value.trim(),
                        type: 'text'
                     });
                }
            });
        }
        if (domQuestions.length > 0) {
            currentQuestions = domQuestions;
        }
    }

    if (currentQuestions.length === 0) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('sharing_at_least_one_question') : '请至少添加一个问题', 'warning');
        return;
    }

    const validQuestions = currentQuestions.filter(q => {
        const text = getQuestionText(q.text);
        return text && text.trim();
    });
    if (validQuestions.length === 0) {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('at_least_one_valid_question') : '请至少添加一个有效问题', 'warning');
        return;
    }

    const questionsData = validQuestions.map((q, index) => ({
        id: index + 1,
        text: q.text,
        type: 'text'
    }));

    try {
        showNotification(typeof i18n !== 'undefined' ? i18n.t('creating_share_link') : '正在创建分享链接...', 'info');

        const saveResponse = await fetch('/api/tests/custom-test', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: title,
                description: desc || (typeof i18n !== 'undefined' ? i18n.t('custom_qa') : '自定义问答'),
                questions: questionsData,
                isPublic: true
            })
        });

        const saveResult = await saveResponse.json();

        if (!saveResult.success) {
            showNotification(saveResult.message || (typeof i18n !== 'undefined' ? i18n.t('save_test_failed') : '保存测试失败'), 'error');
            return;
        }

        const savedTestId = saveResult.data?.testId || saveResult.testId;
        if (!savedTestId) {
            showNotification(typeof i18n !== 'undefined' ? i18n.t('save_test_failed') : '保存测试失败', 'error');
            return;
        }

        const shareResponse = await fetch('/api/tests/share/custom-test', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                customTestId: savedTestId,
                creatorName: '',
                creatorContact: '',
                watermarkEnabled: true,
                watermarkText: 'Liam',
                maxResponses: parseInt(document.getElementById('maxResponses')?.value || '0'),
                expiresInDays: parseInt(document.getElementById('expiresDays')?.value || '30')
            })
        });

        const shareResult = await shareResponse.json();

        if (shareResult.success) {
            showShareResultModal(shareResult);
        } else {
            showNotification(shareResult.message || (typeof i18n !== 'undefined' ? i18n.t('create_share_link_failed') : '创建分享链接失败'), 'error');
        }
    } catch (error) {
        console.error('创建分享失败:', error);
        showNotification(typeof i18n !== 'undefined' ? i18n.t('create_share_link_failed') : '创建分享链接失败', 'error');
    }
}

/**
 * 显示分享结果模态框
 */
/**
 * 关闭分享结果弹窗
 */
window.closeShareModal = function() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            if (modal.parentNode) modal.parentNode.removeChild(modal);
        }, 300);
    }
};

// 使用事件委托处理所有关闭操作，确保动态生成的元素也能响应
document.addEventListener('click', function(e) {
    if (e.target.matches('.modal-close') || e.target.closest('.modal-close')) {
        window.closeShareModal();
    }
    // 点击遮罩层也可以关闭
    if (e.target.matches('.modal-overlay')) {
        window.closeShareModal();
    }
});

function showShareResultModal(data) {
    // 移除可能存在的旧弹窗
    window.closeShareModal();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay show';
    const payload = data.data || data;
    const displayUrl = payload.reviewUrl || payload.shareUrl || '';
    const displayTitle = payload.mode === 'review'
        ? '内容审核中：临时链接已生成'
        : (typeof i18n !== 'undefined' ? i18n.t('share_link_generated') : '分享链接已生成');
    const displayHint = payload.mode === 'review'
        ? '请先保存临时链接，审核通过后可在该页面生成正式分享链接'
        : (typeof i18n !== 'undefined' ? i18n.t('share_link_hint') : '分享此链接让朋友回答您的测试');

    modal.innerHTML = `
        <div class="modal-content share-result-modal" style="max-width: 450px;">
            <div class="modal-header">
                <h3>${displayTitle}</h3>
                <button type="button" class="modal-close" aria-label="Close">
                    <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" style="pointer-events: none;">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="modal-body">
                ${payload.mode === 'review' ? '' : `
                    <div class="qr-code-section" style="text-align: center; margin-bottom: 1.5rem;">
                        <canvas id="shareQrCanvas" style="max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);"></canvas>
                    </div>
                `}
                <div class="share-link-section">
                    <label>${payload.mode === 'review' ? '临时审核链接 (请保存)' : (typeof i18n !== 'undefined' ? i18n.t('share_link_auto_copied') : '分享链接 (已自动复制)')}</label>
                    <div class="share-link-row">
                        <input type="text" id="shareLinkInput" value="${displayUrl}" readonly onclick="this.select();">
                    </div>
                </div>
                <div class="share-tips">
                    <p>${displayHint}</p>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Generate QR Code client-side
    const qrCanvas = document.getElementById('shareQrCanvas');
    if (qrCanvas && typeof QRCode !== 'undefined' && payload.mode !== 'review') {
        QRCode.toCanvas(qrCanvas, displayUrl, {
            width: 200,
            margin: 2,
            color: {
                dark: "#000000",
                light: "#ffffff"
            }
        }, function (error) {
            if (error) console.error('QR Code generation failed:', error);
            else console.log('QR Code generated successfully');
        });
    }

    // 自动尝试复制链接 (仅复制，不跳转)
    setTimeout(() => {
        copyShareLink(true);
    }, 300);
}

/**
 * 复制分享链接
 * @param {boolean} isAuto - 是否为自动触发（自动触发不跳转）
 */
function copyShareLink(isAuto = false) {
    console.log('Attempting to copy share link...', { isAuto });
    const input = document.getElementById('shareLinkInput');
    if (!input) {
        console.error('Share link input not found!');
        return;
    }

    const url = input.value;
    
    // 如果是手动点击，立即尝试打开窗口以避开弹窗拦截
    if (!isAuto) {
        try {
            window.open(url, '_blank');
        } catch (e) {
            console.error('Pre-open window failed:', e);
        }
    }

    // 成功回调
    const handleSuccess = () => {
        console.log('Link copied successfully');
        showNotification(isAuto ? (typeof i18n !== 'undefined' ? i18n.t('link_copied_short') : '链接已复制') : (typeof i18n !== 'undefined' ? i18n.t('link_copied_redirecting') : '链接已复制，正在跳转...'), 'success');
    };

    // 失败回调
    const handleError = (err) => {
        console.error('Copy failed:', err);
        showNotification(typeof i18n !== 'undefined' ? i18n.t('copy_failed') : '复制失败，请手动复制', 'error');
    };

    // 优先使用 Clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url)
            .then(handleSuccess)
            .catch(err => {
                console.error('Clipboard API failed:', err);
                // Fallback
                if (doFallbackCopy(input)) {
                    handleSuccess();
                } else {
                    handleError(err);
                }
            });
    } else {
        // 回退兼容方案
        if (doFallbackCopy(input)) {
            handleSuccess();
        } else {
            handleError('Clipboard API not available and execCommand failed');
        }
    }
}

function doFallbackCopy(input) {
    try {
        input.select();
        return document.execCommand('copy');
    } catch (err) {
        console.error('Fallback copy error:', err);
        return false;
    }
}

window.closeShareModal = closeShareModal;

// 绑定全局函数
window.addNewQuestion = addNewQuestion;
window.editQuestion = editQuestion;
window.deleteQuestion = deleteQuestion;
window.duplicateQuestion = duplicateQuestion;
window.closeQuestionEditor = closeQuestionEditor;
window.saveQuestion = saveQuestion;
window.updateQuestionTypeOptions = updateQuestionTypeOptions;
window.updatePreview = updatePreview;
window.previewTest = previewTest;
window.closeFullscreenPreview = closeFullscreenPreview;
window.resetCustomTest = resetCustomTest;
window.saveAndShare = saveAndShare;
window.copyShareLink = copyShareLink;
