// 简化的多语言系统
class SimpleI18n {
    constructor() {
        this.currentLanguage = 'zh-CN';
        this.translations = {
            'zh-CN': {
            // 标题和描述
            'BDSM 测试': 'BDSM 测试',
            '探索你的内心世界': '探索你的内心世界',
            '通过科学的测试方法，了解你的BDSM喜好倾向': '通过科学的测试方法，了解你的BDSM喜好倾向',
            '联系我们': '联系我们',
            '© 2024 BDSM 喜好测试平台. 所有权利保留.': '© 2024 BDSM 喜好测试平台. 所有权利保留.',
            '本网站内容仅供成年人使用，请理性对待测试结果。': '本网站内容仅供成年人使用，请理性对待测试结果。',
            
            // 导航链接
            '首页': '首页',
            '开始测试': '开始测试',
            '自定义': '自定义',
            '瓶子管理': '瓶子管理',
            '结果': '结果',
            
            // 瓶子类型
            'SM性癖': 'SM性癖',
            'SP癖好': 'SP癖好',
            '束缚癖': '束缚癖',
            '角色扮演': '角色扮演',
            '感官刺激': '感官刺激',
            '心理控制': '心理控制',
            '恋物癖': '恋物癖',
            '展示癖': '展示癖',
            
            // 瓶子描述
            '施虐与受虐的快感': '施虐与受虐的快感',
            '打屁股的快感体验': '打屁股的快感体验',
            '束缚与被束缚的艺术': '束缚与被束缚的艺术',
            '不同身份的性幻想': '不同身份的性幻想',
            '多样化的感官体验': '多样化的感官体验',
            '精神层面的支配与服从': '精神层面的支配与服从',
            '对特定物品的性迷恋': '对特定物品的性迷恋',
            '展示与被观看的刺激': '展示与被观看的刺激',
            
            // 按钮文本
            '开始标准测试': '开始标准测试',
            '开始瓶子测试': '开始瓶子测试',
            '创建自定义测试': '创建自定义测试',
            '管理瓶子': '管理瓶子',
            '保存涂色': '保存涂色',
            '重置涂色': '重置涂色',
            '关闭': '关闭',
            
            // 瓶子详情页面
            '疼痛接受度': '疼痛接受度',
            '当前分数:': '当前分数:',
            '你对疼痛刺激较为敏感，偏好温和的体验': '你对疼痛刺激较为敏感，偏好温和的体验',
            '💡 建议先完成测试以获得准确的分析结果': '💡 建议先完成测试以获得准确的分析结果',
            '子项涂色': '子项涂色',
            '点击或拖动迷你瓶子调节液体高度，表示接受程度（0-100%）': '点击或拖动迷你瓶子调节液体高度，表示接受程度（0-100%）',
            
            // 子项目
            'ビンタ': '扇耳光',
            '腹パン': '肚子打',
            '蹴り': '踢',
            '手铐': '手铐',
            '绳索': '绳索',
            '束缚带': '束缚带',
            '拘束衣': '拘束衣',
            '脚镣': '脚镣',
            '眼罩': '眼罩',
            '口球': '口球',
            '项圈': '项圈',
            '训练': '训练',
            '惩罚': '惩罚',
            '奖励': '奖励',
            '规则': '规则',
            '仪式': '仪式',
            '服务': '服务',
            '表演': '表演',
            '展示': '展示',
            '命令': '命令',
            '控制': '控制',
            '决定': '决定',
            '指导': '指导',
            '监督': '监督',
            '管理': '管理',
            '统治': '统治',
            '领导': '领导',
            '听话': '听话',
            '顺从': '顺从',
            '配合': '配合',
            '献身': '献身',
            '忠诚': '忠诚',
            '依赖': '依赖',
            '崇拜': '崇拜',
            
            // 瓶子类别
            'SM 性癖': 'SM 性癖',
            '束缚': '束缚',
            '支配': '支配',
            '服从': '服从',
            '疼痛': '疼痛',
            '羞辱': '羞辱',
            '物恋': '物恋',
            '角色扮演': '角色扮演',
            'SM性癖': 'SM性癖',
            '束縛': '束缚',
            '支配': '支配',
            '服従': '服从',
            '痛み': '疼痛',
            '屈辱': '羞辱',
            'フェチ': '物恋',
            'ロールプレイ': '角色扮演',
            'SM Fetish': 'SM 性癖',
            'Bondage': '束缚',
            'Dominance': '支配',
            'Submission': '服从',
            'Pain': '疼痛',
            'Humiliation': '羞辱',
            'Fetish': '物恋',
            'Roleplay': '角色扮演'
            },
            'ja-JP': {
            // 标题和描述
            'BDSM 测试': 'BDSM テスト',
            '探索你的内心世界': 'あなたの内なる世界を探求する',
            '通过科学的测试方法，了解你的BDSM喜好倾向': '科学的なテスト方法で、あなたのBDSMの好みを知る',
            '联系我们': 'お問い合わせ',
            '© 2024 BDSM 喜好测试平台. 所有权利保留.': '© 2024 BDSMテストプラットフォーム. 全著作権所有.',
            '本网站内容仅供成年人使用，请理性对待测试结果。': 'このサイトのコンテンツは成人向けです。テスト結果を理性的に受け止めてください。',
            
            // 导航链接
            '首页': 'ホーム',
            '开始测试': 'テストを開始',
            '自定义': 'カスタマイズ',
            '瓶子管理': 'ボトル管理',
            '结果': '結果',
            
            // 瓶子类型
            'SM性癖': 'SM性癖',
            'SP癖好': 'SP趣味',
            '束缚癖': '縛り趣味',
            '角色扮演': 'ロールプレイ',
            '感官刺激': '感覚刺激',
            '心理控制': '心理的支配',
            '恋物癖': 'フェチ',
            '展示癖': '露出趣味',
            
            // 瓶子描述
            '施虐与受虐的快感': 'SとMの快楽',
            '打屁股的快感体验': 'お尻叩きの快楽体験',
            '束缚与被束缚的艺术': '縛りと被縛りの芸術',
            '不同身份的性幻想': '異なる身分の性的幻想',
            '多样化的感官体验': '多様な感覚体験',
            '精神层面的支配与服从': '精神的な支配と服従',
            '对特定物品的性迷恋': '特定の物品への性的執着',
            '展示与被观看的刺激': '展示と被観察の刺激',
            
            // 按钮文本
            '开始标准测试': '標準テストを開始',
            '开始瓶子测试': 'ボトルテストを開始',
            '创建自定义测试': 'カスタムテストを作成',
            '管理瓶子': 'ボトルを管理',
            '保存涂色': '塗りつぶしを保存',
            '重置涂色': '塗りつぶしをリセット',
            '关闭': '閉じる',
            
            // 瓶子详情页面
            '疼痛接受度': '痛みの受容度',
            '当前分数:': '現在のスコア:',
            '你对疼痛刺激较为敏感，偏好温和的体验': 'あなたは痛み刺激に敏感で、穏やかな体験を好みます',
            '💡 建议先完成测试以获得准确的分析结果': '💡 正確な分析結果を得るには、まずテストを完了してください',
            '子项涂色': 'サブアイテムの塗りつぶし',
            '点击或拖动迷你瓶子调节液体高度，表示接受程度（0-100%）': 'ミニボトルをクリックまたはドラッグして液体の高さを調整し、受容度を示します（0-100%）',
            
            // 子项目
            'ビンタ': 'ビンタ',
            '腹パン': '腹パン',
            '蹴り': '蹴り',
            '手铐': '手錠',
            '绳索': 'ロープ',
            '束缚带': '拘束ベルト',
            '拘束衣': '拘束衣',
            '脚镣': '足かせ',
            '眼罩': '目隠し',
            '口球': 'ボールガグ',
            '项圈': 'カラー',
            '训练': '訓練',
            '惩罚': '罰',
            '奖励': '報酬',
            '规则': 'ルール',
            '仪式': '儀式',
            '服务': 'サービス',
            '表演': 'パフォーマンス',
            '展示': '展示',
            '命令': '命令',
            '控制': '制御',
            '决定': '決定',
            '指导': '指導',
            '监督': '監督',
            '管理': '管理',
            '统治': '統治',
            '领导': 'リーダーシップ',
            '听话': '言うことを聞く',
            '顺从': '服従',
            '配合': '協力',
            '献身': '献身',
            '忠诚': '忠誠',
            '依赖': '依存',
            '崇拜': '崇拝',
            
            // 瓶子类别
            'SM 性癖': 'SM性癖',
            '束缚': '束縛',
            '支配': '支配',
            '服从': '服従',
            '疼痛': '痛み',
            '羞辱': '屈辱',
            '物恋': 'フェチ',
            '角色扮演': 'ロールプレイ',
            'SM性癖': 'SM性癖',
            '束縛': '束縛',
            '支配': '支配',
            '服従': '服従',
            '痛み': '痛み',
            '屈辱': '屈辱',
            'フェチ': 'フェチ',
            'ロールプレイ': 'ロールプレイ',
            'SM Fetish': 'SM性癖',
            'Bondage': '束縛',
            'Dominance': '支配',
            'Submission': '服従',
            'Pain': '痛み',
            'Humiliation': '屈辱',
            'Fetish': 'フェチ',
            'Roleplay': 'ロールプレイ'
            },
            'en-US': {
            // 标题和描述
            'BDSM 测试': 'BDSM Test',
            '探索你的内心世界': 'Explore Your Inner World',
            '通过科学的测试方法，了解你的BDSM喜好倾向': 'Understand your BDSM preferences through scientific testing methods',
            '联系我们': 'Contact Us',
            '© 2024 BDSM 喜好测试平台. 所有权利保留.': '© 2024 BDSM Test Platform. All rights reserved.',
            '本网站内容仅供成年人使用，请理性对待测试结果。': 'This website content is for adults only. Please treat test results rationally.',
            
            // 导航链接
            '首页': 'Home',
            '开始测试': 'Start Test',
            '自定义': 'Customize',
            '瓶子管理': 'Bottle Management',
            '结果': 'Results',
            
            // 瓶子类型
            'SM性癖': 'SM Fetish',
            'SP癖好': 'SP Preference',
            '束缚癖': 'Bondage Fetish',
            '角色扮演': 'Roleplay',
            '感官刺激': 'Sensory Stimulation',
            '心理控制': 'Psychological Control',
            '恋物癖': 'Fetish',
            '展示癖': 'Exhibitionism',
            
            // 瓶子描述
            '施虐与受虐的快感': 'Pleasure of Sadism and Masochism',
            '打屁股的快感体验': 'Pleasure Experience of Spanking',
            '束缚与被束缚的艺术': 'Art of Bondage and Being Bound',
            '不同身份的性幻想': 'Sexual Fantasies of Different Identities',
            '多样化的感官体验': 'Diverse Sensory Experiences',
            '精神层面的支配与服从': 'Spiritual Domination and Submission',
            '对特定物品的性迷恋': 'Sexual Obsession with Specific Objects',
            '展示与被观看的刺激': 'Excitement of Exhibition and Being Watched',
            
            // 按钮文本
            '开始标准测试': 'Start Standard Test',
            '开始瓶子测试': 'Start Bottle Test',
            '创建自定义测试': 'Create Custom Test',
            '管理瓶子': 'Manage Bottles',
            '保存涂色': 'Save Coloring',
            '重置涂色': 'Reset Coloring',
            '关闭': 'Close',
            
            // 瓶子详情页面
            '疼痛接受度': 'Pain Tolerance',
            '当前分数:': 'Current Score:',
            '你对疼痛刺激较为敏感，偏好温和的体验': 'You are sensitive to pain stimulation and prefer mild experiences',
            '💡 建议先完成测试以获得准确的分析结果': '💡 It is recommended to complete the test first for accurate analysis results',
            '子项涂色': 'Sub-item Coloring',
            '点击或拖动迷你瓶子调节液体高度，表示接受程度（0-100%）': 'Click or drag the mini bottle to adjust the liquid height, indicating acceptance level (0-100%)',
            
            // 子项目
            'ビンタ': 'Slap',
            '腹パン': 'Belly Punch',
            '蹴り': 'Kick',
            '踏みつけ': 'Trampling',
            '土下座': 'Doggy Style',
            '人間椅子': 'Human Chair',
            '落書き': 'Body Writing',
            '噛み': 'Biting',
            '一本鞭': 'Single Whip',
            'パドル': 'Paddle',
            '靴ベラ': 'Boots',
            'イラマ': 'Irama',
            '嘔吐': 'Vomit',
            '飲精': 'Drinking',
            '拘束': 'Restraint',
            '首輪': 'Collar',
            '緊縛': 'Bondage',
            '目隠し': 'Blindfold',
            '口枷': 'Gag',
            '鼻フック': 'Nose Hook',
            '洗腸/浣腸': 'Enema',
            '呼吸管理': 'Breath Control',
            '首絞め': 'Neck Squeeze',
            '失神': 'Fainting',
            '水責め': 'Water Torture',
            '仏蝉': 'Buddhist Chant',
            '飲尿': 'Urine Drinking',
            '黄金': 'Golden Shower',
            '電気首輪': 'Electric Collar',
            '乳首電流': 'Nipple Electric',
            'スタンガン': 'Stun Gun',
            'タッカー': 'Tacker',
            '針刺し': 'Needle Play',
            '人間灰皿': 'Human Ashtray',
            '催眠': 'Hypnosis',
            '浣腸': 'Enema',
            '内便器': 'Scat',
            '野外調教': 'Outdoor Training',
            '放置': 'Abandonment',
            '快楽責め': 'Pleasure Torture',
            '輪姦': 'Gang Rape',
            'フィスト': 'Fisting',
            'フェラ': 'Fellatio',
            '泥酔': 'Drunk',
            'おもちゃ': 'Toys',
            '制服': 'Uniform',
            '野外露出': 'Outdoor Exposure',
            '手コキ足コキ': 'Handjob Footjob',
            '媚薬': 'Aphrodisiac',
            '触手': 'Tentacle',
            '母乳': 'Breast Milk',
            'スワッピング': 'Swapping',
            '中出し': 'Creampie',
            'NTR': 'NTR',
            'ぶっかけ': 'Bukkake',
            'コスプレ': 'Cosplay',
            '首絞め': 'Neck Squeeze',
            '失禁': 'Incontinence',
            '言葉責め': 'Verbal Abuse',
            '縄': 'Rope',
            '手錠': 'Handcuffs',
            '鎖': 'Chains',
            'テープ': 'Tape',
            '拘束衣': 'Straightjacket',
            '開脚器': 'Spreader Bar',
            '吊り': 'Suspension',
            '目隠し': 'Blindfold',
            '口枷': 'Gag',
            '首輪': 'Collar',
            'リード': 'Leash',
            '足枷': 'Ankle Cuffs',
            'アームバインダー': 'Arm Binder',
            'ホッグタイ': 'Hogtie',
            'ミイラ化': 'Mummification',
            'ケージ': 'Cage',
            '晒し台': 'Stocks',
            'バキュームベッド': 'Vacuum Bed',
            '感覚遮断': 'Sensory Deprivation',
            'プレディカメント': 'Predicament Bondage',
            '主人/奴隷': 'Master/Slave',
            '先生/生徒': 'Teacher/Student',
            '医者/患者': 'Doctor/Patient',
            '警官/犯人': 'Police/Criminal',
            '親/子': 'Parent/Child',
            '上司/部下': 'Boss/Employee',
            'Dom/Sub': 'Dom/Sub',
            'Daddy/Little': 'Daddy/Little',
            '飼い主/ペット': 'Owner/Pet',
            '調教師/被調教者': 'Trainer/Trainee',
            '捕獲者/捕虜': 'Captor/Captive',
            '王族/召使い': 'Royalty/Servant',
            '神父/罪人': 'Priest/Sinner',
            'バンパイア/犠牲者': 'Vampire/Victim',
            'エイリアン/人間': 'Alien/Human',
            '悪魔/天使': 'Demon/Angel',
            '海賊/捕虜': 'Pirate/Captive',
            '騎士/姫': 'Knight/Princess',
            '氷': 'Ice',
            'ロウ': 'Wax',
            '羽根': 'Feather',
            '電気': 'Electric',
            '熱': 'Heat',
            '振動': 'Vibration',
            'ピンホイール': 'Pinwheel',
            'ブラシ': 'Brush',
            'シルク': 'Silk',
            'ファー': 'Fur',
            '金属': 'Metal',
            'ガラス': 'Glass',
            'オイル': 'Oil',
            'メンソール': 'Menthol',
            'カプサイシン': 'Capsaicin',
            '音響': 'Sound',
            '香り': 'Scent',
            'テクスチャー': 'Texture',
            '屈辱': 'Humiliation',
            '言葉責め': 'Verbal Abuse',
            '洗脳': 'Brainwashing',
            '催眠': 'Hypnosis',
            '人格否定': 'Degradation',
            '調教': 'Training',
            '服従': 'Obedience',
            '罰': 'Punishment',
            '褒美': 'Reward',
            'ルール': 'Rules',
            'プロトコル': 'Protocol',
            '儀式': 'Ritual',
            '崇拝': 'Worship',
            '否定': 'Denial',
            '寸止め': 'Edging',
            'オーガズム管理': 'Orgasm Control',
            '貞操': 'Chastity',
            '脅迫': 'Blackmail',
            '足': 'Feet',
            '下着': 'Underwear',
            'ストッキング': 'Stockings',
            '革': 'Leather',
            'ラテックス': 'Latex',
            '制服': 'Uniform',
            '靴': 'Shoes',
            'ブーツ': 'Boots',
            '手袋': 'Gloves',
            'コルセット': 'Corset',
            'マスク': 'Mask',
            'ヘルメット': 'Helmet',
            'ラバー': 'Rubber',
            'PVC': 'PVC',
            'シルク': 'Silk',
            'サテン': 'Satin',
            'レース': 'Lace',
            'デニム': 'Denim',
            '公然': 'Public',
            '覗き': 'Voyeur',
            '露出': 'Exposure',
            'ウェブカメラ': 'Webcam',
            '撮影': 'Photography',
            '配信': 'Streaming',
            '野外': 'Outdoor',
            '窓際': 'Window',
            'バルコニー': 'Balcony',
            '車内': 'In Car',
            'ビーチ': 'Beach',
            '森': 'Forest',
            'クラブ': 'Club',
            'パーティー': 'Party',
            '鏡': 'Mirror',
            'ビデオ通話': 'Video Call',
            'SNS': 'Social Media',
            '匿名': 'Anonymous',
            '手铐': 'Handcuffs',
            '绳索': 'Rope',
            '束缚带': 'Bondage Tape',
            '拘束衣': 'Straightjacket',
            '脚镣': 'Leg Irons',
            '眼罩': 'Blindfold',
            '口球': 'Ball Gag',
            '项圈': 'Collar',
            '训练': 'Training',
            '惩罚': 'Punishment',
            '奖励': 'Reward',
            '规则': 'Rules',
            '仪式': 'Ritual',
            '服务': 'Service',
            '表演': 'Performance',
            '展示': 'Exhibition',
            '命令': 'Command',
            '控制': 'Control',
            '决定': 'Decision',
            '指导': 'Guidance',
            '监督': 'Supervision',
            '管理': 'Management',
            '统治': 'Domination',
            '领导': 'Leadership',
            '听话': 'Obedient',
            '顺从': 'Submissive',
            '配合': 'Cooperation',
            '献身': 'Devotion',
            '忠诚': 'Loyalty',
            '依赖': 'Dependency',
            '崇拜': 'Adoration',
            
            // 瓶子类别
            'SM 性癖': 'SM Fetish',
            '束缚': 'Bondage',
            '支配': 'Dominance',
            '服从': 'Submission',
            '疼痛': 'Pain',
            '羞辱': 'Humiliation',
            '物恋': 'Fetish',
            '角色扮演': 'Roleplay',
            'SM性癖': 'SM Fetish',
            '束縛': 'Bondage',
            '支配': 'Dominance',
            '服従': 'Submission',
            '痛み': 'Pain',
            '屈辱': 'Humiliation',
            'フェチ': 'Fetish',
            'ロールプレイ': 'Roleplay',
            'SM Fetish': 'SM Fetish',
            'Bondage': 'Bondage',
            'Dominance': 'Dominance',
            'Submission': 'Submission',
            'Pain': 'Pain',
            'Humiliation': 'Humiliation',
            'Fetish': 'Fetish',
            'Roleplay': 'Roleplay'
            }
        };
        
        this.init();
    }
    
    // 初始化
    init() {
        // 从localStorage获取保存的语言
        const savedLang = localStorage.getItem('bdsm_test_language');
        if (savedLang && this.translations[savedLang]) {
            this.currentLanguage = savedLang;
        }
        
        // 保存所有元素的原始文本
        this.saveOriginalTexts();
        
        // 应用当前语言
        this.applyLanguage();
    }
    
    // 设置语言
    setLanguage(langCode) {
        if (this.translations[langCode]) {
            this.currentLanguage = langCode;
            localStorage.setItem('bdsm_test_language', langCode);
            this.applyLanguage();
            return true;
        }
        return false;
    }
    
    // 获取翻译
    translate(text) {
        const langTranslations = this.translations[this.currentLanguage];
        return langTranslations[text] || text;
    }
    
    // 保存所有元素的原始文本
    saveOriginalTexts() {
        // 如果originalTexts还没有初始化，初始化它
        if (!this.originalTexts) {
            this.originalTexts = new WeakMap();
        }
        
        // 选择所有需要翻译的元素，但排除div元素，因为div通常包含子元素，直接翻译会破坏HTML结构
        const elements = document.querySelectorAll(
            'h1, h2, h3, h4, h5, h6, p, span, a, button, label, option, li, td, th, .nav-link, .bottle-label-top, .bottle-description, .sub-item-label'
        );
        
        elements.forEach((element) => {
            // 跳过不需要翻译的元素
            if (element.id === 'languageSelect' || 
                element.classList.contains('bottle-liquid') ||
                element.classList.contains('bottle') ||
                element.tagName === 'SCRIPT' ||
                element.tagName === 'STYLE' ||
                element.tagName === 'INPUT' ||
                element.tagName === 'TEXTAREA' ||
                element.tagName === 'FORM') {
                return;
            }
            
            // 只保存没有保存过的原始文本
            if (!this.originalTexts.has(element)) {
                // 获取并保存原始文本
                const originalText = element.textContent.trim();
                if (originalText) {
                    this.originalTexts.set(element, originalText);
                    console.log('Saved original text for element:', originalText);
                }
            }
        });
        
        // 特殊处理需要翻译的div元素（只有特定类名的div）
        const specialDivs = document.querySelectorAll(
            '.bottle-label-top, .bottle-description, .sub-item-label, .score-label, .bottle-percentage'
        );
        
        specialDivs.forEach((element) => {
            // 只保存没有保存过的原始文本
            if (!this.originalTexts.has(element)) {
                // 获取并保存原始文本
                const originalText = element.textContent.trim();
                if (originalText) {
                    this.originalTexts.set(element, originalText);
                    console.log('Saved original text for special div:', originalText);
                }
            }
        });
        
        console.log('Saved original texts for', this.originalTexts.size, 'elements');
    }
    
    // 应用语言到所有元素
    applyLanguage() {
        console.log('Applying language:', this.currentLanguage);
        
        // 选择所有需要翻译的元素，但排除div元素，因为div通常包含子元素，直接翻译会破坏HTML结构
        const elements = document.querySelectorAll(
            'h1, h2, h3, h4, h5, h6, p, span, a, button, label, option, li, td, th, .nav-link, .bottle-label-top, .bottle-description, .sub-item-label'
        );
        
        console.log('Found elements to translate:', elements.length);
        
        elements.forEach((element, index) => {
            // 跳过不需要翻译的元素
            if (element.id === 'languageSelect' || 
                element.classList.contains('bottle-liquid') ||
                element.classList.contains('bottle') ||
                element.tagName === 'SCRIPT' ||
                element.tagName === 'STYLE' ||
                element.tagName === 'INPUT' ||
                element.tagName === 'TEXTAREA' ||
                element.tagName === 'FORM') {
                return;
            }
            
            // 获取原始文本
            let originalText = this.originalTexts.get(element);
            
            // 如果没有保存过原始文本，保存并使用当前文本
            if (!originalText) {
                originalText = element.textContent.trim();
                if (originalText) {
                    this.originalTexts.set(element, originalText);
                }
            }
            
            if (!originalText) return;
            
            // 获取翻译
            const translatedText = this.translate(originalText);
            
            // 更新文本
            if (element.textContent.trim() !== translatedText) {
                element.textContent = translatedText;
                console.log(`Translated element ${index}: "${originalText}" → "${translatedText}"`);
            }
        });
        
        // 特殊处理需要翻译的div元素（只有特定类名的div）
        const specialDivs = document.querySelectorAll(
            '.bottle-label-top, .bottle-description, .sub-item-label, .score-label, .bottle-percentage'
        );
        
        console.log('Found special divs to translate:', specialDivs.length);
        
        specialDivs.forEach((element, index) => {
            // 获取原始文本
            let originalText = this.originalTexts.get(element);
            
            // 如果没有保存过原始文本，保存并使用当前文本
            if (!originalText) {
                originalText = element.textContent.trim();
                if (originalText) {
                    this.originalTexts.set(element, originalText);
                }
            }
            
            if (!originalText) return;
            
            // 获取翻译
            const translatedText = this.translate(originalText);
            
            // 更新文本
            if (element.textContent.trim() !== translatedText) {
                element.textContent = translatedText;
                console.log(`Translated special div ${index}: "${originalText}" → "${translatedText}"`);
            }
        });
        
        // 更新页面标题
        document.title = this.translate('BDSM 测试') + ' - ' + this.translate('探索你的内心世界');
        console.log('Updated page title to:', document.title);
    }
}

// 创建并暴露全局i18n对象
window.i18n = new SimpleI18n();

// 全局语言切换函数
window.switchLanguage = function(langCode) {
    console.log('Switching language to:', langCode);
    window.i18n.setLanguage(langCode);
    console.log('Language switched successfully!');
};

// 测试函数
window.testTranslation = function() {
    console.log('Testing translation...');
    console.log('Current language:', window.i18n.currentLanguage);
    console.log('Available languages:', Object.keys(window.i18n.translations));
    
    // 测试几个关键翻译
    const testTexts = ['首页', '开始测试', '结果', 'SM 性癖', '束缚', 'ビンタ', '腹パン', '蹴り'];
    testTexts.forEach(text => {
        console.log(`${text} → ${window.i18n.translate(text)}`);
    });
};

console.log('SimpleI18n initialized successfully!');
console.log('Available languages:', Object.keys(window.i18n.translations));
console.log('Current language:', window.i18n.currentLanguage);
