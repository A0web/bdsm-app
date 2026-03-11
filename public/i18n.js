// 多语言配置文件
const i18n = {
    // 语言列表
    languages: [
        { code: 'zh-CN', name: '简体中文', default: true },
        { code: 'zh-TW', name: '繁體中文' },
        { code: 'ja-JP', name: '日本語' },
        { code: 'en-US', name: 'English' }
    ],
    
    // 当前语言
    currentLanguage: 'zh-CN',
    
    // 翻译数据
    translations: {
        // 简体中文
        'zh-CN': {
            page_title: "BDSM 喜好测试 - Liam",
            meta_description: "由 Liam 制作的 BDSM 喜好测试平台，通过科学的问卷评估你的SM、SP、Bondage等各项偏好指数",
            test_title_placeholder: "例如：我们的BDSM偏好测试",
            test_desc_placeholder: "简单介绍一下这个测试的目的...",
            category_name_placeholder: "请输入类别名称",
            category_desc_placeholder: "请输入类别描述",
            test_data_not_loaded: "测试数据未加载，无法提交",
            qr_load_failed: "二维码加载失败",
            invalid_share_link_text: "分享链接无效",
            input_answer_placeholder: "请输入您的回答...",
            completely_disagree: "完全不同意",
            completely_agree: "完全同意",
            yes: "是",
            no: "否",
            already_submitted_msg: "您已提交过回答",
            fill_contact_info_msg: "如果您尚未填写联系方式，可以在下方继续填写。",
            submitting: "提交中...",
            submit_failed: "提交失败，请重试",
            submit_answers: "提交回答",
            error: "错误",
            load_failed: "加载失败",
            loading_data: "正在加载数据...",
            error_loading_data: "加载数据失败，请刷新重试",
            test_results: "BDSM 测试结果",
            scan_qr_contact: "扫描二维码联系我（图片内可替换为真实二维码）",
            wechat: "微信",
            qq: "QQ",
            telegram: "Telegram",
            export_image_error: "导出图片失败",
            top_preferences: "你的前三偏好",
            loading: '加载中...',
            no_data: '暂无数据',
            no_saved_tests: '暂无保存的自定义测试',
            difficulty_beginner: '入门',
            difficulty_intermediate: '中级',
            difficulty_advanced: '高级',
            questions_count: '个问题',
            start_test: '开始测试',
            edit: '编辑',
            share_test: '分享测试',
            delete: '删除',
            type_slider: '滑块 (1-10)',
            type_yesno: '是/否',
            type_scale: '量表 (1-5)',
            fully_disagree: '完全不同意',
            fully_agree: '完全同意',
            delete_question: '删除问题',
            test_loaded_for_edit: '测试已加载，请修改后保存',
            confirm_delete_test: '确定要删除这个测试吗？',
            test_deleted: '测试已删除',
            please_fill_all_fields: '请填写所有必填字段',
            preview_in_development: '预览功能开发中',
            test_title_placeholder: '例如：我们的BDSM偏好测试',
            test_desc_placeholder: '简单介绍一下这个测试的目的...',
            shared_results_loaded: '已加载分享的测试结果',
            save_coloring_success: '保存涂色数据成功',
            save_coloring_error: '保存涂色数据失败',
            reset_coloring_success: '重置涂色数据成功',
            reset_coloring_error: '重置涂色数据失败',
            unlimited: '不限',
            '7_days': '7天',
            '30_days': '30天',
            '90_days': '90天',
            '1_year': '1年',
            please_input_category_name: '请输入类别名称',
            please_input_category_desc: '请输入类别描述',
            questions_unit: '题',
            standard_question_count_label: '标准测试题量',
            standard_question_count_hint: '每次随机抽取40题起步，题目越多结果越精准',
            start_standard_test: '开始标准测试',
            start_bottle_test: '开始瓶子测试',
            custom_test_desc: '设计专属问卷，让朋友或伴侣回答，了解彼此的BDSM偏好',
            test_info: '问卷信息',
            test_title: '问卷标题',
            test_description: '问卷说明',
            questions_list: '问题列表',
            no_questions_yet: '还没有问题',
            click_add_question: '点击下方按钮添加问题',
            add_question: '添加问题',
            live_preview: '实时预览',
            add_questions_preview: '添加问题后即可预览',
            share_settings: '分享设置',
            max_responses_limit: '最大回答数',
            expires_after: '有效期',
            reset_form: '重置表单',
            reset: '重置',
            save_and_share: '保存并分享',
            generate_share_link: '生成分享链接',
            my_tests: '我的测试',
            edit_category: '编辑类别',
            category_name: '类别名称',
            category_description: '类别描述',
            category_color: '类别颜色',
            delete_category: '删除类别',
            bdsm_test: 'BDSM 测试',
            home: '首页',
            customize: '自定义',
            results: '结果',
            language_selection: '选择语言',
            explore_your_inner_world: '探索你的内心世界',
            intro_description: '通过科学的测试方法，了解你的BDSM喜好倾向',
            previous: '上一题',
            next: '下一题',
            create_custom_test: '创建自定义测试',
            low_interest_template: '你对${name}的兴趣较低',
            medium_interest_template: '你对${name}有适度的兴趣',
            high_interest_template: '你对${name}有很高的兴趣',
            share_test_title: '分享 "${name}"',
            contact_visible_hint: '回答者可以看到此联系方式',
            max_responses_label_hint: '最大回答数（0表示不限）',
            scan_or_copy_hint: '扫描二维码或复制下方链接',
            share_code_label: '分享码',
            open_in_new_window: '在新窗口打开',
            text_answer_type: '文本问答',
            duplicate: '复制',
            content_not_set: '未设置问题内容',
            edit_question_title: '编辑问题',
            question_content_label: '问题内容',
            answer_type_label: '回答类型',
            question_content_required: '请输入问题内容',
            questions: {
                1: { text: "你对轻度疼痛刺激的接受程度如何？", label_min: "完全不能接受", label_max: "非常喜欢" },
                2: { text: "你对被束缚控制的兴趣程度？", label_min: "毫无兴趣", label_max: "极度渴望" },
                3: { text: "你对打屁股类活动的喜好程度？", label_min: "完全排斥", label_max: "非常喜欢" },
                4: { text: "你对角色扮演和权力交换的兴趣？", label_min: "不感兴趣", label_max: "极度兴奋" },
                5: { text: "你对感官刺激（冰块、羽毛等）的喜好？", label_min: "不喜欢", label_max: "非常享受" },
                6: { text: "你对中等强度疼痛的承受能力？", label_min: "无法承受", label_max: "完全可以" },
                7: { text: "你对使用道具进行束缚的兴趣？", label_min: "害怕恐惧", label_max: "充满期待" },
                8: { text: "你对在SP活动中使用不同工具的接受度？", label_min: "只能接受手", label_max: "各种工具都可以" },
                9: { text: "你对主导他人的兴趣程度？", label_min: "完全不想", label_max: "非常渴望" },
                10: { text: "你对温度刺激（蜡烛、冰块）的喜好？", label_min: "不能接受", label_max: "非常喜欢" },
                11: { text: "你对强烈疼痛刺激的态度？", label_min: "绝对不行", label_max: "可以尝试" },
                12: { text: "你对长时间束缚的接受程度？", label_min: "几分钟都不行", label_max: "几小时都可以" },
                13: { text: "你对公开场合进行SP活动的想法？", label_min: "绝对不可以", label_max: "很有吸引力" },
                14: { text: "你对被他人完全支配的感受？", label_min: "非常抗拒", label_max: "完全服从" },
                15: { text: "你对多种感官刺激同时进行的兴趣？", label_min: "太过刺激", label_max: "非常期待" },
                16: { text: "你对语言羞辱或心理压制的接受度？", label_min: "完全不能接受", label_max: "可以适度尝试" },
                17: { text: "你对被制定严格规则并服从的感受？", label_min: "非常抗拒", label_max: "有点兴奋" },
                18: { text: "你对长期的精神支配关系的兴趣？", label_min: "不感兴趣", label_max: "非常向往" },
                19: { text: "你对公开承认身份（如Sub/Dom）的想法？", label_min: "不愿意", label_max: "愿意并自豪" },
                20: { text: "你对评价与奖惩体系的敏感程度？", label_min: "不在意", label_max: "非常在意且有效" },
                21: { text: "你对特定材质（皮革、丝袜等）的偏好？", label_min: "无感觉", label_max: "非常迷恋" },
                22: { text: "你对气味、触感等物理特性有执着吗？", label_min: "没有", label_max: "很明显" },
                23: { text: "你对特定服饰/道具的性吸引力？", label_min: "几乎没有", label_max: "非常强烈" },
                24: { text: "你会主动收集或准备偏好物品吗？", label_min: "不会", label_max: "经常会" },
                25: { text: "偏好物品是否是必须条件？", label_min: "完全不是", label_max: "往往是" },
                26: { text: "你对被观看或公开展示的兴奋度？", label_min: "不兴奋", label_max: "非常兴奋" },
                27: { text: "你愿意在半公开环境参与轻度展示吗？", label_min: "不愿意", label_max: "愿意尝试" },
                28: { text: "你对拍照或录制并分享的接受度？", label_min: "不接受", label_max: "可在安全范围内" },
                29: { text: "你对被评价或点赞的刺激程度？", label_min: "无感觉", label_max: "很刺激" },
                30: { text: "你在保证安全匿名的前提下展示意愿？", label_min: "仍不愿意", label_max: "愿意尝试" },
                31: { text: "我尤其喜欢在卧室里被支配。", label_min: "完全不同意", label_max: "完全同意" },
                32: { text: "我尤其喜欢在卧室里支配我的伴侣。", label_min: "完全不同意", label_max: "完全同意" },
                33: { text: "在私密生活中，我喜欢感受疼痛，并且喜欢着疼痛给自己带来的反馈，如淤青，眼泪等等。", label_min: "完全不同意", label_max: "完全同意" },
                34: { text: "在私密生活中，我喜欢给我的伴侣带来疼痛，并且喜欢看疼痛给TA带来反馈，如淤青，眼泪等等。", label_min: "完全不同意", label_max: "完全同意" },
                35: { text: "我没有任何恋物癖（皮革，乳胶，丝袜等等）。", label_min: "完全不同意", label_max: "完全同意" },
                36: { text: "如果我不能满足自己伴侣的所有欲望，我会鼓励TA去找别人来满足TA。", label_min: "完全不同意", label_max: "完全同意" },
                37: { text: "我可以在某一时间段内臣服于我的伴侣，然后在另一个时候支配TA（无论是对同一个人或者另一个人）。", label_min: "完全不同意", label_max: "完全同意" },
                38: { text: "我愿意尝试任何新鲜事物，即使我觉得自己可能不喜欢。", label_min: "完全不同意", label_max: "完全同意" },
                39: { text: "在私密生活中，被适度折磨的想法是很吸引人的。", label_min: "完全不同意", label_max: "完全同意" },
                40: { text: "折磨某人的想法是很吸引人的。", label_min: "完全不同意", label_max: "完全同意" },
                41: { text: "我会自然而然地在一段关系中承担培育，引导的责任，成为像父母一样的角色。", label_min: "完全不同意", label_max: "完全同意" },
                42: { text: "我希望我的伴侣在一段关系中承担培育，引导的责任，成为像父母一样的角色。", label_min: "完全不同意", label_max: "完全同意" },
                43: { text: "我喜欢在私密生活中被语言羞辱或者被叫羞辱性的称呼。", label_min: "完全不同意", label_max: "完全同意" },
                44: { text: "我喜欢在私密生活中用语言羞辱我的伴侣。", label_min: "完全不同意", label_max: "完全同意" },
                45: { text: "我喜欢扮演和我真实年龄有（较大）区别的角色。", label_min: "完全不同意", label_max: "完全同意" },
                46: { text: "在伴侣方面,我倾向于选择和我有很大年龄差距的人。", label_min: "完全不同意", label_max: "完全同意" },
                47: { text: "我喜欢我的性伴侣在卧室里完完全全由我掌管，并且对TA发号施令。", label_min: "完全不同意", label_max: "完全同意" },
                48: { text: "我喜欢在卧室里被我的性伴侣完完全全掌控，并且对我发号施令。", label_min: "完全不同意", label_max: "完全同意" },
                49: { text: "在私密生活中，我经常表现出动物的行为（咆哮，嚎叫等）。", label_min: "完全不同意", label_max: "完全同意" },
                50: { text: "在理想的关系中，我应当没有什么下限，我的一切应当属于我的伴侣，由TA来决定什么是对我好的。", label_min: "完全不同意", label_max: "完全同意" },
                51: { text: "在理想的关系中，伴侣应当没有什么下限，ta的一切应当属于我，由我来决定什么是对ta好的。", label_min: "完全不同意", label_max: "完全同意" },
                52: { text: "我希望发生亲密行为的时候，我的伴侣是完全被捆绑住的。", label_min: "完全不同意", label_max: "完全同意" },
                53: { text: "我想在亲密生活时完全被束缚住。", label_min: "完全不同意", label_max: "完全同意" },
                54: { text: "在亲密行为期间完全不被尊重对我来说有吸引力。", label_min: "完全不同意", label_max: "完全同意" },
                55: { text: "在二人世界里完全不尊重我的伴侣对我来说很有吸引力。", label_min: "完全不同意", label_max: "完全同意" },
                56: { text: "我喜欢被伴侣当成宠物，被关在笼子里，用宠物专用的碗吃饭，被抚摸等。", label_min: "完全不同意", label_max: "完全同意" },
                57: { text: "我喜欢把伴侣当成宠物，把TA关在笼子里，给TA用宠物专用的碗吃饭，抚摸TA等。", label_min: "完全不同意", label_max: "完全同意" },
                58: { text: "我喜欢表现得像一个宠物（狗，猫，小马驹等）。", label_min: "完全不同意", label_max: "完全同意" },
                59: { text: "我喜欢让别人看到我的裸体，甚至（尤其）是在他们没有打算去这么做的时候。", label_min: "完全不同意", label_max: "完全同意" },
                60: { text: "我喜欢看别人的裸体或性行为，甚至（尤其）是在他们不知情的情况下。", label_min: "完全不同意", label_max: "完全同意" },
                61: { text: "用顽皮或者反抗的方式来和支配者对话是臣服者的乐趣之一。", label_min: "完全不同意", label_max: "完全同意" },
                62: { text: "我想每周7天，每天24小时不间断地服务我的伴侣，并把它当作我一生的目标。", label_min: "完全不同意", label_max: "完全同意" },
                63: { text: "我想要我的伴侣每周7天，每天24小时不间断地向我臣服，并愿意承担相应的责任。", label_min: "完全不同意", label_max: "完全同意" },
                64: { text: "我喜欢穿着或表现得像小孩子一样，或做适合小孩子的事情，如给绘画书上色或去游乐场。", label_min: "完全不同意", label_max: "完全同意" },
                65: { text: "在二人世界里（用衣服，绳子，链条等）限制我伴侣的身体对我来说有吸引力。", label_min: "完全不同意", label_max: "完全同意" },
                66: { text: "在二人世界里被我的伴侣（用衣服，绳子，链条等）限制身体对我来说很有吸引力。", label_min: "完全不同意", label_max: "完全同意" },
                67: { text: "当我尝试了自己并不喜欢的事情之后，我觉得这没什么大不了的，这是探寻自己喜好的必经之路。", label_min: "完全不同意", label_max: "完全同意" },
                68: { text: "我有很多性幻想，并且比其他和我一样有一些性怪癖的人更乐于尝试。", label_min: "完全不同意", label_max: "完全同意" },
                69: { text: "如果我是单身，我出于性关系和/或情感目的，想加入一对情侣或多人关系。", label_min: "完全不同意", label_max: "完全同意" },
                70: { text: "我享受成为我的伴侣的家庭佣人，操持所有家务，如烹饪，清洁等，并以此为骄傲。", label_min: "完全不同意", label_max: "完全同意" },
                71: { text: "比起主动地臣服，我更喜欢被迫臣服。", label_min: "完全不同意", label_max: "完全同意" },
                72: { text: "比起TA主动地臣服，我更喜欢强迫我的伴侣臣服。", label_min: "完全不同意", label_max: "完全同意" },
                73: { text: "和一群属于我，服务于我的奴隶生活在一起是我人生的终极目标。", label_min: "完全不同意", label_max: "完全同意" },
                74: { text: "我想在一个正式的环境中（为主人）服务，并且有严格的奴隶训练，规定好的身体姿势和仪式等。", label_min: "完全不同意", label_max: "完全同意" }
            },
            categories: {
                'sm': 'SM 性癖',
                'sp': 'SP 喜好',
                'bondage': '束缚',
                'roleplay': '角色扮演',
                'sensory': '感官刺激',
                'psychological': '心理控制',
                'fetish': '恋物癖',
                'exhibition': '展示癖'
            },
            category_descriptions: {
                'sm': '疼痛接受度',
                'sp': '打屁股偏好',
                'bondage': '束缚控制度',
                'roleplay': '权力交换',
                'sensory': '感官体验度',
                'psychological': '精神支配与服从',
                'fetish': '特定物品偏好',
                'exhibition': '展示兴奋度'
            },
            subItems: {
                'binta': '扇耳光', 'belly_punch': '腹击', 'kicking': '踢踹', 'trampling': '踩踏', 'sitting': '土下座', 'human_chair': '人体座椅', 'body_writing': '人体涂鸦', 'biting': '咬', 'single_whip': '单鞭', 'paddle': '板子', 'boots': '舔靴', 'irama': '深喉', 'vomit': '呕吐', 'drinking': '饮精', 'restraint': '拘束', 'collar': '项圈', 'bondage': '紧缚', 'blindfold': '眼罩', 'gag': '口球', 'nose_hook': '鼻钩', 'enema': '灌肠', 'breath_control': '呼吸控制', 'neck_squeeze': '勒颈', 'fainting': '窒息', 'water_torture': '水刑', 'buddhist_chant': '念经', 'urine_drinking': '饮尿', 'golden_shower': '黄金雨', 'electric_collar': '电击项圈', 'nipple_electric': '乳头电击', 'stun_gun': '电击枪', 'tacker': '订书机', 'needle_play': '针刺', 'human_ashtray': '人体烟灰缸', 'hypnosis': '催眠', 'enema_advanced': '深度灌肠', 'scat': '排泄控制', 'outdoor_training': '野外调教', 'abandonment': '放置', 'drug_play': '药物玩法', 'wheel_torture': '轮盘赌', 'fisting': '拳交',
                'rope': '绳索', 'handcuffs': '手铐', 'chains': '锁链', 'tape': '胶带', 'straitjacket': '拘束衣', 'spreader_bar': '开脚杆', 'suspension': '悬吊', 'leash': '牵引绳', 'ankle_cuffs': '脚镣', 'arm_binder': '束臂袋', 'hogtie': '驷马捆绑', 'mummification': '木乃伊', 'cage': '笼子', 'stocks': '枷锁', 'vacuum_bed': '真空床', 'sensory_deprivation': '感觉剥夺', 'predicament_bondage': '姿势刑',
                'hand_spanking': '手打', 'paddle': '板子', 'cane': '藤条', 'whip': '鞭子', 'crop': '马鞭', 'flogger': '散鞭', 'ruler': '戒尺', 'leather_belt': '皮带', 'slipper': '拖鞋', 'hairbrush': '发梳', 'wooden_spoon': '木勺', 'shoe': '鞋底', 'flyswatter': '苍蝇拍', 'hanger': '衣架', 'corner_time': '罚站', 'position_otk': '膝上式', 'position_bent_over': '趴伏式', 'public_sp': '公开SP', 'judicial': '司法', 'roleplay_sp': '角色扮演',
                'master_slave': '主人/奴隶', 'teacher_student': '老师/学生', 'doctor_patient': '医生/病人', 'police_criminal': '警察/罪犯', 'parent_child': '父女/母子', 'boss_employee': '上司/下属', 'dom_sub': 'Dom/Sub', 'daddy_little': 'Daddy/Little', 'owner_pet': '饲主/宠物', 'trainer_trainee': '调教/被调教', 'captor_captive': '绑匪/人质', 'royalty_servant': '皇室/仆人', 'priest_sinner': '神父/罪人', 'vampire_victim': '吸血鬼/受害者', 'alien_human': '外星人/人类', 'demon_angel': '恶魔/天使', 'pirate_captive': '海盗/俘虏', 'knight_princess': '骑士/公主',
                'ice': '冰块', 'wax': '滴蜡', 'feather': '羽毛', 'electric': '电击', 'heat': '热刺激', 'vibration': '震动', 'pinwheel': '滚轮针', 'brush': '刷子', 'silk': '丝绸', 'fur': '皮毛', 'metal': '金属', 'glass': '玻璃', 'oil': '精油', 'menthol': '薄荷', 'capsaicin': '辣椒', 'sound': '声音', 'scent': '气味', 'texture': '触感',
                'humiliation': '羞辱', 'mind_control': '洗脑', 'degradation': '贬低', 'training': '训练', 'obedience': '服从', 'punishment': '惩罚', 'reward': '奖励', 'rules': '规则', 'protocol': '礼仪', 'ritual': '仪式', 'worship': '崇拜', 'denial': '剥夺', 'edging': '边缘控制', 'orgasm_control': '高潮控制', 'chastity': '贞操', 'blackmail': '勒索', 'verbal_abuse': '言语辱骂',
                'feet': '足控', 'underwear': '内衣', 'stockings': '丝袜', 'leather': '皮革', 'latex': '乳胶', 'shoes': '鞋子', 'boots': '靴子', 'gloves': '手套', 'corset': '束腰', 'mask': '面具', 'helmet': '头盔', 'rubber': '橡胶', 'pvc': 'PVC', 'satin': '缎面', 'lace': '蕾丝', 'denim': '牛仔', 'uniform': '制服',
                'public': '公共场所', 'voyeur': '偷窥', 'exposure': '露出', 'webcam': '网聊', 'photography': '摄影', 'streaming': '直播', 'outdoor': '户外', 'window': '窗边', 'balcony': '阳台', 'car': '车震', 'beach': '海滩', 'forest': '树林', 'club': '俱乐部', 'party': '派对', 'mirror': '镜子', 'video_call': '视频通话', 'social_media': '社交媒体', 'anonymous': '匿名'
            },
            interpretations: {
                sm: {
                    low: '你对疼痛刺激较为敏感，偏好温和的体验',
                    medium: '你对适度的疼痛刺激有一定接受度',
                    high: '你对疼痛刺激有很高的接受度和享受'
                },
                sp: {
                    low: '你对SP活动兴趣不大，偏好其他形式的互动',
                    medium: '你对SP活动有适度的兴趣和接受度',
                    high: '你非常喜欢SP活动，这是你的重要偏好之一'
                },
                bondage: {
                    low: '你偏好自由的状态，不太喜欢被束缚',
                    medium: '你对轻度束缚有一定兴趣',
                    high: '你非常享受被束缚的感觉和失去控制的体验'
                },
                roleplay: {
                    low: '你偏好平等的关系，不太喜欢权力差异',
                    medium: '你对角色扮演和权力交换有适度兴趣',
                    high: '你非常享受角色扮演和明确的权力关系'
                },
                sensory: {
                    low: '你偏好简单直接的体验，不太喜欢复杂刺激',
                    medium: '你对各种感官刺激有适度的兴趣',
                    high: '你非常享受丰富多样的感官刺激体验'
                },
                psychological: {
                    low: '你对心理层面的控制较为敏感，倾向平等互动',
                    medium: '你对规则、羞辱等心理元素有一定兴趣',
                    high: '你高度偏好精神支配/服从的关系与仪式'
                },
                fetish: {
                    low: '你较少受到具体物品的性吸引影响',
                    medium: '某些材质或物品对你有适度吸引力',
                    high: '特定物品是你兴奋的重要来源与必要条件'
                },
                exhibition: {
                    low: '你偏好私密互动，不喜欢被观看或展示',
                    medium: '你在安全前提下对轻度展示持开放态度',
                    high: '公开/半公开展示会显著增强你的兴奋体验'
                }
            },
            common: {
                'slider_hint': '拖动滑块选择偏好强度（1-10），右边更强烈',
                'explanation': '偏好分析:',
                'no_subitems': '该类别暂无子项',
                'explore_your_inner_world': '探索你的内心世界',
                'bdsm_test': 'BDSM 测试',
                'intro_description': '通过科学的测试方法，了解你的BDSM喜好倾向',
                'bdsm_test_platform': 'BDSM 喜好测试平台',
                'start_test': '开始测试',
                'customize': '自定义',
                'bottle_management': '瓶子管理',
                'results': '结果',
                'home': '首页',
                'custom': '自定义',
                'bottle_management_description': '在这里您可以创建自己的瓶子类别和子项，个性化您的测试体验',
                'test_results': 'BDSM 测试结果',
                'export_results': '导出结果',
                'share_results': '分享结果',
                'reset_test': '重新测试',
                'close': '完成退出',
                'save': '保存',
                'cancel': '取消',
                'add': '添加',
                'edit': '编辑',
                'delete': '删除',
                'confirm_delete': '确定要删除吗？',
                'success': '成功',
                'error': '错误',
                'warning': '警告',
                'info': '信息',
                'loading': '加载中...',
                'submit': '提交',
                'reset': '重置',
                'back': '返回',
                'next': '下一步',
                'previous': '上一步',
                'finish': '完成',
                'start_specific_test': '开始专项测试',
                'start_standard_test': '开始标准测试',
                'start_bottle_test': '开始瓶子测试',
                'create_custom_test': '创建自定义测试',
                'custom_test_desc': '设计专属问卷，让朋友或伴侣回答，了解彼此的BDSM偏好',
                'test_info': '问卷信息',
                'test_title': '问卷标题',
                'test_description': '问卷说明',
                'questions_list': '问题列表',
                'questions': '题',
                'creator_info': '创建者信息',
                'your_name': '您的昵称',
                'your_contact': '联系方式',
                'live_preview': '实时预览',
                'add_questions_preview': '添加问题后即可预览',
                'share_settings': '分享设置',
                'enable_watermark': '显示水印保护',
                'max_responses_limit': '最大回答数',
                'unlimited': '不限',
                'expires_after': '有效期',
                '7_days': '7天',
                '30_days': '30天',
                '90_days': '90天',
                '1_year': '1年',
                'generate_share_link': '生成分享链接',
                'my_tests': '我的测试',
                'edit_question': '编辑问题',
                'question_content': '问题内容',
                'question_type': '问题类型',
                'min_label': '最小值标签',
                'max_label': '最大值标签',
                'question_required': '请输入问题内容',
                'test_title_required': '请输入问卷标题',
                'at_least_one_question': '至少需要保留一个问题',
                'confirm_delete_question': '确定删除此问题吗？',
                'add_question_first': '请先添加问题',
                'full_preview': '全屏预览',
                'save_and_share': '生成分享链接',
                'form_reset_success': '表单已重置',
                'creating_share_link': '正在创建分享链接...',
                'confirm_reset_form': '确定要重置表单吗？所有已输入的内容将丢失。',
                'manage_bottles': '管理瓶子',
                'bottle_categories': '瓶子类别',
                'subitem_management': '子项管理',
                'bottle_category_management': '瓶子类别管理',
                'new_category': '新增类别',
                'choose_category': '请选择类别',
                'new_subitem': '新增子项',
                'share_results_image': '分享结果图片',
                'retake_test': '重新测试',
                'contact_us': '联系我们',
                'all_rights_reserved': '所有权利保留',
                'adult_content_warning': '🔞 18+ 成人内容警示：本网站内容仅供18岁及以上成年人使用，请理性对待测试结果。',
                'enter_question_content': '输入问题内容',
                'bottle_name': '瓶子名称',
                'attribute_description': '属性描述',
                'question_list': '问题列表',
                'save_test': '保存测试',
                'preview_test': '预览测试',
                'input_bottle_name': '例如：Dom/Sub倾向',
                'input_bottle_desc': '例如：支配与服从倾向',
                'delete_category': '删除类别',
                'delete_subitem': '删除子项',
                'category_name': '类别名称',
                'category_description': '类别描述',
                'category_color': '类别颜色',
                'category_key': '类别标识',
                'subitem_name': '子项名称',
                'subitem_key': '子项标识',
                'subitem_description': '子项描述',
                'please_input_subitem_name': '请输入子项名称',
                'please_input_subitem_key': '请输入子项标识（英文字母、数字、下划线）',
                'please_input_subitem_desc': '请输入子项描述',
                'please_input_category_name': '例如：新的性癖类别',
                'please_input_category_desc': '例如：描述这个类别的特点',
                'please_input_category_key': '例如：new_category（英文，用于系统识别）',
                'system_identify_note': '请使用英文字母和下划线，不能与现有类别重复',
                'current_score': '倾向指数',
                'suggestion_complete_test': '💡 建议先完成测试以获得准确的分析结果',
                'subitem_coloring': '详细维度评分',
                'subitem_coloring_instruction': '点击或拖动迷你瓶子调节液体高度，表示接受程度（0-100%）',
                'save_coloring': '保存涂色',
                'reset_coloring': '重置涂色',
                'test_results_analysis': '测试结果分析',
                'personality_report': '你的BDSM人格报告',
                'report_by': 'By',
                'report_author': 'Liam',
                'report_note': '注：本测试不会收集您的任何个人信息',
                'standard_question_count_label': '标准测试题量',
                'standard_question_count_hint': '每次随机抽取40题起步，题目越多结果越精准',
                'questions_unit': '题',
                'standard_question_min_tip': '标准测试至少40题，已为你调整',
                'standard_question_max_tip': '题量已超过题库上限，已为你调整',
                'main_traits': '主人格分布',
                'main_traits_hint': '点击具体名词可查看人格说明',
                'detailed_traits': '详细性格组成',
                'detailed_traits_hint': '点击具体名词可查看性格说明',
                'possible_plays': '可能喜欢的玩法',
                'possible_plays_hint': '点击具体名词可查看玩法说明',
                'trait_switch': 'Switch（双属性）',
                'trait_s': 'S属性',
                'trait_m': 'M属性',
                'trait_dom': 'Dom属性',
                'trait_sub': 'Sub属性',
                'show_all': '查看全部',
                'collapse': '收起',
                'share_single_bottle': '单独分享',
                'share_single_bottle_setting': '启用单瓶子分享',
                'share_single_bottle_title': '单瓶子结果分享',
                'share_single_bottle_hint': '仅展示该瓶子类别的结果',
                'share_single_bottle_disabled': '单瓶子分享已关闭',
                'willing_to_contact': '愿意留下联系方式进行交流吗？',
                'contact_prompt': '与测试创建者或其他参与者交流您的想法',
                'contact_method_placeholder': '选择联系方式',
                'select_contact_method': '请选择联系方式',
                'contact_info_placeholder': '请输入您的联系方式',
                'nickname_placeholder': '您希望被如何称呼',
                'contact_note_placeholder': '可以简单介绍一下自己或想要交流的内容',
                'submit_contact': '提交联系方式',
                'skip': '跳过',
                'created_by': '测试由',
                'original_content': '原创内容',
                'anonymous_user': '匿名用户',
                'copy_link': '复制链接',
                'link_copied': '链接已复制到剪贴板',
                'copy_failed': '复制失败，请手动复制',
                'scan_qr_contact': '扫描二维码联系我（图片内可替换为真实二维码）',
                'wechat': '微信',
                'qq': 'QQ',
                'telegram': 'Telegram',
                'email': '邮箱',
                'qr_code': '二维码',
                'contact_method': '联系方式：',
                'contact_info': '联系信息：',
                'nickname': '昵称（选填）：',
                'note': '备注（选填）：',
                'contact_note': '备注（可选）：',
                'bottle_test_title': '瓶子测试',
                'what_is_bottle_test': '什么是瓶子测试？',
                'bottle_test_intro_1': '瓶子测试是一种直观的自我评估方式，通过为每个BDSM类别的具体子项进行"涂色"（设置接受程度百分比），来详细了解你的偏好。',
                'how_to_take_test': '如何进行测试？',
                'bottle_test_step_1': '点击任意瓶子开始该类别的子项测试',
                'bottle_test_step_2': '拖动或点击迷你瓶子调节液体高度（0-100%）',
                'bottle_test_step_3': '百分比代表你对该子项的接受程度或兴趣度',
                'bottle_test_step_4': '完成后记得保存你的涂色结果',
                'diff_from_standard': '与标准测试的区别',
                'bottle_test_intro_2': '标准测试通过问卷形式评估整体倾向，而瓶子测试让你直接对具体的活动和偏好进行精确评分，更加个性化和详细。',
                'top_preferences': '前三偏好',
                'invalid_share_link': '分享链接格式错误',
                'loading_bottle_details': '正在加载瓶子详情...',
                'click_bottle_to_start': '请点击任意瓶子开始涂色测试！',
                'no_data': '暂无数据',
                // New additions
                'low_match': '低匹配度',
                'medium_match': '中等匹配度',
                'high_match': '高匹配度',
                'preview_in_development': '预览功能开发中...',
                'no_custom_categories': '暂无自定义类别',
                'click_to_add_category': '点击"新增类别"按钮创建您的第一个自定义瓶子类别',
                'subitem_count': '子项数量',
                'type_label': '类型',
                'type_default': '默认',
                'type_custom': '自定义',
                'default_subitem': '默认子项',
                'no_subitems_in_category': '暂无子项',
                'click_to_add_subitem': '点击"新增子项"按钮为此类别添加子项',
                'please_select_category': '请先选择一个类别',
                'please_fill_all_fields': '请填写所有必填字段',
                'invalid_key_format': '标识只能包含英文字母、数字和下划线，且不能以数字开头',
                'key_exists': '此标识已存在，请使用其他标识',
                'category_created': '类别创建成功！',
                'cannot_add_to_default': '无法为默认类别添加子项，请选择自定义类别',
                'subitem_created': '子项创建成功！',
                'default_category_readonly': '这是系统默认类别，无法编辑。',
                'category_not_found': '类别不存在',
                'category_updated': '类别更新成功！',
                'confirm_delete_category_long': '确定要删除此类别吗？删除后将无法恢复，且该类别下的所有子项也会被删除。',
                'category_deleted': '类别删除成功！',
                'subitem_not_found': '子项不存在',
                'subitem_updated': '子项更新成功！',
                'confirm_delete_subitem': '确定要删除此子项吗？删除后将无法恢复。',
                'subitem_deleted': '子项删除成功！',
                'default_subitem_readonly': '这是系统默认子项，无法编辑。',
                'view': '查看',
                'save_coloring_success': '涂色数据已保存',
                'save_coloring_error': '保存失败，请稍后重试',
                'reset_coloring_success': '子项涂色已重置',
                'reset_coloring_error': '重置失败，请重试',
                'contact_success': '联系方式提交成功！',
                'contact_error': '提交失败，请稍后重试',
                'contact_warning': '请填写联系方式',
                'skip_contact_success': '已跳过联系方式提交',
                'sharing_generating_translations': '正在生成多语言翻译...',
                'sharing_at_least_one_question': '请至少添加一个问题',
                'sharing_saved_success': '自定义测试保存成功！',
                'sharing_saved_error': '保存失败，请稍后重试',
                'confirm_delete_test': '确定要删除这个测试吗？',
                'test_deleted': '测试已删除',
                'shared_results_loaded': '已加载分享的测试结果',
                'export_image_error': '导出结果图片失败，请稍后重试',
                'add_question': '添加问题',
                // 分享功能
                'share_test': '分享测试',
                'share_to_friends': '分享给朋友',
                'share_link_generated': '分享链接已生成',
                'share_link_copy': '复制链接',
                'share_link_copied': '已复制!',
                'scan_qr_code': '扫描二维码参与测试',
                'share_expires': '链接有效期',
                'creator_name': '你的名称（选填）',
                'creator_contact': '联系方式（选填）',
                'enable_watermark': '启用水印保护',
                'max_responses': '最大回答数',
                'expires_in_days': '有效期（天）',
                'generate_share_link': '生成分享链接',
                'share_success': '回答提交成功！感谢您的参与。',
                'share_closed': '此分享已关闭',
                'contact_creator': '联系创建者',
                'thank_you_participation': '感谢您的参与！',
                'submit_answers': '提交回答',
                'please_answer_all_questions': '请回答所有问题',
                'submitting': '提交中...',
                'share_expired': '分享已过期',
                'share_expired_desc': '此分享链接已过期，无法继续参与',
                'response_limit': '回答数量已满',
                'response_limit_desc': '此分享已达到最大回答数量限制',
                'load_failed': '加载失败',
                'please_refresh': '请刷新页面重试',
                'create': '创建',
                'already_submitted': '您已提交过回答',
                'fill_contact_info': '如果您尚未填写联系方式，可以在下方继续填写。',
                'copied': '已复制!',
                'question_count_suffix': '题',
                'input_question_placeholder': '输入您的问题...',
                'confirm_delete_question': '确定删除此问题吗？',
                'confirm_reset_form': '确定要重置表单吗？所有已输入的内容将丢失。',
                'meta_author': 'Liam',
                'test_not_found': '测试不存在',
                'create_share_failed': '创建分享失败，请稍后重试',
                'at_least_one_valid_question': '请至少添加一个有效问题',
                'save_test_failed': '保存测试失败',
                'create_share_link_failed': '创建分享链接失败',
                'copy_suffix': ' (副本)',
                'question_num_prefix': '问题 ',
                'custom_qa': '自定义问答',
                'share_link_auto_copied': '分享链接 (已自动复制)',
                'share_link_hint': '分享此链接让朋友回答您的测试',
                'link_copied_redirecting': '链接已复制，正在跳转...',
                'link_copied_short': '链接已复制',
                'share_link_title': '分享链接',
                'name_too_short': '名称至少需要2个字符',
                'share_link_not_exist': '该分享链接不存在或已过期',
                'share_closed_desc': '创建者已关闭此分享',
                'please_fill_contact': '请选择联系方式并填写联系信息',
                'error_occurred': '发生错误，请刷新页面重试',
                'review_link_invalid': '临时链接无效',
                'review_status_approved': '审核通过',
                'review_status_rejected': '审核驳回',
                'review_status_pending': '内容审核中',
                'review_notice_keep_link': '请先保存当前临时链接，后续查看审核进度和驳回修改都在此页面完成。',
                'review_notice_approved': '当前内容已可生成正式分享链接。',
                'review_notice_official_link_label': '正式分享链接',
                'review_notice_rejected': '已驳回，可在下方修改后重新提交审核，当前页面不可作答。',
                'review_notice_pending': '审核通过后将展示正式可作答分享链接。',
                'review_resubmit_button': '重新提交审核',
                'review_fill_all_required': '请完整填写标题、描述与所有问题',
                'review_resubmit_failed': '重新提交失败',
                'review_resubmit_success': '已提交重新审核，请保留此临时链接继续跟踪状态',
                'review_create_official_link_failed': '生成正式分享链接失败',
                'review_official_link_generated_and_copied': '正式分享链接已生成并复制',
                'review_official_link_generated': '正式分享链接已生成',
                'review_page_readonly_title': '临时审核页面（不可作答）',
                'review_create_official_share_button': '生成正式分享链接',
                'review_open_official_share_button': '打开正式分享页',
                'review_mode_readonly_alert': '临时审核页面不支持作答'
            }
        },

        // 繁体中文
        'zh-TW': {
            page_title: "BDSM 喜好測試 - Liam",
            meta_description: "由 Liam 製作的 BDSM 喜好測試平台，通過科學的問卷評估你的SM、SP、Bondage等各項偏好指數",
            test_title_placeholder: "例如：我們的BDSM偏好測試",
            test_desc_placeholder: "簡單介紹一下這個測試的目的...",
            category_name_placeholder: "請輸入類別名稱",
            category_desc_placeholder: "請輸入類別描述",
            test_data_not_loaded: "測試數據未加載，無法提交",
            qr_load_failed: "二維碼加載失敗",
            invalid_share_link_text: "分享鏈接無效",
            input_answer_placeholder: "請輸入您的回答...",
            completely_disagree: "完全不同意",
            completely_agree: "完全同意",
            yes: "是",
            no: "否",
            already_submitted_msg: "您已提交過回答",
            fill_contact_info_msg: "如果您尚未填寫聯繫方式，可以在下方繼續填寫。",
            submitting: "提交中...",
            submit_failed: "提交失敗，請重試",
            submit_answers: "提交回答",
            error: "錯誤",
            load_failed: "加載失敗",
            loading_data: "正在加載數據...",
            test_results: "BDSM 測試結果",
            scan_qr_contact: "掃描二維碼聯繫我（圖片內可替換為真實二維碼）",
            wechat: "微信",
            qq: "QQ",
            telegram: "Telegram",
            export_image_error: "導出圖片失敗",
            top_preferences: "你的前三偏好",
            loading: '加載中...',
            no_data: '暫無數據',
            no_saved_tests: '暫無保存的自定義測試',
            difficulty_beginner: '入門',
            difficulty_intermediate: '中級',
            difficulty_advanced: '高級',
            questions_count: '個問題',
            start_test: '開始測試',
            edit: '編輯',
            share_test: '分享測試',
            delete: '刪除',
            type_slider: '滑塊 (1-10)',
            type_yesno: '是/否',
            type_scale: '量表 (1-5)',
            fully_disagree: '完全不同意',
            fully_agree: '完全同意',
            delete_question: '刪除問題',
            test_loaded_for_edit: '測試已加載，請修改後保存',
            confirm_delete_test: '確定要刪除這個測試嗎？',
            test_deleted: '測試已刪除',
            please_fill_all_fields: '請填寫所有必填字段',
            preview_in_development: '預覽功能開發中',
            test_title_placeholder: '例如：我們的BDSM偏好測試',
            test_desc_placeholder: '簡單介紹一下這個測試的目的...',
            shared_results_loaded: '已加載分享的測試結果',
            save_coloring_success: '保存塗色數據成功',
            save_coloring_error: '保存塗色數據失敗',
            reset_coloring_success: '重置塗色數據成功',
            reset_coloring_error: '重置塗色數據失敗',
            unlimited: '不限',
            '7_days': '7天',
            '30_days': '30天',
            '90_days': '90天',
            '1_year': '1年',
            please_input_category_name: '請輸入類別名稱',
            please_input_category_desc: '請輸入類別描述',
            questions_unit: '題',
            standard_question_count_label: '標準測試題量',
            standard_question_count_hint: '每次隨機抽取40題起步，題目越多結果越精準',
            start_standard_test: '開始標準測試',
            start_bottle_test: '開始瓶子測試',
            custom_test_desc: '設計專屬問卷，讓朋友或伴侶回答，了解彼此的BDSM偏好',
            test_info: '問卷信息',
            test_title: '問卷標題',
            test_description: '問卷說明',
            questions_list: '問題列表',
            no_questions_yet: '還沒有問題',
            click_add_question: '點擊下方按鈕添加問題',
            add_question: '添加問題',
            live_preview: '實時預覽',
            add_questions_preview: '添加問題後即可預覽',
            share_settings: '分享設置',
            max_responses_limit: '最大回答數',
            expires_after: '有效期',
            reset_form: '重置表單',
            reset: '重置',
            save_and_share: '保存並分享',
            generate_share_link: '生成分享鏈接',
            my_tests: '我的測試',
            edit_category: '編輯類別',
            category_name: '類別名稱',
            category_description: '類別描述',
            category_color: '類別顏色',
            delete_category: '刪除類別',
            bdsm_test: 'BDSM 測試',
            home: '首頁',
            customize: '自定義',
            results: '結果',
            language_selection: '選擇語言',
            explore_your_inner_world: '探索你的內心世界',
            intro_description: '通過科學的測試方法，了解你的BDSM喜好傾向',
            previous: '上一題',
            next: '下一題',
            create_custom_test: '創建自定義測試',
            low_interest_template: '你對${name}的興趣較低',
            medium_interest_template: '你對${name}有適度的興趣',
            high_interest_template: '你對${name}有很高的興趣',
            share_test_title: '分享 "${name}"',
            contact_visible_hint: '回答者可以看到此聯繫方式',
            max_responses_label_hint: '最大回答數（0表示不限）',
            scan_or_copy_hint: '掃描二維碼或複製下方鏈接',
            share_code_label: '分享碼',
            open_in_new_window: '在新窗口打開',
            text_answer_type: '文本問答',
            duplicate: '複製',
            content_not_set: '未設置問題內容',
            edit_question_title: '編輯問題',
            question_content_label: '問題內容',
            answer_type_label: '回答類型',
            question_content_required: '請輸入問題內容',
            questions: {
                1: { text: "你對輕度疼痛刺激的接受程度如何？", label_min: "完全不能接受", label_max: "非常喜歡" },
                2: { text: "你對被束縛控制的興趣程度？", label_min: "毫無興趣", label_max: "極度渴望" },
                3: { text: "你對打屁股類活動的喜好程度？", label_min: "完全排斥", label_max: "非常喜歡" },
                4: { text: "你對角色扮演和權力交換的興趣？", label_min: "不感興趣", label_max: "極度興奮" },
                5: { text: "你對感官刺激（冰塊、羽毛等）的喜好？", label_min: "不喜歡", label_max: "非常享受" },
                6: { text: "你對中等強度疼痛的承受能力？", label_min: "無法承受", label_max: "完全可以" },
                7: { text: "你對使用道具進行束縛的興趣？", label_min: "害怕恐懼", label_max: "充滿期待" },
                8: { text: "你對在SP活動中使用不同工具的接受度？", label_min: "只能接受手", label_max: "各種工具都可以" },
                9: { text: "你對主導他人的興趣程度？", label_min: "完全不想", label_max: "非常渴望" },
                10: { text: "你對溫度刺激（蠟燭、冰塊）的喜好？", label_min: "不能接受", label_max: "非常喜歡" },
                11: { text: "你對強烈疼痛刺激的態度？", label_min: "絕對不行", label_max: "可以嘗試" },
                12: { text: "你對長時間束縛的接受程度？", label_min: "幾分鐘都不行", label_max: "幾小時都可以" },
                13: { text: "你對公開場合進行SP活動的想法？", label_min: "絕對不可以", label_max: "很有吸引力" },
                14: { text: "你對被他人完全支配的感受？", label_min: "非常抗拒", label_max: "完全服從" },
                15: { text: "你對多種感官刺激同時進行的興趣？", label_min: "太過刺激", label_max: "非常期待" },
                16: { text: "你對語言羞辱或心理壓制的接受度？", label_min: "完全不能接受", label_max: "可以適度嘗試" },
                17: { text: "你對被制定嚴格規則並服從的感受？", label_min: "非常抗拒", label_max: "有點興奮" },
                18: { text: "你對長期的精神支配關係的興趣？", label_min: "不感興趣", label_max: "非常嚮往" },
                19: { text: "你對公開承認身份（如Sub/Dom）的想法？", label_min: "不願意", label_max: "願意並自豪" },
                20: { text: "你對評價與獎懲體系的敏感程度？", label_min: "不在意", label_max: "非常在意且有效" },
                21: { text: "你對特定材質（皮革、絲襪等）的偏好？", label_min: "無感覺", label_max: "非常迷戀" },
                22: { text: "你對氣味、觸感等物理特性有執著嗎？", label_min: "沒有", label_max: "很明顯" },
                23: { text: "你對特定服飾/道具的性吸引力？", label_min: "幾乎沒有", label_max: "非常強烈" },
                24: { text: "你會主動收集或準備偏好物品嗎？", label_min: "不會", label_max: "經常會" },
                25: { text: "偏好物品是否是必須條件？", label_min: "完全不是", label_max: "往往是" },
                26: { text: "你對被觀看或公開展示的興奮度？", label_min: "不興奮", label_max: "非常興奮" },
                27: { text: "你願意在半公開環境參與輕度展示嗎？", label_min: "不願意", label_max: "願意嘗試" },
                28: { text: "你對拍照或錄製並分享的接受度？", label_min: "不接受", label_max: "可在安全範圍內" },
                29: { text: "你對被評價或點讚的刺激程度？", label_min: "無感覺", label_max: "很刺激" },
                30: { text: "你在保證安全匿名的前提下展示意願？", label_min: "仍不願意", label_max: "願意嘗試" },
                31: { text: "我特別喜歡在臥室裡被支配。", label_min: "完全不同意", label_max: "完全同意" },
                32: { text: "我特別喜歡在臥室裡支配我的伴侶。", label_min: "完全不同意", label_max: "完全同意" },
                33: { text: "在親密生活中，我喜歡感受疼痛，並且喜歡疼痛帶來的反饋，如瘀青、眼淚等。", label_min: "完全不同意", label_max: "完全同意" },
                34: { text: "在親密生活中，我喜歡給我的伴侶帶來疼痛，並且喜歡看疼痛給TA帶來反饋，如瘀青、眼淚等。", label_min: "完全不同意", label_max: "完全同意" },
                35: { text: "我沒有任何戀物癖（皮革、乳膠、絲襪等）。", label_min: "完全不同意", label_max: "完全同意" },
                36: { text: "如果我不能滿足自己伴侶的所有欲望，我會鼓勵TA去找別人來滿足TA。", label_min: "完全不同意", label_max: "完全同意" },
                37: { text: "我可以在某一時間段內臣服於我的伴侶，然後在另一個時候支配TA（無論是對同一個人或者另一個人）。", label_min: "完全不同意", label_max: "完全同意" },
                38: { text: "我願意嘗試任何新鮮事物，即使我覺得自己可能不喜歡。", label_min: "完全不同意", label_max: "完全同意" },
                39: { text: "在親密生活中，被適度折磨的想法是很吸引人的。", label_min: "完全不同意", label_max: "完全同意" },
                40: { text: "折磨某人的想法是很吸引人的。", label_min: "完全不同意", label_max: "完全同意" },
                41: { text: "我會自然而然地在一段關係中承擔培育、引導的責任，成為像父母一樣的角色。", label_min: "完全不同意", label_max: "完全同意" },
                42: { text: "我希望我的伴侶在一段關係中承擔培育、引導的責任，成為像父母一樣的角色。", label_min: "完全不同意", label_max: "完全同意" },
                43: { text: "我喜歡在親密生活中被語言羞辱或者被叫羞辱性的稱呼。", label_min: "完全不同意", label_max: "完全同意" },
                44: { text: "我喜歡在親密生活中用語言羞辱我的伴侶。", label_min: "完全不同意", label_max: "完全同意" },
                45: { text: "我喜歡扮演和我真實年齡有（較大）區別的角色。", label_min: "完全不同意", label_max: "完全同意" },
                46: { text: "在伴侶方面，我傾向於選擇和我有很大年齡差距的人。", label_min: "完全不同意", label_max: "完全同意" },
                47: { text: "我喜歡我的性伴侶在臥室裡完完全全由我掌管，並且對TA發號施令。", label_min: "完全不同意", label_max: "完全同意" },
                48: { text: "我喜歡在臥室裡被我的性伴侶完完全全掌控，並且對我發號施令。", label_min: "完全不同意", label_max: "完全同意" },
                49: { text: "在親密生活中，我經常表現出動物的行為（咆哮、嚎叫等）。", label_min: "完全不同意", label_max: "完全同意" },
                50: { text: "在理想的關係中，我應當沒有什麼下限，我的一切應當屬於我的伴侶，由TA來決定什麼是對我好的。", label_min: "完全不同意", label_max: "完全同意" },
                51: { text: "在理想的關係中，伴侶應當沒有什麼下限，ta的一切應當屬於我，由我來決定什麼是對ta好的。", label_min: "完全不同意", label_max: "完全同意" },
                52: { text: "我希望發生親密行為的時候，我的伴侶是完全被捆綁住的。", label_min: "完全不同意", label_max: "完全同意" },
                53: { text: "我想在親密生活時完全被束縛住。", label_min: "完全不同意", label_max: "完全同意" },
                54: { text: "在親密行為期間完全不被尊重對我來說有吸引力。", label_min: "完全不同意", label_max: "完全同意" },
                55: { text: "在二人世界裡完全不尊重我的伴侶對我來說很有吸引力。", label_min: "完全不同意", label_max: "完全同意" },
                56: { text: "我喜歡被伴侶當成寵物，被關在籠子裡，用寵物專用的碗吃飯，被撫摸等。", label_min: "完全不同意", label_max: "完全同意" },
                57: { text: "我喜歡把伴侶當成寵物，把TA關在籠子裡，給TA用寵物專用的碗吃飯，撫摸TA等。", label_min: "完全不同意", label_max: "完全同意" },
                58: { text: "我喜歡表現得像一個寵物（狗、貓、小馬駒等）。", label_min: "完全不同意", label_max: "完全同意" },
                59: { text: "我喜歡讓別人看到我的裸體，甚至（尤其）是在他們沒有打算去這麼做的時候。", label_min: "完全不同意", label_max: "完全同意" },
                60: { text: "我喜歡看別人的裸體或性行為，甚至（尤其）是在他們不知情的情況下。", label_min: "完全不同意", label_max: "完全同意" },
                61: { text: "用頑皮或者反抗的方式來和支配者對話是臣服者的樂趣之一。", label_min: "完全不同意", label_max: "完全同意" },
                62: { text: "我想每週7天，每天24小時不間斷地服務我的伴侶，並把它當作我一生的目標。", label_min: "完全不同意", label_max: "完全同意" },
                63: { text: "我想要我的伴侶每週7天，每天24小時不間斷地向我臣服，並願意承擔相應的責任。", label_min: "完全不同意", label_max: "完全同意" },
                64: { text: "我喜歡穿著或表現得像小孩子一樣，或做適合小孩子的事情，如給繪畫書上色或去遊樂場。", label_min: "完全不同意", label_max: "完全同意" },
                65: { text: "在二人世界裡（用衣服、繩子、鏈條等）限制我伴侶的身體對我來說有吸引力。", label_min: "完全不同意", label_max: "完全同意" },
                66: { text: "在二人世界裡被我的伴侶（用衣服、繩子、鏈條等）限制身體對我來說很有吸引力。", label_min: "完全不同意", label_max: "完全同意" },
                67: { text: "當我嘗試了自己並不喜歡的事情之後，我覺得這沒什麼大不了的，這是探尋自己喜好的必經之路。", label_min: "完全不同意", label_max: "完全同意" },
                68: { text: "我有很多性幻想，並且比其他和我一樣有一些性怪癖的人更樂於嘗試。", label_min: "完全不同意", label_max: "完全同意" },
                69: { text: "如果我是單身，我出於性關係和/或情感目的，想加入一對情侶或多人關係。", label_min: "完全不同意", label_max: "完全同意" },
                70: { text: "我享受成為我的伴侶的家庭傭人，操持所有家務，如烹飪、清潔等，並以此為驕傲。", label_min: "完全不同意", label_max: "完全同意" },
                71: { text: "比起主動地臣服，我更喜歡被迫臣服。", label_min: "完全不同意", label_max: "完全同意" },
                72: { text: "比起TA主動地臣服，我更喜歡強迫我的伴侶臣服。", label_min: "完全不同意", label_max: "完全同意" },
                73: { text: "和一群屬於我、服務於我的奴隸生活在一起是我人生的終極目標。", label_min: "完全不同意", label_max: "完全同意" },
                74: { text: "我想在一個正式的環境中（為主人）服務，並且有嚴格的奴隸訓練、規定好的身體姿勢和儀式等。", label_min: "完全不同意", label_max: "完全同意" }
            },
            categories: {
                'sm': 'SM 性癖',
                'sp': 'SP 喜好',
                'bondage': '束縛',
                'roleplay': '角色扮演',
                'sensory': '感官刺激',
                'psychological': '心理控制',
                'fetish': '戀物癖',
                'exhibition': '展示癖'
            },
            category_descriptions: {
                'sm': '疼痛接受度',
                'sp': '打屁股偏好',
                'bondage': '束縛控制度',
                'roleplay': '權力交換',
                'sensory': '感官體驗度',
                'psychological': '精神支配與服從',
                'fetish': '特定物品偏好',
                'exhibition': '展示興奮度'
            },
            subItems: {
                'binta': '扇耳光', 'belly_punch': '腹擊', 'kicking': '踢踹', 'trampling': '踩踏', 'sitting': '土下座', 'human_chair': '人體座椅', 'body_writing': '人體塗鴉', 'biting': '咬', 'single_whip': '單鞭', 'paddle': '板子', 'boots': '舔靴', 'irama': '深喉', 'vomit': '嘔吐', 'drinking': '飲精', 'restraint': '拘束', 'collar': '項圈', 'bondage': '緊縛', 'blindfold': '眼罩', 'gag': '口球', 'nose_hook': '鼻鉤', 'enema': '灌腸', 'breath_control': '呼吸控制', 'neck_squeeze': '勒頸', 'fainting': '窒息', 'water_torture': '水刑', 'buddhist_chant': '唸經', 'urine_drinking': '飲尿', 'golden_shower': '黃金雨', 'electric_collar': '電擊項圈', 'nipple_electric': '乳頭電擊', 'stun_gun': '電擊槍', 'tacker': '釘書機', 'needle_play': '針刺', 'human_ashtray': '人體菸灰缸', 'hypnosis': '催眠', 'enema_advanced': '深度灌腸', 'scat': '排泄控制', 'outdoor_training': '野外調教', 'abandonment': '放置', 'drug_play': '藥物玩法', 'wheel_torture': '輪盤賭', 'fisting': '拳交',
                'rope': '繩索', 'handcuffs': '手銬', 'chains': '鎖鏈', 'tape': '膠帶', 'straitjacket': '拘束衣', 'spreader_bar': '開腳桿', 'suspension': '懸吊', 'leash': '牽引繩', 'ankle_cuffs': '腳鐐', 'arm_binder': '束臂袋', 'hogtie': '駟馬綑綁', 'mummification': '木乃伊', 'cage': '籠子', 'stocks': '枷鎖', 'vacuum_bed': '真空床', 'sensory_deprivation': '感覺剝奪', 'predicament_bondage': '姿勢刑',
                'hand_spanking': '手打', 'cane': '藤條', 'whip': '鞭子', 'crop': '馬鞭', 'flogger': '散鞭', 'ruler': '戒尺', 'leather_belt': '皮帶', 'slipper': '拖鞋', 'hairbrush': '髮梳', 'wooden_spoon': '木勺', 'shoe': '鞋底', 'flyswatter': '蒼蠅拍', 'hanger': '衣架', 'corner_time': '罰站', 'position_otk': '膝上式', 'position_bent_over': '俯身式', 'public_sp': '公開SP', 'judicial': '司法式', 'roleplay_sp': '角色扮演SP', 'fellatio': '口交', 'drunk': '醉酒', 'toys': '玩具', 'uniform': '制服', 'sm': 'SM', 'outdoor_exposure': '野外露出', 'handjob_footjob': '手交/足交', 'aphrodisiac': '媚藥', 'touch': '觸手', 'breast_milk': '母乳', 'swapping': '交換伴侶', 'creampie': '內射', 'ntr': 'NTR', 'bukkake': '顏射', 'cosplay': '角色扮演', 'incontinence': '失禁', 'rape': '強姦模擬', 'gang_rape': '輪姦模擬', 'crossdressing': '異裝', 'breast_sex': '乳交', 'hamehame': '自拍', 'piercing': '穿刺', 'loli': '蘿莉', 'guro': '獵奇', 'spanking': '打屁股', 'saliva': '唾液', 'sweat': '汗液', 'masturbation': '自慰', 'body_hair_odor': '體味', 'molester': '痴漢模擬', 'verbal_abuse': '言語辱罵',
                'master_slave': '主人/奴隸', 'teacher_student': '老師/學生', 'doctor_patient': '醫生/病人', 'police_criminal': '警察/罪犯', 'parent_child': '父女/母子', 'boss_employee': '上司/下屬', 'dom_sub': 'Dom/Sub', 'daddy_little': 'Daddy/Little', 'owner_pet': '飼主/寵物', 'trainer_trainee': '調教/被調教', 'captor_captive': '綁匪/人質', 'royalty_servant': '皇室/仆人', 'priest_sinner': '神父/罪人', 'vampire_victim': '吸血鬼/受害者', 'alien_human': '外星人/人類', 'demon_angel': '惡魔/天使', 'pirate_captive': '海盜/俘虜', 'knight_princess': '騎士/公主',
                'ice': '冰塊', 'wax': '滴蜡', 'feather': '羽毛', 'electric': '電擊', 'heat': '熱刺激', 'vibration': '震動', 'pinwheel': '滾輪針', 'brush': '刷子', 'silk': '絲綢', 'fur': '皮毛', 'metal': '金屬', 'glass': '玻璃', 'oil': '精油', 'menthol': '薄荷', 'capsaicin': '辣椒', 'sound': '聲音', 'scent': '氣味', 'texture': '觸感',
                'humiliation': '羞辱', 'mind_control': '洗腦', 'degradation': '貶低', 'training': '訓練', 'obedience': '服從', 'punishment': '懲罰', 'reward': '獎勵', 'rules': '規則', 'protocol': '禮儀', 'ritual': '儀式', 'worship': '崇拜', 'denial': '剝奪', 'edging': '邊緣控制', 'orgasm_control': '高潮控制', 'chastity': '貞操', 'blackmail': '勒索',
                'feet': '足控', 'underwear': '內衣', 'stockings': '絲襪', 'leather': '皮革', 'latex': '乳膠', 'shoes': '鞋子', 'boots': '靴子', 'gloves': '手套', 'corset': '束腰', 'mask': '面具', 'helmet': '頭盔', 'rubber': '橡膠', 'pvc': 'PVC', 'satin': '緞面', 'lace': '蕾絲', 'denim': '牛仔',
                'public': '公共場所', 'voyeur': '偷窺', 'exposure': '露出', 'webcam': '網聊', 'photography': '攝影', 'streaming': '直播', 'outdoor': '戶外', 'window': '窗邊', 'balcony': '陽台', 'car': '車震', 'beach': '海灘', 'forest': '樹林', 'club': '俱樂部', 'party': '派對', 'mirror': '鏡子', 'video_call': '視頻通話', 'social_media': '社交媒體', 'anonymous': '匿名'
            },
            interpretations: {
                sm: {
                    low: '你對疼痛刺激較為敏感，偏好溫和的體驗',
                    medium: '你對適度的疼痛刺激有一定接受度',
                    high: '你對疼痛刺激有很高的接受度和享受'
                },
                sp: {
                    low: '你對SP活動興趣不大，偏好其他形式的互動',
                    medium: '你對SP活動有適度的興趣和接受度',
                    high: '你非常喜歡SP活動，這是你的重要偏好之一'
                },
                bondage: {
                    low: '你偏好自由的狀態，不太喜歡被束縛',
                    medium: '你對輕度束縛有一定興趣',
                    high: '你非常享受被束縛的感覺和失去控制的體驗'
                },
                roleplay: {
                    low: '你偏好平等的關係，不太喜歡權力差異',
                    medium: '你對角色扮演和權力交換有適度興趣',
                    high: '你非常享受角色扮演和明確的權力關係'
                },
                sensory: {
                    low: '你偏好簡單直接的體驗，不太喜歡複雜刺激',
                    medium: '你對各種感官刺激有適度的興趣',
                    high: '你非常享受豐富多樣的感官刺激體驗'
                },
                psychological: {
                    low: '你對心理層面的控制較為敏感，傾向平等互動',
                    medium: '你對規則、羞辱等心理元素有一定興趣',
                    high: '你高度偏好精神支配/服從的關係與儀式'
                },
                fetish: {
                    low: '你較少受到具體物品的性吸引影響',
                    medium: '某些材質或物品對你有適度吸引力',
                    high: '特定物品是你興奮的重要來源與必要條件'
                },
                exhibition: {
                    low: '你偏好私密互動，不喜歡被觀看或展示',
                    medium: '你在安全前提下對輕度展示持開放態度',
                    high: '公開/半公開展示會顯著增強你的興奮體驗'
                }
            },
            common: {
                'slider_hint': '拖動滑塊選擇偏好強度（1-10），右邊更強烈',
                'explanation': '偏好分析:',
                'no_subitems': '該類別暫無子項',
                'explore_your_inner_world': '探索你的內心世界',
                'bdsm_test': 'BDSM 測試',
                'intro_description': '通過科學的測試方法，了解你的BDSM喜好傾向',
                'bdsm_test_platform': 'BDSM 喜好測試平台',
                'start_test': '開始測試',
                'customize': '自定義',
                'bottle_management': '瓶子管理',
                'results': '結果',
                'home': '首頁',
                'custom': '自定義',
                'bottle_management_description': '在這裡您可以創建自己的瓶子類別和子項，個性化您的測試體驗',
                'test_results': 'BDSM 測試結果',
                'export_results': '導出結果',
                'share_results': '分享結果',
                'reset_test': '重新測試',
                'close': '完成退出',
                'save': '保存',
                'cancel': '取消',
                'add': '添加',
                'edit': '編輯',
                'delete': '刪除',
                'confirm_delete': '確定要刪除嗎？',
                'success': '成功',
                'error': '錯誤',
                'warning': '警告',
                'info': '信息',
                'loading': '加載中...',
                'submit': '提交',
                'reset': '重置',
                'back': '返回',
                'next': '下一步',
                'previous': '上一步',
                'finish': '完成',
                'start_specific_test': '開始專項測試',
                'start_standard_test': '開始標準測試',
                'start_bottle_test': '開始瓶子測試',
                'create_custom_test': '創建自定義測試',
                'manage_bottles': '管理瓶子',
                'bottle_categories': '瓶子類別',
                'subitem_management': '子項管理',
                'bottle_category_management': '瓶子類別管理',
                'new_category': '新增類別',
                'choose_category': '請選擇類別',
                'new_subitem': '新增子項',
                'share_results_image': '分享結果圖片',
                'retake_test': '重新測試',
                'contact_us': '聯繫我們',
                'all_rights_reserved': '所有權利保留',
                'adult_content_warning': '🔞 18+ 成人內容警示：本網站內容僅供18歲及以上成年人使用，請理性對待測試結果。',
                'enter_question_content': '輸入問題內容',
                'bottle_name': '瓶子名稱',
                'attribute_description': '屬性描述',
                'question_list': '問題列表',
                'save_test': '保存測試',
                'preview_test': '預覽測試',
                'input_bottle_name': '例如：Dom/Sub傾向',
                'input_bottle_desc': '例如：支配與服從傾向',
                'delete_category': '刪除類別',
                'delete_subitem': '刪除子項',
                'category_name': '類別名稱',
                'category_description': '類別描述',
                'category_color': '類別顏色',
                'category_key': '類別標識',
                'subitem_name': '子項名稱',
                'subitem_key': '子項標識',
                'subitem_description': '子項描述',
                'please_input_subitem_name': '請輸入子項名稱',
                'please_input_subitem_key': '請輸入子項標識（英文字母、數字、下劃線）',
                'please_input_subitem_desc': '請輸入子項描述',
                'please_input_category_name': '例如：新的性癖類別',
                'please_input_category_desc': '例如：描述這個類別的特點',
                'please_input_category_key': '例如：new_category（英文，用於系統識別）',
                'system_identify_note': '請使用英文字母和下劃線，不能與現有類別重複',
                'current_score': '傾向指數',
                'suggestion_complete_test': '💡 建議先完成測試以獲得準確的分析結果',
                'subitem_coloring': '詳細維度評分',
                'subitem_coloring_instruction': '點擊或拖動迷你瓶子調節液體高度，表示接受程度（0-100%）',
                'save_coloring': '保存塗色',
                'reset_coloring': '重置塗色',
                'test_results_analysis': '測試結果分析',
                'personality_report': '你的BDSM人格報告',
                'report_by': 'By',
                'report_author': 'Liam',
                'report_note': '註：本測試不會收集您的任何個人資訊',
                'standard_question_count_label': '標準測試題量',
                'standard_question_count_hint': '每次隨機抽取40題起步，題目越多結果越精準',
                'questions_unit': '題',
                'standard_question_min_tip': '標準測試至少40題，已為你調整',
                'standard_question_max_tip': '題量超過題庫上限，已為你調整',
                'main_traits': '主人格分佈',
                'main_traits_hint': '點擊具體名詞可查看人格說明',
                'detailed_traits': '詳細性格組成',
                'detailed_traits_hint': '點擊具體名詞可查看性格說明',
                'possible_plays': '可能喜歡的玩法',
                'possible_plays_hint': '點擊具體名詞可查看玩法說明',
                'trait_switch': 'Switch（雙屬性）',
                'trait_s': 'S屬性',
                'trait_m': 'M屬性',
                'trait_dom': 'Dom屬性',
                'trait_sub': 'Sub屬性',
                'show_all': '查看全部',
                'collapse': '收起',
                'share_single_bottle': '單獨分享',
                'share_single_bottle_setting': '啟用單瓶子分享',
                'share_single_bottle_title': '單瓶子結果分享',
                'share_single_bottle_hint': '僅展示該瓶子類別的結果',
                'share_single_bottle_disabled': '單瓶子分享已關閉',
                'willing_to_contact': '願意留下聯繫方式進行交流嗎？',
                'contact_prompt': '與測試創建者或其他參與者交流您的想法',
                'contact_method_placeholder': '選擇聯繫方式',
                'select_contact_method': '請選擇聯繫方式',
                'contact_info_placeholder': '請輸入您的聯繫方式',
                'nickname_placeholder': '您希望被如何稱呼',
                'contact_note_placeholder': '可以簡單介紹一下自己或想要交流的內容',
                'submit_contact': '提交聯繫方式',
                'skip': '跳過',
                'created_by': '測試由',
                'original_content': '原創內容',
                'anonymous_user': '匿名用戶',
                'copy_link': '複製鏈接',
                'link_copied': '鏈接已複製到剪貼板',
                'copy_failed': '複製失敗，請手動複製',
                'scan_qr_contact': '掃描二維碼聯繫我（圖片內可替換為真實二維碼）',
                'wechat': '微信',
                'qq': 'QQ',
                'telegram': 'Telegram',
                'email': '郵箱',
                'qr_code': '二維碼',
                'contact_method': '聯繫方式：',
                'contact_info': '聯繫信息：',
                'nickname': '暱稱（選填）：',
                'note': '備註（選填）：',
                'top_preferences': '前三偏好',
                'invalid_share_link': '分享連結格式錯誤',
                'loading_bottle_details': '正在加載瓶子詳情...',
                'click_bottle_to_start': '請點擊任意瓶子開始塗色測試！',
                'no_data': '暫無數據',
                // New additions
                'low_match': '低匹配度',
                'medium_match': '中等匹配度',
                'high_match': '高匹配度',
                'preview_in_development': '預覽功能開發中...',
                'no_custom_categories': '暫無自定義類別',
                'click_to_add_category': '點擊"新增類別"按鈕創建您的第一個自定義瓶子類別',
                'subitem_count': '子項數量',
                'type_label': '類型',
                'type_default': '默認',
                'type_custom': '自定義',
                'default_subitem': '默認子項',
                'no_subitems_in_category': '暫無子項',
                'click_to_add_subitem': '點擊"新增子項"按鈕為此類別添加子項',
                'please_select_category': '請先選擇一個類別',
                'please_fill_all_fields': '請填寫所有必填字段',
                'invalid_key_format': '標識只能包含英文字母、數字和下劃線，且不能以數字開頭',
                'key_exists': '此標識已存在，請使用其他標識',
                'category_created': '類別創建成功！',
                'cannot_add_to_default': '無法為默認類別添加子項，請選擇自定義類別',
                'subitem_created': '子項創建成功！',
                'default_category_readonly': '這是系統默認類別，無法編輯。',
                'category_not_found': '類別不存在',
                'category_updated': '類別更新成功！',
                'confirm_delete_category_long': '確定要刪除此類別嗎？刪除後將無法恢復，且該類別下的所有子項也會被刪除。',
                'category_deleted': '類別刪除成功！',
                'subitem_not_found': '子項不存在',
                'subitem_updated': '子項更新成功！',
                'confirm_delete_subitem': '確定要刪除此子項嗎？刪除後將無法恢復。',
                'subitem_deleted': '子項刪除成功！',
                'default_subitem_readonly': '這是系統默認子項，無法編輯。',
                'view': '查看',
                'save_coloring_success': '塗色數據已保存',
                'save_coloring_error': '保存失敗，請稍後重試',
                'reset_coloring_success': '子項塗色已重置',
                'reset_coloring_error': '重置失敗，請重試',
                'contact_success': '聯繫方式提交成功！',
                'contact_error': '提交失敗，請稍後重試',
                'contact_warning': '請填寫聯繫方式',
                'skip_contact_success': '已跳過聯繫方式提交',
                'sharing_generating_translations': '正在生成多語言翻譯...',
                'sharing_at_least_one_question': '請至少添加一個問題',
                'sharing_saved_success': '自定義測試保存成功！',
                'sharing_saved_error': '保存失敗，請稍後重試',
                'confirm_delete_test': '確定要刪除這個測試嗎？',
                'test_deleted': '測試已刪除',
                'shared_results_loaded': '已加載分享的測試結果',
                'export_image_error': '導出結果圖片失敗，請稍後重試',
                'add_question': '添加問題',
                // 分享功能
                'share_test': '分享測試',
                'share_to_friends': '分享給朋友',
                'share_link_generated': '分享鏈接已生成',
                'share_link_copy': '複製鏈接',
                'share_link_copied': '已複製!',
                'scan_qr_code': '掃描二維碼參與測試',
                'share_expires': '鏈接有效期',
                'creator_name': '你的名稱（選填）',
                'creator_contact': '聯繫方式（選填）',
                'enable_watermark': '啟用水印保護',
                'max_responses': '最大回答數',
                'expires_in_days': '有效期（天）',
                'generate_share_link': '生成分享鏈接',
                'share_success': '回答提交成功！感謝您的參與。',
                'share_closed': '此分享已關閉',
                'contact_creator': '聯繫創建者',
                'thank_you_participation': '感謝您的參與！',
                'submit_answers': '提交回答',
                'please_answer_all_questions': '請回答所有問題',
                'submitting': '提交中...',
                'share_expired': '分享已過期',
                'share_expired_desc': '此分享鏈接已過期，無法繼續參與',
                'response_limit': '回答數量已滿',
                'response_limit_desc': '此分享已達到最大回答數量限制',
                'load_failed': '加載失敗',
                'please_refresh': '請刷新頁面重試',
                'create': '創建',
                'already_submitted': '您已提交過回答',
                'fill_contact_info': '如果您尚未填寫聯繫方式，可以在下方繼續填寫。',
                'copy_suffix': ' (副本)',
                'question_num_prefix': '問題 ',
                'custom_qa': '自定義問答',
                'share_link_auto_copied': '分享鏈接 (已自動複製)',
                'share_link_hint': '分享此鏈接讓朋友回答您的測試',
                'link_copied_redirecting': '鏈接已複製，正在跳轉...',
                'link_copied_short': '鏈接已複製',
                'share_link_title': '分享鏈接',
                'name_too_short': '名稱至少需要2個字符',
                'save_test_failed': '保存測試失敗',
                'create_share_link_failed': '創建分享鏈接失敗',
                'share_link_not_exist': '該分享鏈接不存在或已過期',
                'share_closed_desc': '創建者已關閉此分享',
                'please_fill_contact': '請選擇聯繫方式並填寫聯繫信息',
                'error_occurred': '發生錯誤，請刷新頁面重試',
                'review_link_invalid': '臨時連結無效',
                'review_status_approved': '審核通過',
                'review_status_rejected': '審核駁回',
                'review_status_pending': '內容審核中',
                'review_notice_keep_link': '請先保存當前臨時連結，後續查看審核進度和駁回修改都在此頁面完成。',
                'review_notice_approved': '當前內容已可生成正式分享連結。',
                'review_notice_official_link_label': '正式分享連結',
                'review_notice_rejected': '已駁回，可在下方修改後重新提交審核，當前頁面不可作答。',
                'review_notice_pending': '審核通過後將展示正式可作答分享連結。',
                'review_resubmit_button': '重新提交審核',
                'review_fill_all_required': '請完整填寫標題、描述與所有問題',
                'review_resubmit_failed': '重新提交失敗',
                'review_resubmit_success': '已提交重新審核，請保留此臨時連結繼續追蹤狀態',
                'review_create_official_link_failed': '生成正式分享連結失敗',
                'review_official_link_generated_and_copied': '正式分享連結已生成並複製',
                'review_official_link_generated': '正式分享連結已生成',
                'review_page_readonly_title': '臨時審核頁面（不可作答）',
                'review_create_official_share_button': '生成正式分享連結',
                'review_open_official_share_button': '打開正式分享頁',
                'review_mode_readonly_alert': '臨時審核頁面不支援作答'
            }
        },
        
        // 日语
        'ja-JP': {
            page_title: "BDSM 嗜好テスト - Liam",
            meta_description: "Liamによって作成されたBDSM嗜好テストプラットフォーム。科学的なアンケートを通じて、SM、SP、Bondageなどの各嗜好指数を評価します。",
            test_title_placeholder: "例：私たちのBDSM嗜好テスト",
            test_desc_placeholder: "このテストの目的を簡単に説明してください...",
            category_name_placeholder: "カテゴリー名を入力",
            category_desc_placeholder: "カテゴリーの説明を入力",
            test_data_not_loaded: "テストデータが読み込まれていないため、送信できません",
            qr_load_failed: "QRコードの読み込みに失敗しました",
            invalid_share_link_text: "無効な共有リンク",
            input_answer_placeholder: "回答を入力してください...",
            completely_disagree: "全くそう思わない",
            completely_agree: "非常にそう思う",
            yes: "はい",
            no: "いいえ",
            already_submitted_msg: "回答は既に送信されています",
            fill_contact_info_msg: "連絡先情報をまだ入力していない場合は、以下に入力してください。",
            submitting: "送信中...",
            submit_failed: "送信に失敗しました。再試行してください",
            submit_answers: "回答を送信",
            error: "エラー",
            load_failed: "読み込み失敗",
            loading_data: "データを読み込んでいます...",
            test_results: "BDSM テスト結果",
            scan_qr_contact: "QRコードをスキャンして連絡（画像内のQRは実際のQRに置き換え可能）",
            wechat: "WeChat",
            qq: "QQ",
            telegram: "Telegram",
            export_image_error: "画像のエクスポートに失敗しました",
            top_preferences: "上位3つの好み",
            loading: '読み込み中...',
            no_data: 'データなし',
            no_saved_tests: '保存されたカスタムテストはありません',
            difficulty_beginner: '初級',
            difficulty_intermediate: '中級',
            difficulty_advanced: '上級',
            questions_count: '問',
            start_test: 'テスト開始',
            edit: '編集',
            share_test: 'テストを共有',
            delete: '削除',
            type_slider: 'スライダー (1-10)',
            type_yesno: 'はい/いいえ',
            type_scale: 'スケール (1-5)',
            fully_disagree: '全くそう思わない',
            fully_agree: '非常にそう思う',
            delete_question: '質問を削除',
            test_loaded_for_edit: 'テストが読み込まれました。修正して保存してください',
            confirm_delete_test: 'このテストを削除してもよろしいですか？',
            test_deleted: 'テストが削除されました',
            please_fill_all_fields: 'すべての必須項目を入力してください',
            preview_in_development: 'プレビュー機能は開発中です',
            test_title_placeholder: '例：私たちのBDSM嗜好テスト',
            test_desc_placeholder: 'このテストの目的を簡単に説明してください...',
            shared_results_loaded: '共有されたテスト結果が読み込まれました',
            save_coloring_success: '着色データが保存されました',
            save_coloring_error: '着色データの保存に失敗しました',
            reset_coloring_success: '着色データがリセットされました',
            reset_coloring_error: '着色データのリセットに失敗しました',
            unlimited: '無制限',
            '7_days': '7日',
            '30_days': '30日',
            '90_days': '90日',
            '1_year': '1年',
            please_input_category_name: 'カテゴリー名を入力してください',
            please_input_category_desc: 'カテゴリーの説明を入力してください',
            questions_unit: '問',
            standard_question_count_label: '標準テストの問題数',
            standard_question_count_hint: '毎回40問以上をランダム抽出、問題数が多いほど精度が上がります',
            start_standard_test: '標準テストを開始',
            start_bottle_test: 'ボトルテストを開始',
            custom_test_desc: '独自のアンケートを作成し、友人やパートナーに回答してもらい、お互いのBDSMの好みを理解します',
            test_info: 'アンケート情報',
            test_title: 'アンケートのタイトル',
            test_description: 'アンケートの説明',
            questions_list: '質問リスト',
            no_questions_yet: '質問はまだありません',
            click_add_question: '下のボタンをクリックして質問を追加',
            add_question: '質問を追加',
            live_preview: 'リアルタイムプレビュー',
            add_questions_preview: '質問を追加するとプレビューできます',
            share_settings: '共有設定',
            max_responses_limit: '最大回答数',
            expires_after: '有効期限',
            reset_form: 'フォームをリセット',
            reset: 'リセット',
            save_and_share: '保存して共有',
            generate_share_link: '共有リンクを生成',
            my_tests: '私のテスト',
            edit_category: 'カテゴリーを編集',
            category_name: 'カテゴリー名',
            category_description: 'カテゴリーの説明',
            category_color: 'カテゴリーの色',
            delete_category: 'カテゴリーを削除',
            bdsm_test: 'BDSM テスト',
            home: 'ホーム',
            customize: 'カスタム',
            results: '結果',
            language_selection: '言語選択',
            explore_your_inner_world: 'あなたの内なる世界を探求する',
            intro_description: '科学的なテスト方法を通じて、あなたのBDSMの好みの傾向を理解します',
            previous: '前へ',
            next: '次へ',
            create_custom_test: 'カスタムテストを作成',
            low_interest_template: '${name}への興味は低いです',
            medium_interest_template: '${name}へ適度な興味があります',
            high_interest_template: '${name}へ高い興味があります',
            share_test_title: '"${name}" を共有',
            contact_visible_hint: '回答者はこの連絡先情報を見ることができます',
            max_responses_label_hint: '最大回答数（0は無制限）',
            scan_or_copy_hint: 'QRコードをスキャンするか、以下のリンクをコピー',
            share_code_label: '共有コード',
            open_in_new_window: '新しいウィンドウで開く',
            text_answer_type: 'テキスト回答',
            duplicate: '複製',
            content_not_set: '質問内容が設定されていません',
            edit_question_title: '質問を編集',
            question_content_label: '質問内容',
            answer_type_label: '回答タイプ',
            question_content_required: '質問内容を入力してください',
            questions: {
                1: { text: "軽い痛みの許容度は？", label_min: "全くない", label_max: "高い" },
                2: { text: "拘束・支配されることへの興味は？", label_min: "全くない", label_max: "渇望している" },
                3: { text: "スパンキングは好き？", label_min: "嫌い", label_max: "大好き" },
                4: { text: "ロールプレイや権力交換への興味は？", label_min: "興味なし", label_max: "興奮する" },
                5: { text: "感覚プレイ（氷、羽など）は好き？", label_min: "嫌い", label_max: "楽しむ" },
                6: { text: "中程度の痛みの許容度は？", label_min: "耐えられない", label_max: "平気" },
                7: { text: "拘束具への興味は？", label_min: "怖い", label_max: "興奮する" },
                8: { text: "スパンキングの道具は何を使う？", label_min: "手のみ", label_max: "色々" },
                9: { text: "他者を支配することへの興味は？", label_min: "全くない", label_max: "高い" },
                10: { text: "温度プレイ（熱/冷）は好き？", label_min: "いいえ", label_max: "はい" },
                11: { text: "強い痛みの許容度は？", label_min: "無理", label_max: "試したい" },
                12: { text: "長時間の拘束は平気？", label_min: "無理", label_max: "数時間なら" },
                13: { text: "公共の場でのスパンキングは？", label_min: "ありえない", label_max: "魅力的" },
                14: { text: "完全に支配される感覚は？", label_min: "抵抗する", label_max: "服従する" },
                15: { text: "多重感覚プレイへの興味は？", label_min: "刺激が強すぎる", label_max: "期待する" },
                16: { text: "言葉による屈辱は？", label_min: "無理", label_max: "適度なら" },
                17: { text: "厳格なルールへの服従は？", label_min: "抵抗する", label_max: "興奮する" },
                18: { text: "長期的な主従関係への興味は？", label_min: "興味なし", label_max: "憧れる" },
                19: { text: "公的な身分（Sub/Dom）を持つことは？", label_min: "隠したい", label_max: "誇りに思う" },
                20: { text: "報酬/処罰システムへの反応は？", label_min: "気にしない", label_max: "効果的" },
                21: { text: "フェチ素材（革など）への偏愛は？", label_min: "無関心", label_max: "夢中" },
                22: { text: "匂い/感触への執着は？", label_min: "ない", label_max: "強い" },
                23: { text: "フェチ装備への魅力は？", label_min: "ない", label_max: "強い" },
                24: { text: "アイテムを収集することはある？", label_min: "しない", label_max: "よくする" },
                25: { text: "アイテムは必須条件？", label_min: "いいえ", label_max: "はい" },
                26: { text: "見られることへの興奮は？", label_min: "恥ずかしい", label_max: "興奮する" },
                27: { text: "半公共での露出プレイは？", label_min: "無理", label_max: "試したい" },
                28: { text: "写真/動画の共有は？", label_min: "無理", label_max: "安全なら" },
                29: { text: "評価されることへの刺激は？", label_min: "無関心", label_max: "刺激的" },
                30: { text: "匿名の露出への意欲は？", label_min: "無理", label_max: "試したい" },
                31: { text: "ベッドでは支配されるのが特に好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                32: { text: "ベッドではパートナーを支配するのが特に好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                33: { text: "親密な場面で痛みを感じ、その反応（痣や涙など）を好みます。", label_min: "全く同意しない", label_max: "完全に同意" },
                34: { text: "親密な場面でパートナーに痛みを与え、その反応（痣や涙など）を見るのが好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                35: { text: "私は（革、ラテックス、ストッキング等の）フェチはありません。", label_min: "全く同意しない", label_max: "完全に同意" },
                36: { text: "パートナーの欲望をすべて満たせないなら、他の人に満たしてもらうことを勧めます。", label_min: "全く同意しない", label_max: "完全に同意" },
                37: { text: "ある時期はパートナーに従い、別の時期は支配できます（同じ相手でも別の相手でも）。", label_min: "全く同意しない", label_max: "完全に同意" },
                38: { text: "好きになれないかもしれなくても、新しいことは何でも試したいです。", label_min: "全く同意しない", label_max: "完全に同意" },
                39: { text: "親密な場面で適度に苛まれるという考えは魅力的です。", label_min: "全く同意しない", label_max: "完全に同意" },
                40: { text: "誰かを苛めるという考えは魅力的です。", label_min: "全く同意しない", label_max: "完全に同意" },
                41: { text: "関係の中で自然に育成や導きの役割を担い、親のような存在になります。", label_min: "全く同意しない", label_max: "完全に同意" },
                42: { text: "パートナーに親のように育成や導きを担ってほしいです。", label_min: "全く同意しない", label_max: "完全に同意" },
                43: { text: "親密な場面で言葉責めや侮辱的な呼び方をされるのが好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                44: { text: "親密な場面でパートナーを言葉で羞辱するのが好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                45: { text: "実年齢と（大きく）違う年齢の役を演じるのが好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                46: { text: "パートナーは年齢差が大きい人を選ぶ傾向があります。", label_min: "全く同意しない", label_max: "完全に同意" },
                47: { text: "ベッドでは相手を完全に支配し、命令するのが好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                48: { text: "ベッドでは相手に完全に支配され、命令されるのが好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                49: { text: "親密な場面で動物のような行動（うなる、吠えるなど）をよくします。", label_min: "全く同意しない", label_max: "完全に同意" },
                50: { text: "理想の関係では私に下限はなく、私のすべてはパートナーのもので、何が良いかは相手が決めるべきだと思います。", label_min: "全く同意しない", label_max: "完全に同意" },
                51: { text: "理想の関係ではパートナーに下限はなく、相手のすべては私のもので、何が良いかは私が決めるべきだと思います。", label_min: "全く同意しない", label_max: "完全に同意" },
                52: { text: "親密な行為のとき、パートナーが完全に縛られていてほしいです。", label_min: "全く同意しない", label_max: "完全に同意" },
                53: { text: "親密な場面で完全に拘束されたいです。", label_min: "全く同意しない", label_max: "完全に同意" },
                54: { text: "親密な行為中に完全に尊重されないことが私にとって魅力的です。", label_min: "全く同意しない", label_max: "完全に同意" },
                55: { text: "二人きりの場面でパートナーを完全に尊重しないことが魅力的です。", label_min: "全く同意しない", label_max: "完全に同意" },
                56: { text: "パートナーにペット扱いされ、檻に入れられたり、ペット用の器で食事をしたり、撫でられたりするのが好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                57: { text: "パートナーをペットのように扱い、檻に入れたり、ペット用の器で食事をさせたり、撫でたりするのが好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                58: { text: "ペット（犬、猫、子馬など）のように振る舞うのが好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                59: { text: "他人に裸を見られるのが好きで、特に相手がそのつもりでないときに興奮します。", label_min: "全く同意しない", label_max: "完全に同意" },
                60: { text: "他人の裸や性行為を見るのが好きで、特に相手が気づいていない状況で興奮します。", label_min: "全く同意しない", label_max: "完全に同意" },
                61: { text: "支配者に対しておどけたり反抗的に話すのは、従属者の楽しみの一つです。", label_min: "全く同意しない", label_max: "完全に同意" },
                62: { text: "週7日24時間パートナーに仕え、それを人生の目標にしたいです。", label_min: "全く同意しない", label_max: "完全に同意" },
                63: { text: "パートナーに週7日24時間私に従ってもらい、その責任を負ってほしいです。", label_min: "全く同意しない", label_max: "完全に同意" },
                64: { text: "子どものように服装や振る舞いをしたり、塗り絵や遊園地など子ども向けのことをするのが好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                65: { text: "二人きりの場面で衣服やロープ、鎖などで相手の身体を拘束することが魅力的です。", label_min: "全く同意しない", label_max: "完全に同意" },
                66: { text: "二人きりの場面でパートナーに身体を拘束されることが魅力的です。", label_min: "全く同意しない", label_max: "完全に同意" },
                67: { text: "自分に合わないことを試しても大したことではなく、好みを探るための過程だと思います。", label_min: "全く同意しない", label_max: "完全に同意" },
                68: { text: "性的幻想が多く、同じように少し変わった嗜好を持つ人よりも試したいと思います。", label_min: "全く同意しない", label_max: "完全に同意" },
                69: { text: "独身なら、性的・感情的な目的でカップルや複数関係に参加したいです。", label_min: "全く同意しない", label_max: "完全に同意" },
                70: { text: "パートナーの家事使用人として料理や掃除などを行い、それを誇りに感じます。", label_min: "全く同意しない", label_max: "完全に同意" },
                71: { text: "自分から従うより、強制的に従わされる方が好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                72: { text: "相手が自発的に従うより、強制的に従わせる方が好きです。", label_min: "全く同意しない", label_max: "完全に同意" },
                73: { text: "私のものとして仕える奴隷たちと一緒に暮らすことが人生の究極の目標です。", label_min: "全く同意しない", label_max: "完全に同意" },
                74: { text: "正式な環境で（主人のために）奉仕し、厳格な奴隷訓練や決められた姿勢・儀式があることを望みます。", label_min: "全く同意しない", label_max: "完全に同意" }
            },
            categories: {
                'sm': 'SM性癖',
                'sp': 'SPの傾向',
                'bondage': '束縛',
                'roleplay': 'ロールプレイ',
                'sensory': '感覚刺激',
                'psychological': '心理的コントロール',
                'fetish': 'フェチ',
                'exhibition': '露出願望'
            },
            category_descriptions: {
                'sm': '痛みの受容度',
                'sp': 'スパンキングの好み',
                'bondage': '束縛の好み',
                'roleplay': '権力交換',
                'sensory': '感覚体験',
                'psychological': '精神的支配と服従',
                'fetish': 'フェチ度',
                'exhibition': '露出の興奮度'
            },
            subItems: {
                'binta': 'ビンタ', 'belly_punch': '腹パン', 'kicking': '蹴り', 'trampling': '踏みつけ', 'sitting': '土下座', 'human_chair': '人間椅子', 'body_writing': '落書き', 'biting': '噛み', 'single_whip': '一本鞭', 'paddle': 'パドル', 'boots': '靴ベラ', 'irama': 'イラマ', 'vomit': '嘔吐', 'drinking': '飲精', 'restraint': '拘束', 'collar': '首輪', 'bondage': '緊縛', 'blindfold': '目隠し', 'gag': '口枷', 'nose_hook': '鼻フック', 'enema': '洗腸/浣腸', 'breath_control': '呼吸管理', 'neck_squeeze': '首絞め', 'fainting': '失神', 'water_torture': '水責め', 'buddhist_chant': '仏蝉', 'urine_drinking': '飲尿', 'golden_shower': '黄金', 'electric_collar': '電気首輪', 'nipple_electric': '乳首電流', 'stun_gun': 'スタンガン', 'tacker': 'タッカー', 'needle_play': '針刺し', 'human_ashtray': '人間灰皿', 'hypnosis': '催眠', 'enema_advanced': '浣腸', 'scat': '内便器', 'outdoor_training': '野外調教', 'abandonment': '放置', 'drug_play': '快楽責め', 'wheel_torture': '輪姦', 'fisting': 'フィスト',
                'rope': '縄', 'handcuffs': '手錠', 'chains': '鎖', 'tape': 'テープ', 'straitjacket': '拘束衣', 'spreader_bar': '開脚器', 'suspension': '吊り', 'leash': 'リード', 'ankle_cuffs': '足枷', 'arm_binder': 'アームバインダー', 'hogtie': 'ホッグタイ', 'mummification': 'ミイラ化', 'cage': 'ケージ', 'stocks': '晒し台', 'vacuum_bed': 'バキュームベッド', 'sensory_deprivation': '感覚遮断', 'predicament_bondage': 'プレディカメント',
                'hand_spanking': '手打ち', 'cane': 'ケーン', 'whip': '鞭', 'crop': '乗馬鞭', 'flogger': 'フロッガー', 'ruler': '定規', 'leather_belt': 'レザーベルト', 'slipper': 'スリッパ', 'hairbrush': 'ヘアブラシ', 'wooden_spoon': '木製スプーン', 'shoe': '靴底', 'flyswatter': 'ハエたたき', 'hanger': 'ハンガー', 'corner_time': 'コーナータイム', 'position_otk': 'OTK姿勢', 'position_bent_over': '前屈姿勢', 'public_sp': '公開SP', 'judicial': '司法SP', 'roleplay_sp': 'ロールプレイSP', 'fellatio': 'フェラ', 'drunk': '泥酔', 'toys': 'おもちゃ', 'uniform': '制服', 'sm': 'SM', 'outdoor_exposure': '野外露出', 'handjob_footjob': '手コキ足コキ', 'aphrodisiac': '媚薬', 'touch': '触手', 'breast_milk': '母乳', 'swapping': 'スワッピング', 'creampie': '中出し', 'ntr': 'NTR', 'bukkake': 'ぶっかけ', 'cosplay': 'コスプレ', 'incontinence': '失禁', 'rape': 'レイプ', 'gang_rape': '輪姦', 'crossdressing': '異装癖', 'breast_sex': '乳交', 'hamehame': 'ハメ撮り', 'piercing': '刺青ピアス', 'loli': 'ロリ', 'guro': 'グロ', 'spanking': 'スパンキング', 'saliva': '唾液', 'sweat': '汗だく', 'masturbation': 'オナニー', 'body_hair_odor': '体毛体臭', 'molester': '痴漢', 'verbal_abuse': '言葉責め',
                'master_slave': '主人/奴隷', 'teacher_student': '先生/生徒', 'doctor_patient': '医者/患者', 'police_criminal': '警官/犯人', 'parent_child': '親/子', 'boss_employee': '上司/部下', 'dom_sub': 'Dom/Sub', 'daddy_little': 'Daddy/Little', 'owner_pet': '飼い主/ペット', 'trainer_trainee': '調教師/被調教者', 'captor_captive': '捕獲者/捕虜', 'royalty_servant': '王族/召使い', 'priest_sinner': '神父/罪人', 'vampire_victim': 'バンパイア/犠牲者', 'alien_human': 'エイリアン/人間', 'demon_angel': '悪魔/天使', 'pirate_captive': '海賊/捕虜', 'knight_princess': '騎士/姫',
                'ice': '氷', 'wax': 'ロウ', 'feather': '羽根', 'electric': '電気', 'heat': '熱', 'vibration': '振動', 'pinwheel': 'ピンホイール', 'brush': 'ブラシ', 'silk': 'シルク', 'fur': 'ファー', 'metal': '金属', 'glass': 'ガラス', 'oil': 'オイル', 'menthol': 'メンソール', 'capsaicin': 'カプサイシン', 'sound': '音響', 'scent': '香り', 'texture': 'テクスチャー',
                'humiliation': '屈辱', 'mind_control': '洗脳', 'degradation': '人格否定', 'training': '調教', 'obedience': '服従', 'punishment': '罰', 'reward': '褒美', 'rules': 'ルール', 'protocol': 'プロトコル', 'ritual': '儀式', 'worship': '崇拝', 'denial': '否定', 'edging': '寸止め', 'orgasm_control': 'オーガズム管理', 'chastity': '貞操', 'blackmail': '脅迫',
                'feet': '足', 'underwear': '下着', 'stockings': 'ストッキング', 'leather': '革', 'latex': 'ラテックス', 'shoes': '靴', 'boots': 'ブーツ', 'gloves': '手袋', 'corset': 'コルセット', 'mask': 'マスク', 'helmet': 'ヘルメット', 'rubber': 'ラバー', 'pvc': 'PVC', 'satin': 'サテン', 'lace': 'レース', 'denim': 'デニム',
                'public': '公然', 'voyeur': '覗き', 'exposure': '露出', 'webcam': 'ウェブカメラ', 'photography': '撮影', 'streaming': '配信', 'outdoor': '野外', 'window': '窓際', 'balcony': 'バルコニー', 'car': '車内', 'beach': 'ビーチ', 'forest': '森', 'club': 'クラブ', 'party': 'パーティー', 'mirror': '鏡', 'video_call': 'ビデオ通話', 'social_media': 'SNS', 'anonymous': '匿名'
            },
            interpretations: {
                sm: {
                    low: '痛みに対して敏感で、マイルドな体験を好みます',
                    medium: '適度な痛みに対してある程度の受容力があります',
                    high: '痛みに対して高い受容力があり、それを楽しみます'
                },
                sp: {
                    low: 'SPにはあまり興味がなく、他のプレイを好みます',
                    medium: 'SPに対して適度な興味と受容力があります',
                    high: 'SPが大好きで、重要な嗜好の一つです'
                },
                bondage: {
                    low: '自由を好み、拘束されることを好みません',
                    medium: '軽い拘束に興味があります',
                    high: '拘束される感覚や制御を失うことを楽しみます'
                },
                roleplay: {
                    low: '対等な関係を好み、権力差を好みません',
                    medium: 'ロールプレイや権力交換に適度な興味があります',
                    high: 'ロールプレイや明確な主従関係を楽しみます'
                },
                sensory: {
                    low: 'シンプルで直接的な体験を好み、複雑な刺激は好みません',
                    medium: '様々な感覚刺激に適度な興味があります',
                    high: '多様で豊かな感覚刺激体験を楽しみます'
                },
                psychological: {
                    low: '心理的なコントロールに敏感で、対等なやり取りを好みます',
                    medium: 'ルールや羞恥心などの心理的要素に興味があります',
                    high: '精神的な支配・服従関係や儀式を強く好みます'
                },
                fetish: {
                    low: '特定の物に性的な魅力を感じることは少ないです',
                    medium: '特定の素材や物に中程度の魅力を感じます',
                    high: '特定の物が興奮の重要な源であり、必要条件です'
                },
                exhibition: {
                    low: 'プライベートなやり取りを好み、見られることを好みません',
                    medium: '安全な条件下での軽い露出には開放的です',
                    high: '公然・半公然での露出が興奮を著しく高めます'
                }
            },
            common: {
                'slider_hint': 'スライダーをドラッグして強度を選択（1-10）、右側が強い',
                'explanation': '説明:',
                'no_subitems': 'このカテゴリーにはサブアイテムがありません',
                'explore_your_inner_world': 'あなたの内なる世界を探求する',
                'bdsm_test': 'BDSM テスト',
                'intro_description': '科学的なテスト方法を通じて、あなたのBDSMの好みの傾向を理解します',
                'bdsm_test_platform': 'BDSM嗜好テストプラットフォーム',
                'start_test': 'テストを開始',
                'customize': 'カスタマイズ',
                'bottle_management': 'ボトル管理',
                'results': '結果',
                'home': 'ホーム',
                'custom': 'カスタム',
                'bottle_management_description': 'ここでは、独自のボトルカテゴリとサブアイテムを作成して、テスト体験をカスタマイズできます',
                'test_results': 'BDSM テスト結果',
                'export_results': '結果をエクスポート',
                'share_results': '結果を共有',
                'reset_test': 'テストをリセット',
                'close': '閉じる',
                'save': '保存',
                'cancel': 'キャンセル',
                'add': '追加',
                'edit': '編集',
                'delete': '削除',
                'confirm_delete': '削除してもよろしいですか？',
                'success': '成功',
                'error': 'エラー',
                'warning': '警告',
                'info': '情報',
                'loading': '読み込み中...',
                'submit': '送信',
                'reset': 'リセット',
                'back': '戻る',
                'next': '次へ',
                'previous': '前へ',
                'finish': '完了',
                'start_specific_test': '個別テストを開始',
                'start_standard_test': '標準テストを開始',
                'start_bottle_test': 'ボトルテストを開始',
                'create_custom_test': 'カスタムテストを作成',
                'manage_bottles': 'ボトルを管理',
                'bottle_categories': 'ボトルカテゴリー',
                'subitem_management': 'サブアイテム管理',
                'bottle_category_management': 'ボトルカテゴリー管理',
                'new_category': '新規カテゴリー',
                'choose_category': 'カテゴリーを選択してください',
                'new_subitem': '新規サブアイテム',
                'share_results_image': '結果画像を共有',
                'retake_test': 'テストを再受験',
                'contact_us': 'お問い合わせ',
                'all_rights_reserved': '全著作権所有',
                'adult_content_warning': '🔞 18+ 成人向け警告：本サイトのコンテンツは18歳以上の成人のみを対象としています。テスト結果は理性的に受け止めてください。',
                'enter_question_content': '質問内容を入力',
                'bottle_name': 'ボトル名',
                'attribute_description': '属性の説明',
                'question_list': '質問リスト',
                'save_test': 'テストを保存',
                'preview_test': 'テストをプレビュー',
                'input_bottle_name': '例：Dom/Sub傾向',
                'input_bottle_desc': '例：支配と服従の傾向',
                'delete_category': 'カテゴリーを削除',
                'delete_subitem': 'サブアイテムを削除',
                'category_name': 'カテゴリー名',
                'category_description': 'カテゴリーの説明',
                'category_color': 'カテゴリーの色',
                'category_key': 'カテゴリーID',
                'subitem_name': 'サブアイテム名',
                'subitem_key': 'サブアイテムID',
                'subitem_description': 'サブアイテムの説明',
                'please_input_subitem_name': 'サブアイテム名を入力してください',
                'please_input_subitem_key': 'サブアイテムIDを入力してください（英数字とアンダースコア）',
                'please_input_subitem_desc': 'サブアイテムの説明を入力してください',
                'please_input_category_name': '例：新しい性癖カテゴリー',
                'please_input_category_desc': '例：このカテゴリーの特徴を説明',
                'please_input_category_key': '例：new_category（システム識別用の英語）',
                'system_identify_note': '英字とアンダースコアを使用してください。既存のカテゴリーと重複してはいけません',
                'current_score': '現在のスコア',
                'suggestion_complete_test': '💡 正確な分析結果を得るために、まずテストを完了することをお勧めします',
                'subitem_coloring': 'サブアイテムの着色',
                'subitem_coloring_instruction': 'ミニボトルをクリックまたはドラッグして液体の高さを調整し、受容度（0-100%）を表します',
                'save_coloring': '着色を保存',
                'reset_coloring': '着色をリセット',
                'test_results_analysis': 'テスト結果分析',
                'personality_report': 'あなたのBDSM人格レポート',
                'report_by': 'By',
                'report_author': 'Liam',
                'report_note': '注：本テストは個人情報を収集しません',
                'standard_question_count_label': '標準テストの問題数',
                'standard_question_count_hint': '毎回40問以上をランダム抽出、問題数が多いほど精度が上がります',
                'questions_unit': '問',
                'standard_question_min_tip': '標準テストは最低40問です。調整しました',
                'standard_question_max_tip': '問題数が上限を超えたため調整しました',
                'main_traits': '主要な人格分布',
                'main_traits_hint': '項目をクリックすると説明を表示',
                'detailed_traits': '詳細な性格構成',
                'detailed_traits_hint': '項目をクリックすると説明を表示',
                'possible_plays': '好みそうなプレイ',
                'possible_plays_hint': '項目をクリックすると説明を表示',
                'trait_switch': 'Switch（両属性）',
                'trait_s': 'S属性',
                'trait_m': 'M属性',
                'trait_dom': 'Dom属性',
                'trait_sub': 'Sub属性',
                'show_all': 'すべて表示',
                'collapse': '折りたたむ',
                'share_single_bottle': '単独シェア',
                'share_single_bottle_setting': 'ボトル単独シェアを有効にする',
                'share_single_bottle_title': 'ボトル別結果シェア',
                'share_single_bottle_hint': 'このボトルカテゴリのみ表示',
                'share_single_bottle_disabled': 'ボトル単独シェアは無効です',
                'willing_to_contact': '連絡先を残して交流しますか？',
                'contact_prompt': '作成者や他の参加者と感想を共有できます',
                'contact_method_placeholder': '連絡方法を選択',
                'select_contact_method': '連絡方法を選択してください',
                'contact_info_placeholder': '連絡先情報を入力してください',
                'nickname_placeholder': '希望する呼び名を入力してください',
                'contact_note_placeholder': '自己紹介や交流したい内容を簡単に入力できます',
                'submit_contact': '連絡先を送信',
                'skip': 'スキップ',
                'created_by': '作成者',
                'original_content': 'オリジナルコンテンツ',
                'anonymous_user': '匿名ユーザー',
                'copy_link': 'リンクをコピー',
                'link_copied': 'リンクがクリップボードにコピーされました',
                'copy_failed': 'コピーに失敗しました。手動でコピーしてください',
                'scan_qr_contact': 'QRコードをスキャンして連絡してください（画像内は実際のQRコードに置き換え可能です）',
                'wechat': 'WeChat',
                'qq': 'QQ',
                'telegram': 'Telegram',
                'email': 'メール',
                'qr_code': 'QRコード',
                'contact_method': '連絡方法：',
                'contact_info': '連絡先情報：',
                'nickname': 'ニックネーム（任意）：',
                'note': 'メモ（任意）：',
                'top_preferences': 'トップ3の嗜好',
                'invalid_share_link': '共有リンクの形式が正しくありません',
                'loading_bottle_details': 'ボトルの詳細を読み込んでいます...',
                'click_bottle_to_start': '任意のボトルをクリックして着色テストを開始してください！',
                'no_data': 'データなし',
                'invalid_share_link': '共有リンクの形式が正しくありません',
                'loading_bottle_details': 'ボトルの詳細を読み込んでいます...',
                'click_bottle_to_start': '任意のボトルをクリックして着色テストを開始してください！',
                'no_data': 'データなし',
                'view': '表示',
                'save_coloring_success': 'カラーリングデータが保存されました',
                'save_coloring_error': '保存に失敗しました。後で再試行してください',
                'reset_coloring_success': 'サブアイテムのカラーリングがリセットされました',
                'reset_coloring_error': 'リセットに失敗しました。再試行してください',
                'contact_success': '連絡先が正常に送信されました！',
                'contact_error': '送信に失敗しました。後で再試行してください',
                'contact_warning': '連絡先を入力してください',
                'skip_contact_success': '連絡先の送信をスキップしました',
                'sharing_generating_translations': '多言語翻訳を生成しています...',
                'sharing_at_least_one_question': '少なくとも1つの質問を追加してください',
                'sharing_saved_success': 'カスタムテストが正常に保存されました！',
                'sharing_saved_error': '保存に失敗しました。後で再試行してください',
                'confirm_delete_test': 'このテストを削除してもよろしいですか？',
                'test_deleted': 'テストが削除されました',
                'shared_results_loaded': '共有されたテスト結果が読み込まれました',
                'export_image_error': '画像の書き出しに失敗しました。後で再試行してください',
                'add_question': '質問を追加',
                // シェア機能
                'share_test': 'テストを共有',
                'share_to_friends': '友人と共有',
                'share_link_generated': '共有リンクが生成されました',
                'share_link_copy': 'リンクをコピー',
                'share_link_copied': 'コピーされました！',
                'scan_qr_code': 'QRコードを読み取って参加',
                'share_expires': 'リンクの有効期限',
                'creator_name': 'あなたの名前（任意）',
                'creator_contact': '連絡先（任意）',
                'enable_watermark': 'ウォーターマークを有効にする',
                'max_responses': '最大回答数',
                'expires_in_days': '有効期限（日）',
                'generate_share_link': '共有リンクを生成',
                'share_success': '回答が送信されました！ご参加いただきありがとうございます。',
                'share_closed': 'この共有は閉じられています',
                'contact_creator': '作成者に連絡',
                'thank_you_participation': 'ご参加いただきありがとうございます！',
                'submit_answers': '回答を送信',
                'please_answer_all_questions': 'すべての質問に回答してください',
                'submitting': '送信中...',
                'share_expired': '共有の期限切れ',
                'share_expired_desc': 'この共有リンクの期限が切れました',
                'response_limit': '回答数上限',
                'response_limit_desc': 'この共有は回答数上限に達しました',
                'load_failed': '読み込み失敗',
                'please_refresh': 'ページを更新してください',
                'create': '作成',
                'already_submitted': '回答は既に送信されています',
                'fill_contact_info': '連絡先情報をまだ入力していない場合は、以下に入力してください。',
                'copy_suffix': ' (コピー)',
                'question_num_prefix': '質問 ',
                'custom_qa': 'カスタムQ&A',
                'share_link_auto_copied': '共有リンク (自動コピー済み)',
                'share_link_hint': 'このリンクを共有して、友達にテストに答えてもらいましょう',
                'link_copied_redirecting': 'リンクがコピーされました。リダイレクト中...',
                'link_copied_short': 'リンクがコピーされました',
                'share_link_title': '共有リンク',
                'name_too_short': '名前は2文字以上必要です',
                'save_test_failed': 'テストの保存に失敗しました',
                'create_share_link_failed': '共有リンクの作成に失敗しました',
                'share_link_not_exist': '共有リンクが存在しないか、期限切れです',
                'share_closed_desc': '作成者がこの共有を閉じました',
                'please_fill_contact': '連絡方法を選択し、連絡先情報を入力してください',
                'error_occurred': 'エラーが発生しました。ページを更新して再試行してください',
                'review_link_invalid': '一時レビューリンクが無効です',
                'review_status_approved': '審査承認済み',
                'review_status_rejected': '審査却下',
                'review_status_pending': '審査中',
                'review_notice_keep_link': 'この一時リンクを保存してください。審査状況の確認と却下後の修正はこのページで行います。',
                'review_notice_approved': '現在の内容は正式共有リンクを生成できます。',
                'review_notice_official_link_label': '正式共有リンク',
                'review_notice_rejected': '却下されました。下部で修正して再提出できます。このページでは回答できません。',
                'review_notice_pending': '審査承認後に正式な回答可能リンクが表示されます。',
                'review_resubmit_button': '審査を再提出',
                'review_fill_all_required': 'タイトル、説明、すべての質問を入力してください',
                'review_resubmit_failed': '再提出に失敗しました',
                'review_resubmit_success': '再審査を提出しました。この一時リンクを保存して進捗を確認してください',
                'review_create_official_link_failed': '正式共有リンクの生成に失敗しました',
                'review_official_link_generated_and_copied': '正式共有リンクを生成してコピーしました',
                'review_official_link_generated': '正式共有リンクを生成しました',
                'review_page_readonly_title': '一時審査ページ（回答不可）',
                'review_create_official_share_button': '正式共有リンクを生成',
                'review_open_official_share_button': '正式共有ページを開く',
                'review_mode_readonly_alert': '一時審査ページでは回答できません'
            }
        },
        
        // 英语
        'en-US': {
            page_title: "BDSM Preference Test - Liam",
            meta_description: "BDSM preference test platform created by Liam, evaluating your SM, SP, Bondage, and other preference indices through scientific questionnaires.",
            test_title_placeholder: "E.g., Our BDSM Preference Test",
            test_desc_placeholder: "Briefly describe the purpose of this test...",
            category_name_placeholder: "Enter category name",
            category_desc_placeholder: "Enter category description",
            test_data_not_loaded: "Test data not loaded, cannot submit",
            qr_load_failed: "QR code failed to load",
            invalid_share_link_text: "Invalid share link",
            input_answer_placeholder: "Please enter your answer...",
            completely_disagree: "Strongly Disagree",
            completely_agree: "Strongly Agree",
            yes: "Yes",
            no: "No",
            already_submitted_msg: "You have already submitted a response",
            fill_contact_info_msg: "If you haven't filled in your contact info yet, you can do so below.",
            submitting: "Submitting...",
            submit_failed: "Submission failed, please try again",
            submit_answers: "Submit Answers",
            error: "Error",
            load_failed: "Load Failed",
            loading_data: "Loading data...",
            test_results: "BDSM Test Results",
            scan_qr_contact: "Scan QR code to contact me (QR in image can be replaced)",
            wechat: "WeChat",
            qq: "QQ",
            telegram: "Telegram",
            export_image_error: "Failed to export image",
            top_preferences: "Your Top 3 Preferences",
            loading: 'Loading...',
            no_data: 'No Data',
            no_saved_tests: 'No saved custom tests',
            difficulty_beginner: 'Beginner',
            difficulty_intermediate: 'Intermediate',
            difficulty_advanced: 'Advanced',
            questions_count: 'questions',
            start_test: 'Start Test',
            edit: 'Edit',
            share_test: 'Share Test',
            delete: 'Delete',
            type_slider: 'Slider (1-10)',
            type_yesno: 'Yes/No',
            type_scale: 'Scale (1-5)',
            fully_disagree: 'Strongly Disagree',
            fully_agree: 'Strongly Agree',
            delete_question: 'Delete Question',
            test_loaded_for_edit: 'Test loaded, please edit and save',
            confirm_delete_test: 'Are you sure you want to delete this test?',
            test_deleted: 'Test deleted',
            please_fill_all_fields: 'Please fill in all required fields',
            preview_in_development: 'Preview feature in development',
            test_title_placeholder: 'E.g., Our BDSM Preference Test',
            test_desc_placeholder: 'Briefly describe the purpose of this test...',
            shared_results_loaded: 'Shared test results loaded',
            save_coloring_success: 'Coloring data saved successfully',
            save_coloring_error: 'Failed to save coloring data',
            reset_coloring_success: 'Coloring data reset successfully',
            reset_coloring_error: 'Failed to reset coloring data',
            unlimited: 'Unlimited',
            '7_days': '7 Days',
            '30_days': '30 Days',
            '90_days': '90 Days',
            '1_year': '1 Year',
            please_input_category_name: 'Please enter category name',
            please_input_category_desc: 'Please enter category description',
            questions_unit: 'questions',
            standard_question_count_label: 'Standard Test Question Count',
            standard_question_count_hint: 'Randomly select 40+ questions each time, more questions mean more accurate results',
            start_standard_test: 'Start Standard Test',
            start_bottle_test: 'Start Bottle Test',
            custom_test_desc: 'Design your own questionnaire for friends or partners to understand each other\'s BDSM preferences',
            test_info: 'Questionnaire Info',
            test_title: 'Questionnaire Title',
            test_description: 'Questionnaire Description',
            questions_list: 'Questions List',
            no_questions_yet: 'No questions yet',
            click_add_question: 'Click button below to add questions',
            add_question: 'Add Question',
            live_preview: 'Live Preview',
            add_questions_preview: 'Add questions to preview',
            share_settings: 'Share Settings',
            max_responses_limit: 'Max Responses',
            expires_after: 'Expires After',
            reset_form: 'Reset Form',
            reset: 'Reset',
            save_and_share: 'Save and Share',
            generate_share_link: 'Generate Share Link',
            my_tests: 'My Tests',
            edit_category: 'Edit Category',
            category_name: 'Category Name',
            category_description: 'Category Description',
            category_color: 'Category Color',
            delete_category: 'Delete Category',
            bdsm_test: 'BDSM Test',
            home: 'Home',
            customize: 'Customize',
            results: 'Results',
            language_selection: 'Select Language',
            explore_your_inner_world: 'Explore Your Inner World',
            intro_description: 'Understand your BDSM preferences through scientific testing methods',
            previous: 'Previous',
            next: 'Next',
            create_custom_test: 'Create Custom Test',
            low_interest_template: 'Low interest in ${name}',
            medium_interest_template: 'Moderate interest in ${name}',
            high_interest_template: 'High interest in ${name}',
            share_test_title: 'Share "${name}"',
            contact_visible_hint: 'Respondents can see this contact info',
            max_responses_label_hint: 'Max responses (0 for unlimited)',
            scan_or_copy_hint: 'Scan QR code or copy link below',
            share_code_label: 'Share Code',
            open_in_new_window: 'Open in new window',
            text_answer_type: 'Text Answer',
            duplicate: 'Duplicate',
            content_not_set: 'Content not set',
            edit_question_title: 'Edit Question',
            question_content_label: 'Question Content',
            answer_type_label: 'Answer Type',
            question_content_required: 'Please enter question content',
            questions: {
                1: { text: "Tolerance for mild pain?", label_min: "None", label_max: "High" },
                2: { text: "Interest in being bound/controlled?", label_min: "None", label_max: "Craving" },
                3: { text: "Like spanking?", label_min: "Hate", label_max: "Love" },
                4: { text: "Roleplay/Power exchange?", label_min: "No interest", label_max: "Excited" },
                5: { text: "Sensory play (ice, feathers)?", label_min: "Dislike", label_max: "Enjoy" },
                6: { text: "Tolerance for medium pain?", label_min: "Unbearable", label_max: "Fine" },
                7: { text: "Interest in bondage gear?", label_min: "Scared", label_max: "Excited" },
                8: { text: "Tools for spanking?", label_min: "Hand only", label_max: "Various" },
                9: { text: "Interest in dominating others?", label_min: "None", label_max: "High" },
                10: { text: "Temperature play?", label_min: "No", label_max: "Yes" },
                11: { text: "Strong pain tolerance?", label_min: "No", label_max: "Try" },
                12: { text: "Long-term bondage?", label_min: "No", label_max: "Hours" },
                13: { text: "Public spanking?", label_min: "No way", label_max: "Attractive" },
                14: { text: "Being totally dominated?", label_min: "Resist", label_max: "Submit" },
                15: { text: "Multi-sensory play?", label_min: "Too much", label_max: "Expect" },
                16: { text: "Verbal humiliation?", label_min: "No", label_max: "Moderate" },
                17: { text: "Strict rules?", label_min: "Resist", label_max: "Excited" },
                18: { text: "Long-term DS relationship?", label_min: "No", label_max: "Desire" },
                19: { text: "Public identity (Sub/Dom)?", label_min: "No", label_max: "Proud" },
                20: { text: "Reward/Punishment system?", label_min: "Ignore", label_max: "Effective" },
                21: { text: "Fetish materials (leather, etc)?", label_min: "None", label_max: "Obsessed" },
                22: { text: "Smell/Touch obsession?", label_min: "No", label_max: "Obvious" },
                23: { text: "Fetish gear attraction?", label_min: "None", label_max: "Strong" },
                24: { text: "Collecting fetish items?", label_min: "No", label_max: "Often" },
                25: { text: "Fetish items necessary?", label_min: "No", label_max: "Yes" },
                26: { text: "Being watched?", label_min: "No", label_max: "Excited" },
                27: { text: "Semi-public exhibition?", label_min: "No", label_max: "Try" },
                28: { text: "Photo/Video sharing?", label_min: "No", label_max: "Safe only" },
                29: { text: "Being rated/liked?", label_min: "None", label_max: "Exciting" },
                30: { text: "Anonymous exhibition?", label_min: "No", label_max: "Try" },
                31: { text: "I especially like being dominated in the bedroom.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                32: { text: "I especially like dominating my partner in the bedroom.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                33: { text: "In intimate life, I like feeling pain and the feedback it brings, such as bruises or tears.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                34: { text: "In intimate life, I like bringing pain to my partner and enjoy the feedback it gives them, such as bruises or tears.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                35: { text: "I do not have any fetishes (leather, latex, stockings, etc.).", label_min: "Strongly disagree", label_max: "Strongly agree" },
                36: { text: "If I can't satisfy all my partner's desires, I would encourage them to find someone else to satisfy them.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                37: { text: "I can submit to my partner at certain times, then dominate them at other times (whether with the same person or another).", label_min: "Strongly disagree", label_max: "Strongly agree" },
                38: { text: "I am willing to try anything new even if I think I might not like it.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                39: { text: "In intimate life, the idea of being moderately tortured is appealing.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                40: { text: "The idea of tormenting someone is appealing.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                41: { text: "In a relationship I naturally take on a nurturing, guiding role, like a parent.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                42: { text: "I want my partner to take on a nurturing, guiding role, like a parent.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                43: { text: "I like being verbally humiliated or called degrading names in intimate life.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                44: { text: "I like verbally humiliating my partner in intimate life.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                45: { text: "I like roleplaying characters with a (large) age difference from my real age.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                46: { text: "In partners, I tend to choose people with a large age gap from me.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                47: { text: "I like my sexual partner to be completely under my control in the bedroom and for me to give them orders.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                48: { text: "I like being completely controlled and ordered around by my partner in the bedroom.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                49: { text: "In intimate life, I often act like an animal (growling, howling, etc.).", label_min: "Strongly disagree", label_max: "Strongly agree" },
                50: { text: "In an ideal relationship, I should have no limits; everything about me should belong to my partner, who decides what is good for me.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                51: { text: "In an ideal relationship, my partner should have no limits; everything about them should belong to me, and I decide what is good for them.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                52: { text: "I want my partner to be fully tied up during intimate activities.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                53: { text: "I want to be fully restrained during intimate life.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                54: { text: "Being completely disrespected during intimate acts is appealing to me.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                55: { text: "Completely disrespecting my partner in private is appealing to me.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                56: { text: "I like being treated as a pet by my partner—kept in a cage, eating from a pet bowl, being petted, etc.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                57: { text: "I like treating my partner as a pet—keeping them in a cage, having them eat from a pet bowl, petting them, etc.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                58: { text: "I like acting like a pet (dog, cat, pony, etc.).", label_min: "Strongly disagree", label_max: "Strongly agree" },
                59: { text: "I like others seeing me naked, especially when they didn't intend to.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                60: { text: "I like seeing others' nudity or sexual activity, especially when they are unaware.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                61: { text: "Speaking playfully or rebelliously to a dominant is one of the pleasures of a submissive.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                62: { text: "I want to serve my partner 24/7 and make it my life's goal.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                63: { text: "I want my partner to submit to me 24/7 and take the responsibility that comes with it.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                64: { text: "I like dressing or acting like a child, or doing childlike activities (coloring books, going to playgrounds, etc.).", label_min: "Strongly disagree", label_max: "Strongly agree" },
                65: { text: "Restraining my partner's body in private (with clothes, ropes, chains, etc.) is appealing to me.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                66: { text: "Being restrained by my partner in private is appealing to me.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                67: { text: "When I try something I don't like, I feel it's no big deal—it's part of exploring my preferences.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                68: { text: "I have many sexual fantasies and am more willing than others like me to try them.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                69: { text: "If I were single, I'd want to join a couple or poly relationship for sexual and/or emotional reasons.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                70: { text: "I enjoy being my partner's household servant, handling chores like cooking and cleaning, and take pride in it.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                71: { text: "I prefer being forced to submit rather than submitting voluntarily.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                72: { text: "I prefer forcing my partner to submit rather than them submitting voluntarily.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                73: { text: "Living with a group of slaves who belong to me and serve me is my ultimate life goal.", label_min: "Strongly disagree", label_max: "Strongly agree" },
                74: { text: "I want to serve (a master) in a formal setting with strict slave training, prescribed postures, and rituals.", label_min: "Strongly disagree", label_max: "Strongly agree" }
            },
            categories: {
                'sm': 'SM Fetish',
                'sp': 'SP Preference',
                'bondage': 'Bondage',
                'roleplay': 'Roleplay',
                'sensory': 'Sensory',
                'psychological': 'Psychological',
                'fetish': 'Fetish',
                'exhibition': 'Exhibition'
            },
            category_descriptions: {
                'sm': 'Pain Tolerance',
                'sp': 'Spanking Tendency',
                'bondage': 'Bondage Preference',
                'roleplay': 'Power Exchange',
                'sensory': 'Sensory Stimulation',
                'psychological': 'Mind Control',
                'fetish': 'Fetish Level',
                'exhibition': 'Exhibitionism Desire'
            },
            subItems: {
                'binta': 'Slap', 'belly_punch': 'Belly Punch', 'kicking': 'Kicking', 'trampling': 'Trampling', 'sitting': 'Sitting/Dogeza', 'human_chair': 'Human Chair', 'body_writing': 'Body Writing', 'biting': 'Biting', 'single_whip': 'Single Whip', 'paddle': 'Paddle', 'boots': 'Boot Licking', 'irama': 'Deep Throat', 'vomit': 'Vomit', 'drinking': 'Cum Swallow', 'restraint': 'Restraint', 'collar': 'Collar', 'bondage': 'Bondage', 'blindfold': 'Blindfold', 'gag': 'Gag', 'nose_hook': 'Nose Hook', 'enema': 'Enema', 'breath_control': 'Breath Control', 'neck_squeeze': 'Choking', 'fainting': 'Choke Out', 'water_torture': 'Water Torture', 'buddhist_chant': 'Chanting', 'urine_drinking': 'Piss Drinking', 'golden_shower': 'Golden Shower', 'electric_collar': 'Shock Collar', 'nipple_electric': 'Nipple Shock', 'stun_gun': 'Stun Gun', 'tacker': 'Stapler', 'needle_play': 'Needle Play', 'human_ashtray': 'Human Ashtray', 'hypnosis': 'Hypnosis', 'enema_advanced': 'Deep Enema', 'scat': 'Scat', 'outdoor_training': 'Outdoor Training', 'abandonment': 'Neglect', 'drug_play': 'Drug Play', 'wheel_torture': 'Wheel Torture', 'fisting': 'Fisting',
                'rope': 'Rope', 'handcuffs': 'Handcuffs', 'chains': 'Chains', 'tape': 'Tape', 'straitjacket': 'Straitjacket', 'spreader_bar': 'Spreader Bar', 'suspension': 'Suspension', 'leash': 'Leash', 'ankle_cuffs': 'Ankle Cuffs', 'arm_binder': 'Arm Binder', 'hogtie': 'Hogtie', 'mummification': 'Mummification', 'cage': 'Cage', 'stocks': 'Stocks', 'vacuum_bed': 'Vacuum Bed', 'sensory_deprivation': 'Sensory Deprivation', 'predicament_bondage': 'Predicament Bondage',
                'hand_spanking': 'Hand Spanking', 'cane': 'Cane', 'whip': 'Whip', 'crop': 'Riding Crop', 'flogger': 'Flogger', 'ruler': 'Ruler', 'leather_belt': 'Leather Belt', 'slipper': 'Slipper', 'hairbrush': 'Hairbrush', 'wooden_spoon': 'Wooden Spoon', 'shoe': 'Shoe Sole', 'flyswatter': 'Flyswatter', 'hanger': 'Hanger', 'corner_time': 'Corner Time', 'position_otk': 'OTK Position', 'position_bent_over': 'Bent-Over Position', 'public_sp': 'Public SP', 'judicial': 'Judicial SP', 'roleplay_sp': 'Roleplay SP', 'fellatio': 'Fellatio', 'drunk': 'Drunk', 'toys': 'Toys', 'uniform': 'Uniform', 'sm': 'SM', 'outdoor_exposure': 'Outdoor Exposure', 'handjob_footjob': 'Handjob/Footjob', 'aphrodisiac': 'Aphrodisiac', 'touch': 'Tentacles/Touch', 'breast_milk': 'Breast Milk', 'swapping': 'Swapping', 'creampie': 'Creampie', 'ntr': 'NTR', 'bukkake': 'Bukkake', 'cosplay': 'Cosplay', 'incontinence': 'Incontinence', 'rape': 'Rape Play', 'gang_rape': 'Gang Rape Play', 'crossdressing': 'Crossdressing', 'breast_sex': 'Paizuri', 'hamehame': 'POV', 'piercing': 'Piercing', 'loli': 'Age Play', 'guro': 'Guro', 'spanking': 'Spanking', 'saliva': 'Saliva', 'sweat': 'Sweat', 'masturbation': 'Masturbation', 'body_hair_odor': 'Body Hair/Odor', 'molester': 'Molester Play', 'verbal_abuse': 'Verbal Abuse',
                'master_slave': 'Master/Slave', 'teacher_student': 'Teacher/Student', 'doctor_patient': 'Doctor/Patient', 'police_criminal': 'Police/Criminal', 'parent_child': 'Parent/Child', 'boss_employee': 'Boss/Employee', 'dom_sub': 'Dom/Sub', 'daddy_little': 'Daddy/Little', 'owner_pet': 'Owner/Pet', 'trainer_trainee': 'Trainer/Trainee', 'captor_captive': 'Captor/Captive', 'royalty_servant': 'Royalty/Servant', 'priest_sinner': 'Priest/Sinner', 'vampire_victim': 'Vampire/Victim', 'alien_human': 'Alien/Human', 'demon_angel': 'Demon/Angel', 'pirate_captive': 'Pirate/Captive', 'knight_princess': 'Knight/Princess',
                'ice': 'Ice', 'wax': 'Wax', 'feather': 'Feather', 'electric': 'Electric', 'heat': 'Heat', 'vibration': 'Vibration', 'pinwheel': 'Pinwheel', 'brush': 'Brush', 'silk': 'Silk', 'fur': 'Fur', 'metal': 'Metal', 'glass': 'Glass', 'oil': 'Oil', 'menthol': 'Menthol', 'capsaicin': 'Capsaicin', 'sound': 'Sound', 'scent': 'Scent', 'texture': 'Texture',
                'humiliation': 'Humiliation', 'mind_control': 'Mind Control', 'degradation': 'Degradation', 'training': 'Training', 'obedience': 'Obedience', 'punishment': 'Punishment', 'reward': 'Reward', 'rules': 'Rules', 'protocol': 'Protocol', 'ritual': 'Ritual', 'worship': 'Worship', 'denial': 'Denial', 'edging': 'Edging', 'orgasm_control': 'Orgasm Control', 'chastity': 'Chastity', 'blackmail': 'Blackmail',
                'feet': 'Feet', 'underwear': 'Underwear', 'stockings': 'Stockings', 'leather': 'Leather', 'latex': 'Latex', 'shoes': 'Shoes', 'boots': 'Boots', 'gloves': 'Gloves', 'corset': 'Corset', 'mask': 'Mask', 'helmet': 'Helmet', 'rubber': 'Rubber', 'pvc': 'PVC', 'satin': 'Satin', 'lace': 'Lace', 'denim': 'Denim',
                'public': 'Public', 'voyeur': 'Voyeur', 'exposure': 'Exposure', 'webcam': 'Webcam', 'photography': 'Photography', 'streaming': 'Streaming', 'outdoor': 'Outdoor', 'window': 'Window', 'balcony': 'Balcony', 'car': 'Car', 'beach': 'Beach', 'forest': 'Forest', 'club': 'Club', 'party': 'Party', 'mirror': 'Mirror', 'video_call': 'Video Call', 'social_media': 'Social Media', 'anonymous': 'Anonymous'
            },
            interpretations: {
                sm: {
                    low: 'You are sensitive to pain and prefer mild experiences',
                    medium: 'You have some tolerance for moderate pain stimulation',
                    high: 'You highly enjoy and accept pain stimulation'
                },
                sp: {
                    low: 'You have little interest in SP, preferring other interactions',
                    medium: 'You have moderate interest and acceptance of SP activities',
                    high: 'You love SP activities; it is one of your key preferences'
                },
                bondage: {
                    low: 'You prefer freedom and dislike being bound',
                    medium: 'You have some interest in light bondage',
                    high: 'You enjoy being bound and the feeling of losing control'
                },
                roleplay: {
                    low: 'You prefer equal relationships and dislike power dynamics',
                    medium: 'You have moderate interest in roleplay and power exchange',
                    high: 'You enjoy roleplay and clear power dynamics'
                },
                sensory: {
                    low: 'You prefer simple experiences and dislike complex stimulation',
                    medium: 'You have moderate interest in various sensory stimulations',
                    high: 'You enjoy rich and diverse sensory experiences'
                },
                psychological: {
                    low: 'You are sensitive to psychological control and prefer equal interaction',
                    medium: 'You have some interest in rules, humiliation, etc',
                    high: 'You highly prefer DS relationships and rituals'
                },
                fetish: {
                    low: 'You are rarely sexually attracted by specific objects',
                    medium: 'Certain materials or objects are moderately attractive to you',
                    high: 'Specific objects are a major source of your excitement'
                },
                exhibition: {
                    low: 'You prefer private interactions and dislike being watched',
                    medium: 'You are open to mild exhibitionism under safe conditions',
                    high: 'Public/semi-public exhibition significantly enhances your excitement'
                }
            },
            common: {
                'slider_hint': 'Drag slider to select preference (1-10), right is stronger',
                'explanation': 'Explanation:',
                'no_subitems': 'No sub-items in this category',
                'explore_your_inner_world': 'Explore Your Inner World',
                'bdsm_test': 'BDSM Test',
                'intro_description': 'Understand your BDSM preferences through scientific testing methods',
                'bdsm_test_platform': 'BDSM Preference Test Platform',
                'start_test': 'Start Test',
                'customize': 'Customize',
                'bottle_management': 'Bottle Management',
                'results': 'Results',
                'home': 'Home',
                'custom': 'Custom',
                'bottle_management_description': 'Here you can create your own bottle categories and sub-items to customize your test experience',
                'test_results': 'BDSM Test Results',
                'export_results': 'Export Results',
                'share_results': 'Share Results',
                'reset_test': 'Reset Test',
                'close': 'Close',
                'save': 'Save',
                'cancel': 'Cancel',
                'add': 'Add',
                'edit': 'Edit',
                'delete': 'Delete',
                'confirm_delete': 'Are you sure you want to delete?',
                'success': 'Success',
                'error': 'Error',
                'warning': 'Warning',
                'info': 'Info',
                'loading': 'Loading...',
                'submit': 'Submit',
                'reset': 'Reset',
                'back': 'Back',
                'next': 'Next',
                'previous': 'Previous',
                'finish': 'Finish',
                'start_specific_test': 'Start Specific Test',
                'start_standard_test': 'Start Standard Test',
                'start_bottle_test': 'Start Bottle Test',
                'create_custom_test': 'Create Custom Test',
                'manage_bottles': 'Manage Bottles',
                'bottle_categories': 'Bottle Categories',
                'subitem_management': 'Subitem Management',
                'bottle_category_management': 'Bottle Category Management',
                'new_category': 'New Category',
                'choose_category': 'Choose Category',
                'new_subitem': 'New Subitem',
                'share_results_image': 'Share Results Image',
                'retake_test': 'Retake Test',
                'contact_us': 'Contact Us',
                'all_rights_reserved': 'All Rights Reserved',
                'adult_content_warning': '🔞 18+ Adult content warning: This content is intended for adults aged 18 and above only. Please treat the results rationally.',
                'enter_question_content': 'Enter Question Content',
                'bottle_name': 'Bottle Name',
                'attribute_description': 'Attribute Description',
                'question_list': 'Question List',
                'save_test': 'Save Test',
                'preview_test': 'Preview Test',
                'input_bottle_name': 'e.g. Dom/Sub Tendency',
                'input_bottle_desc': 'e.g. Dominance and Submission Tendency',
                'delete_category': 'Delete Category',
                'delete_subitem': 'Delete Subitem',
                'category_name': 'Category Name',
                'category_description': 'Category Description',
                'category_color': 'Category Color',
                'category_key': 'Category Key',
                'subitem_name': 'Subitem Name',
                'subitem_key': 'Subitem Key',
                'subitem_description': 'Subitem Description',
                'please_input_subitem_name': 'Please input subitem name',
                'please_input_subitem_key': 'Please input subitem key (alphanumeric and underscore)',
                'please_input_subitem_desc': 'Please input subitem description',
                'please_input_category_name': 'e.g. New Fetish Category',
                'please_input_category_desc': 'e.g. Describe this category',
                'please_input_category_key': 'e.g. new_category (English for system ID)',
                'system_identify_note': 'Use English letters and underscores. Must be unique.',
                'current_score': 'Current Score',
                'suggestion_complete_test': '💡 Suggest completing the test for accurate analysis',
                'subitem_coloring': 'Subitem Coloring',
                'subitem_coloring_instruction': 'Click or drag mini bottles to adjust liquid level (0-100%)',
                'save_coloring': 'Save Coloring',
                'reset_coloring': 'Reset Coloring',
                'test_results_analysis': 'Test Results Analysis',
                'personality_report': 'Your BDSM Personality Report',
                'report_by': 'By',
                'report_author': 'Liam',
                'report_note': 'Note: This test does not collect any personal information.',
                'standard_question_count_label': 'Standard question count',
                'standard_question_count_hint': 'Randomly starts from 40 questions. More questions means more accurate results.',
                'questions_unit': 'Questions',
                'standard_question_min_tip': 'Standard test requires at least 40 questions. Adjusted for you.',
                'standard_question_max_tip': 'Question count exceeds the pool limit. Adjusted for you.',
                'main_traits': 'Main Trait Distribution',
                'main_traits_hint': 'Click a trait to view details',
                'detailed_traits': 'Detailed Trait Composition',
                'detailed_traits_hint': 'Click a trait to view details',
                'possible_plays': 'Potential Interests',
                'possible_plays_hint': 'Click an item to view details',
                'trait_switch': 'Switch (Dual)',
                'trait_s': 'S Trait',
                'trait_m': 'M Trait',
                'trait_dom': 'Dom Trait',
                'trait_sub': 'Sub Trait',
                'show_all': 'Show all',
                'collapse': 'Collapse',
                'share_single_bottle': 'Share One Bottle',
                'share_single_bottle_setting': 'Enable Single Bottle Share',
                'share_single_bottle_title': 'Single Bottle Results',
                'share_single_bottle_hint': 'Only shows this bottle category',
                'share_single_bottle_disabled': 'Single bottle share is disabled',
                'willing_to_contact': 'Willing to leave contact info?',
                'contact_prompt': 'Share your thoughts with the creator or other participants',
                'contact_method_placeholder': 'Select Contact Method',
                'select_contact_method': 'Please select a contact method',
                'contact_info_placeholder': 'Enter your contact info',
                'nickname_placeholder': 'How should we call you',
                'contact_note_placeholder': 'Brief introduction or topic',
                'submit_contact': 'Submit Contact',
                'skip': 'Skip',
                'created_by': 'Created By',
                'original_content': 'Original Content',
                'anonymous_user': 'Anonymous User',
                'copy_link': 'Copy Link',
                'link_copied': 'Link copied to clipboard',
                'copy_failed': 'Copy failed, please copy manually',
                'scan_qr_contact': 'Scan QR Code to Contact Me',
                'wechat': 'WeChat',
                'qq': 'QQ',
                'telegram': 'Telegram',
                'email': 'Email',
                'qr_code': 'QR Code',
                'contact_method': 'Contact Method:',
                'contact_info': 'Contact Info:',
                'nickname': 'Nickname (Optional):',
                'note': 'Note (Optional):',
                'contact_note': 'Note (Optional):',
                'bottle_test_title': 'Bottle Test',
                'what_is_bottle_test': 'What is Bottle Test?',
                'bottle_test_intro_1': 'Bottle Test is an intuitive self-assessment method. By "coloring" (setting acceptance percentage) specific sub-items of each BDSM category, you can understand your preferences in detail.',
                'how_to_take_test': 'How to take the test?',
                'bottle_test_step_1': 'Click any bottle to start testing sub-items for that category',
                'bottle_test_step_2': 'Drag or click mini bottles to adjust liquid level (0-100%)',
                'bottle_test_step_3': 'Percentage represents your acceptance or interest level for that sub-item',
                'bottle_test_step_4': 'Remember to save your coloring results when done',
                'diff_from_standard': 'Difference from Standard Test',
                'bottle_test_intro_2': 'Standard Test evaluates overall tendencies via questionnaire, while Bottle Test allows you to score specific activities and preferences directly for a more personalized and detailed result.',
                'top_preferences': 'Top 3 Preferences',
                'invalid_share_link': 'Invalid share link format',
                'loading_bottle_details': 'Loading bottle details...',
                'click_bottle_to_start': 'Click any bottle to start coloring test!',
                'no_data': 'No data',
                // New additions
                'low_match': 'Low Match',
                'medium_match': 'Medium Match',
                'high_match': 'High Match',
                'preview_in_development': 'Preview function in development...',
                'no_custom_categories': 'No custom categories',
                'click_to_add_category': 'Click "New Category" to create your first one',
                'subitem_count': 'Subitem Count',
                'type_label': 'Type',
                'type_default': 'Default',
                'type_custom': 'Custom',
                'default_subitem': 'Default Subitem',
                'no_subitems_in_category': 'No subitems',
                'click_to_add_subitem': 'Click "New Subitem" to add to this category',
                'please_select_category': 'Please select a category',
                'please_fill_all_fields': 'Please fill all required fields',
                'invalid_key_format': 'Key must be alphanumeric with underscores',
                'key_exists': 'Key already exists, please use another one',
                'category_created': 'Category created successfully!',
                'cannot_add_to_default': 'Cannot add to default category, please choose a custom one',
                'subitem_created': 'Subitem created successfully!',
                'default_category_readonly': 'Default category cannot be edited.',
                'category_not_found': 'Category not found',
                'category_updated': 'Category updated successfully!',
                'confirm_delete_category_long': 'Are you sure? This will delete the category and all subitems irreversibly.',
                'category_deleted': 'Category deleted successfully!',
                'subitem_not_found': 'Subitem not found',
                'subitem_updated': 'Subitem updated successfully!',
                'confirm_delete_subitem': 'Are you sure? This cannot be undone.',
                'subitem_deleted': 'Subitem deleted successfully!',
                'default_subitem_readonly': 'Default subitem cannot be edited.',
                'view': 'View',
                'save_coloring_success': 'Coloring data saved',
                'save_coloring_error': 'Save failed, please try again',
                'reset_coloring_success': 'Sub-item coloring reset',
                'reset_coloring_error': 'Reset failed, please try again',
                'contact_success': 'Contact info submitted successfully!',
                'contact_error': 'Submission failed, please try again',
                'contact_warning': 'Please fill in contact info',
                'skip_contact_success': 'Contact submission skipped',
                'sharing_generating_translations': 'Generating multi-language translations...',
                'sharing_at_least_one_question': 'Please add at least one question',
                'sharing_saved_success': 'Custom test saved successfully!',
                'sharing_saved_error': 'Save failed, please try again',
                'confirm_delete_test': 'Are you sure you want to delete this test?',
                'test_deleted': 'Test deleted',
                'shared_results_loaded': 'Shared results loaded',
                'export_image_error': 'Failed to export result image, please try again',
                'add_question': 'Add Question',
                // Share feature
                'share_test': 'Share Test',
                'share_to_friends': 'Share with Friends',
                'share_link_generated': 'Share link generated',
                'share_link_copy': 'Copy Link',
                'share_link_copied': 'Copied!',
                'scan_qr_code': 'Scan QR code to participate',
                'share_expires': 'Link expires',
                'creator_name': 'Your Name (optional)',
                'creator_contact': 'Contact Info (optional)',
                'enable_watermark': 'Enable watermark protection',
                'max_responses': 'Max responses',
                'expires_in_days': 'Expires in (days)',
                'generate_share_link': 'Generate Share Link',
                'share_success': 'Response submitted successfully! Thank you for participating.',
                'share_closed': 'This share has been closed',
                'contact_creator': 'Contact Creator',
                'thank_you_participation': 'Thank you for participating!',
                'submit_answers': 'Submit Answers',
                'please_answer_all_questions': 'Please answer all questions',
                'submitting': 'Submitting...',
                'share_expired': 'Share Expired',
                'share_expired_desc': 'This share link has expired',
                'response_limit': 'Response Limit Reached',
                'response_limit_desc': 'This share has reached the maximum response limit',
                'load_failed': 'Load Failed',
                'please_refresh': 'Please refresh the page',
                'create': 'created',
                'already_submitted': 'You have already submitted your answer',
                'fill_contact_info': 'If you haven\'t filled in your contact info, you can do so below.',
                'copied': 'Copied!',
                'question_count_suffix': ' questions',
                'input_question_placeholder': 'Enter your question...',
                'confirm_delete_question': 'Are you sure you want to delete this question?',
                'confirm_reset_form': 'Are you sure you want to reset the form? All entered content will be lost.',
                'meta_author': 'Liam',
                'copy_suffix': ' (Copy)',
                'question_num_prefix': 'Question ',
                'custom_qa': 'Custom Q&A',
                'share_link_auto_copied': 'Share Link (Auto Copied)',
                'share_link_hint': 'Share this link to let friends take your test',
                'link_copied_redirecting': 'Link copied, redirecting...',
                'link_copied_short': 'Link copied',
                'share_link_title': 'Share Link',
                'name_too_short': 'Name must be at least 2 characters',
                'save_test_failed': 'Failed to save test',
                'create_share_link_failed': 'Failed to create share link',
                'share_link_not_exist': 'Share link does not exist or has expired',
                'share_closed_desc': 'Creator has closed this share',
                'please_fill_contact': 'Please select contact method and fill in contact info',
                'error_occurred': 'Error occurred, please refresh and try again',
                'review_link_invalid': 'Invalid review link',
                'review_status_approved': 'Approved',
                'review_status_rejected': 'Rejected',
                'review_status_pending': 'Under review',
                'review_notice_keep_link': 'Please save this temporary link. Review status tracking and rejected edits are handled on this page.',
                'review_notice_approved': 'This content can now generate an official share link.',
                'review_notice_official_link_label': 'Official share link',
                'review_notice_rejected': 'Rejected. You can edit below and resubmit for review. This page does not accept answers.',
                'review_notice_pending': 'After approval, an official answerable share link will be shown.',
                'review_resubmit_button': 'Resubmit for review',
                'review_fill_all_required': 'Please complete title, description, and all questions',
                'review_resubmit_failed': 'Resubmission failed',
                'review_resubmit_success': 'Resubmitted for review. Keep this temporary link to track status',
                'review_create_official_link_failed': 'Failed to generate official share link',
                'review_official_link_generated_and_copied': 'Official share link generated and copied',
                'review_official_link_generated': 'Official share link generated',
                'review_page_readonly_title': 'Temporary review page (answering disabled)',
                'review_create_official_share_button': 'Generate official share link',
                'review_open_official_share_button': 'Open official share page',
                'review_mode_readonly_alert': 'Answers are not allowed on the temporary review page'
            }
        },
    },
    
    qualityMode: 'off',
    qualityReport: null,
    _missingKeyRecord: new Set(),
    _runtimeAutoFilledKeys: new Set(),
    _aiFallbackCache: new Map(),
    _aiFallbackInFlight: new Set(),

    isAdminPage() {
        if (typeof window === 'undefined' || !window.location) {
            return false;
        }
        return /\/admin-[^/]+\.html$/i.test(window.location.pathname || '');
    },

    getTranslationValue(langCode, key, context = 'common') {
        const lang = this.translations[langCode];
        if (!lang || !key) {
            return null;
        }

        if (lang[context] && Object.prototype.hasOwnProperty.call(lang[context], key)) {
            return lang[context][key];
        }

        if (context !== 'common' && lang.common && Object.prototype.hasOwnProperty.call(lang.common, key)) {
            return lang.common[key];
        }

        if (Object.prototype.hasOwnProperty.call(lang, key)) {
            return lang[key];
        }

        if (lang.subItems && Object.prototype.hasOwnProperty.call(lang.subItems, key)) {
            return lang.subItems[key];
        }

        if (lang.categories && Object.prototype.hasOwnProperty.call(lang.categories, key)) {
            return lang.categories[key];
        }

        if (key.includes('.')) {
            const parts = key.split('.');
            let current = lang;
            for (let i = 0; i < parts.length; i += 1) {
                if (current && Object.prototype.hasOwnProperty.call(current, parts[i])) {
                    current = current[parts[i]];
                } else {
                    current = null;
                    break;
                }
            }
            if (current !== null && current !== undefined) {
                return current;
            }
        }

        return null;
    },

    writeTranslationValue(langCode, key, value, context = 'common') {
        if (!langCode || !key || value === undefined || value === null) {
            return;
        }

        if (!this.translations[langCode]) {
            this.translations[langCode] = {};
        }

        const lang = this.translations[langCode];
        if (key.includes('.')) {
            const parts = key.split('.');
            let current = lang;
            for (let i = 0; i < parts.length - 1; i += 1) {
                if (!current[parts[i]] || typeof current[parts[i]] !== 'object') {
                    current[parts[i]] = {};
                }
                current = current[parts[i]];
            }
            current[parts[parts.length - 1]] = value;
            return;
        }

        if (!lang[context] || typeof lang[context] !== 'object') {
            lang[context] = {};
        }
        lang[context][key] = value;
    },

    deepCloneTranslationValue(value) {
        if (Array.isArray(value)) {
            return value.map((item) => this.deepCloneTranslationValue(item));
        }
        if (value && typeof value === 'object') {
            const cloned = {};
            Object.keys(value).forEach((key) => {
                cloned[key] = this.deepCloneTranslationValue(value[key]);
            });
            return cloned;
        }
        return value;
    },

    syncMissingTranslations(baseNode, targetNode) {
        if (!baseNode || typeof baseNode !== 'object' || !targetNode || typeof targetNode !== 'object') {
            return 0;
        }

        let filledCount = 0;
        Object.keys(baseNode).forEach((key) => {
            const baseValue = baseNode[key];
            const hasKey = Object.prototype.hasOwnProperty.call(targetNode, key);

            if (!hasKey || targetNode[key] === undefined || targetNode[key] === null) {
                targetNode[key] = this.deepCloneTranslationValue(baseValue);
                filledCount += 1;
                return;
            }

            if (baseValue && typeof baseValue === 'object' && !Array.isArray(baseValue)) {
                if (!targetNode[key] || typeof targetNode[key] !== 'object' || Array.isArray(targetNode[key])) {
                    targetNode[key] = {};
                    filledCount += 1;
                }
                filledCount += this.syncMissingTranslations(baseValue, targetNode[key]);
            }
        });

        return filledCount;
    },

    ensureLanguageCompleteness(langCode, baseLangCode = 'zh-CN') {
        if (!langCode || langCode === baseLangCode) {
            return 0;
        }

        const baseLanguage = this.translations[baseLangCode];
        if (!baseLanguage || typeof baseLanguage !== 'object') {
            return 0;
        }

        if (!this.translations[langCode] || typeof this.translations[langCode] !== 'object') {
            this.translations[langCode] = {};
        }

        return this.syncMissingTranslations(baseLanguage, this.translations[langCode]);
    },

    syncAllLanguagesFromBase(baseLangCode = 'zh-CN') {
        let totalFilled = 0;
        this.languages.forEach((language) => {
            totalFilled += this.ensureLanguageCompleteness(language.code, baseLangCode);
        });
        return totalFilled;
    },

    configureQualityMode() {
        if (this.isAdminPage()) {
            this.qualityMode = 'off';
            this.qualityReport = null;
            return;
        }

        let mode = 'off';
        if (typeof window !== 'undefined') {
            const searchParams = new URLSearchParams(window.location.search || '');
            mode = (searchParams.get('i18nQuality') || localStorage.getItem('bdsm_i18n_quality_mode') || 'off').toLowerCase();
        }
        const allowedModes = new Set(['off', 'audit', 'repair', 'full']);
        this.qualityMode = allowedModes.has(mode) ? mode : 'off';
    },

    shouldAuditTranslations() {
        return this.qualityMode === 'audit' || this.qualityMode === 'full';
    },

    shouldRepairTranslations() {
        return this.qualityMode === 'repair' || this.qualityMode === 'full';
    },

    async requestAiFallbackTranslations(texts = [], targetLang = this.currentLanguage) {
        if (!Array.isArray(texts) || texts.length === 0) {
            return {};
        }
        if (!targetLang || targetLang === 'zh-CN' || this.isAdminPage()) {
            return {};
        }

        const normalized = [];
        const seen = new Set();
        texts.forEach((text) => {
            const value = String(text || '').trim();
            if (!value || value.length > 120) {
                return;
            }
            const cacheKey = `${targetLang}|${value}`;
            if (this._aiFallbackCache.has(cacheKey)) {
                return;
            }
            if (this._aiFallbackInFlight.has(cacheKey)) {
                return;
            }
            if (seen.has(value)) {
                return;
            }
            seen.add(value);
            normalized.push(value);
            this._aiFallbackInFlight.add(cacheKey);
        });

        if (normalized.length === 0) {
            return {};
        }

        try {
            const response = await fetch('/api/tests/translate/fallback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    targetLang,
                    texts: normalized
                })
            });
            if (!response.ok) {
                return {};
            }
            const payload = await response.json();
            const translations = payload && payload.translations && typeof payload.translations === 'object'
                ? payload.translations
                : {};
            Object.entries(translations).forEach(([sourceText, translatedText]) => {
                const source = String(sourceText || '').trim();
                const translated = String(translatedText || '').trim();
                if (!source || !translated) {
                    return;
                }
                this._aiFallbackCache.set(`${targetLang}|${source}`, translated);
            });
            return translations;
        } catch (error) {
            return {};
        } finally {
            normalized.forEach((text) => {
                this._aiFallbackInFlight.delete(`${targetLang}|${text}`);
            });
        }
    },

    async applyAiFallbackToTextElements(textElements, currentTranslations) {
        if (!Array.isArray(textElements) || this.currentLanguage === 'zh-CN' || this.isAdminPage()) {
            return;
        }

        const candidates = [];
        textElements.forEach((element) => {
            if (element.hasAttribute('data-i18n')) {
                return;
            }
            if (element.classList.contains('bottle-liquid') ||
                element.classList.contains('bottle') ||
                element.id === 'languageSelect') {
                return;
            }

            const sourceText = String(element.dataset.originalText || element.textContent || '').trim();
            if (!sourceText) {
                return;
            }

            const hasLocalTranslation =
                (currentTranslations.common && currentTranslations.common[sourceText]) ||
                (currentTranslations.categories && currentTranslations.categories[sourceText]) ||
                (currentTranslations.subItems && currentTranslations.subItems[sourceText]);
            if (hasLocalTranslation) {
                return;
            }
            candidates.push({ element, sourceText });
        });

        if (candidates.length === 0) {
            return;
        }

        const sourceTexts = candidates.map((item) => item.sourceText);
        await this.requestAiFallbackTranslations(sourceTexts, this.currentLanguage);

        candidates.forEach(({ element, sourceText }) => {
            const translated = this._aiFallbackCache.get(`${this.currentLanguage}|${sourceText}`);
            if (!translated || translated === sourceText) {
                return;
            }
            if (!element.dataset.originalText) {
                element.dataset.originalText = sourceText;
            }
            element.textContent = translated;
            this.writeTranslationValue(this.currentLanguage, sourceText, translated, 'common');
        });
    },

    repairCurrentLanguageMissingKey(key, context = 'common', fallbackValue = null, source = 'runtime') {
        if (!this.currentLanguage || this.currentLanguage === 'zh-CN') {
            return;
        }

        const resolvedFallback = fallbackValue || this.getTranslationValue('zh-CN', key, context);
        if (!resolvedFallback || typeof resolvedFallback !== 'string') {
            return;
        }

        this.writeTranslationValue(this.currentLanguage, key, resolvedFallback, context);
        this._runtimeAutoFilledKeys.add(`${this.currentLanguage}:${context}:${key}:${source}`);
    },

    collectI18nElementsMissingKeys() {
        const missing = [];
        const pushMissing = (key, context, sourceType) => {
            if (!key) {
                return;
            }
            const cacheKey = `${this.currentLanguage}:${context}:${sourceType}:${key}`;
            if (this._missingKeyRecord.has(cacheKey)) {
                return;
            }
            this._missingKeyRecord.add(cacheKey);
            missing.push({ key, context, sourceType });
        };

        document.querySelectorAll('[data-i18n]').forEach((element) => {
            const key = element.getAttribute('data-i18n');
            if (!key) {
                return;
            }
            const existing = this.getTranslationValue(this.currentLanguage, key, 'common');
            if (existing === null || existing === undefined) {
                pushMissing(key, 'common', 'data-i18n');
            }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
            const key = element.getAttribute('data-i18n-placeholder');
            if (!key) {
                return;
            }
            const existing = this.getTranslationValue(this.currentLanguage, key, 'common');
            if (existing === null || existing === undefined) {
                pushMissing(key, 'common', 'data-i18n-placeholder');
            }
        });

        return missing;
    },

    runQualityInspection(options = {}) {
        if (this.isAdminPage()) {
            this.qualityReport = {
                mode: this.qualityMode,
                page: window.location.pathname,
                language: 'zh-CN',
                skipped: true,
                reason: 'admin-page'
            };
            return this.qualityReport;
        }

        const shouldRepair = options.repair === true || this.shouldRepairTranslations();
        const missingEntries = this.collectI18nElementsMissingKeys();
        if (shouldRepair && this.currentLanguage !== 'zh-CN') {
            missingEntries.forEach((entry) => {
                this.repairCurrentLanguageMissingKey(entry.key, entry.context, null, entry.sourceType);
            });
        }

        this.qualityReport = {
            mode: this.qualityMode,
            page: window.location.pathname,
            language: this.currentLanguage,
            scannedAt: new Date().toISOString(),
            missingCount: missingEntries.length,
            missingEntries,
            autoFilledCount: this._runtimeAutoFilledKeys.size
        };
        return this.qualityReport;
    },

    // 设置当前语言
    setLanguage(langCode) {
        console.log('i18n.setLanguage called with:', langCode);
        
        if (this.translations[langCode]) {
            this.currentLanguage = langCode;
            localStorage.setItem('bdsm_test_language', langCode);
            this.applyLanguage();
            return true;
        } else {
            console.error('ERROR: Language', langCode, 'is not supported!');
            return false;
        }
    },
    
    // 获取翻译
    t(key, context = 'common') {
        const translation = this.getTranslationValue(this.currentLanguage, key, context);
        if (translation !== null && translation !== undefined) {
            return translation;
        }

        const zhFallback = this.getTranslationValue('zh-CN', key, context);
        if (this.currentLanguage !== 'zh-CN' && zhFallback !== null && zhFallback !== undefined) {
            if (this.shouldRepairTranslations()) {
                this.repairCurrentLanguageMissingKey(key, context, zhFallback, 't');
            }
            return zhFallback;
        }

        return key;
    },
    
    // 兼容 script.js 中的调用
    translate(key, context) {
        return this.t(key, context);
    },
    
    // 获取子项目翻译
    tSubItem(key) {
        return this.t(key, 'subItems');
    },
    
    // 获取类别翻译
    tCategory(key) {
        return this.t(key, 'categories');
    },
    
    // 保存原始文本（用于基于文本的翻译回退）
    saveOriginalTexts() {
        if (this._originalTextsSaved) return;
        
        const elements = document.querySelectorAll('*');
        elements.forEach(el => {
            // 跳过脚本、样式等
            if (['SCRIPT', 'STYLE', 'HTML', 'HEAD', 'META', 'LINK', 'TITLE'].includes(el.tagName)) return;
            // 跳过没有文本子节点的元素（避免破坏结构）
            if (!Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())) return;
            
            // 只有当元素没有子元素或者只有文本子元素时才保存，防止破坏复杂结构
            if (el.children.length === 0) {
                 // 保存原始文本到 dataset，如果还没有的话
                if (!el.dataset.originalText) {
                    el.dataset.originalText = el.textContent.trim();
                }
            }
        });
        this._originalTextsSaved = true;
    },

    // 应用语言到DOM
    applyLanguage() {
        console.log('Applying language:', this.currentLanguage);

        const currentTranslations = this.translations[this.currentLanguage];
        if (!currentTranslations) return;
        document.documentElement.lang = this.currentLanguage;
        
        // 0. Update page title and meta description
        if (currentTranslations.page_title) {
            document.title = currentTranslations.page_title;
        }
        if (currentTranslations.meta_description) {
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc) {
                metaDesc.setAttribute('content', currentTranslations.meta_description);
            }
        }
        
        // 1. 优先处理带有 data-i18n 属性的元素
        const i18nElements = document.querySelectorAll('[data-i18n]');
        i18nElements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.t(key);
            
            if (translation && translation !== key) {
                if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                    element.setAttribute('placeholder', translation);
                } else {
                    element.textContent = translation;
                }
            }
        });
        
        // 2. 更新输入框占位符 (如果设置了 data-i18n-placeholder)
        const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
        placeholderElements.forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const translation = this.t(key);
            if (translation && translation !== key) {
                element.setAttribute('placeholder', translation);
            }
        });
        
        // 3. 兼容旧的文本匹配逻辑 (Fallback)
        // 遍历所有元素，尝试匹配文本内容
        // 注意：这只对初始加载有效，切换一次语言后文本变了就失效了，所以强烈建议使用 data-i18n
        const textElements = document.querySelectorAll(
            'h1, h2, h3, h4, h5, h6, p, span, div, button, a, label, option, li, td, th'
        );
        
        textElements.forEach(element => {
            // 跳过已通过 data-i18n 处理的元素
            if (element.hasAttribute('data-i18n')) return;
            
            // 跳过特定不需要翻译的元素
            if (element.classList.contains('bottle-liquid') || 
                element.classList.contains('bottle') ||
                element.id === 'languageSelect') {
                return;
            }
            
            // 获取文本：优先使用保存的原始文本，否则使用当前文本
            const textToTranslate = element.dataset.originalText || element.textContent.trim();
            if (!textToTranslate) return;
            
            // 尝试翻译
            // 倒序查找：因为当前可能是任意语言，我们不知道原始 key 是什么。
            // 但如果有了 dataset.originalText (假设它是中文 key)，我们可以尝试直接作为 key 查找
            let translation = null;
            
            // 策略 A: 假设 textToTranslate 就是 key (中文)
            if (currentTranslations.common[textToTranslate]) {
                translation = currentTranslations.common[textToTranslate];
            } else if (currentTranslations.categories[textToTranslate]) {
                translation = currentTranslations.categories[textToTranslate];
            } else if (currentTranslations.subItems[textToTranslate]) {
                translation = currentTranslations.subItems[textToTranslate];
            }
            
            if (translation) {
                // 保存原始文本以便下次切换
                if (!element.dataset.originalText) {
                    element.dataset.originalText = textToTranslate;
                }
                element.textContent = translation;
            }
        });

        void this.applyAiFallbackToTextElements(Array.from(textElements), currentTranslations);
        
        // 4. 更新页面标题
        document.title = (this.t('bdsm_test') || 'BDSM 测试') + ' - ' + 
                        (this.t('explore_your_inner_world') || '探索你的内心世界');

        if (this.shouldAuditTranslations() || this.shouldRepairTranslations()) {
            this.runQualityInspection({ repair: this.shouldRepairTranslations() });
        }
    },
    
    // 初始化语言
    init() {
        this.configureQualityMode();
        this.syncAllLanguagesFromBase('zh-CN');

        // 保存页面加载时的原始文本，作为基准
        this.saveOriginalTexts();
        
        const savedLanguage = localStorage.getItem('bdsm_test_language');
        if (savedLanguage && this.translations[savedLanguage]) {
            this.currentLanguage = savedLanguage;
        } else {
            const browserLanguage = navigator.language || navigator.userLanguage;
            // 特殊处理繁体中文
            if (browserLanguage === 'zh-TW' || browserLanguage === 'zh-HK') {
                this.currentLanguage = 'zh-TW';
            } else {
                const matchingLang = this.languages.find(lang => browserLanguage.startsWith(lang.code.split('-')[0]));
                if (matchingLang) {
                    this.currentLanguage = matchingLang.code;
                }
            }
        }
        
        this.applyLanguage();
    }
};

// 初始化多语言支持
document.addEventListener('DOMContentLoaded', () => {
    i18n.init();
});

// 暴露到全局
window.i18n = i18n;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = i18n;
}
