
// 标准测试问题配置
const StandardQuestions = [
    { id: 1, category: "sm", type: "slider", min: 1, max: 10, labels: ["完全不能接受", "非常喜欢"], text: "你对轻度疼痛刺激的接受程度如何？" },
    { id: 2, category: "bondage", type: "slider", min: 1, max: 10, labels: ["毫无兴趣", "极度渴望"], text: "你对被束缚控制的兴趣程度？" },
    { id: 3, category: "sp", type: "slider", min: 1, max: 10, labels: ["完全排斥", "非常喜欢"], text: "你对打屁股类活动的喜好程度？" },
    { id: 4, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["不感兴趣", "极度兴奋"], text: "你对角色扮演和权力交换的兴趣？" },
    { id: 5, category: "sensory", type: "slider", min: 1, max: 10, labels: ["不喜欢", "非常享受"], text: "你对感官刺激（冰块、羽毛等）的喜好？" },
    { id: 6, category: "sm", type: "slider", min: 1, max: 10, labels: ["无法承受", "完全可以"], text: "你对中等强度疼痛的承受能力？" },
    { id: 7, category: "bondage", type: "slider", min: 1, max: 10, labels: ["害怕恐惧", "充满期待"], text: "你对使用道具进行束缚的兴趣？" },
    { id: 8, category: "sp", type: "slider", min: 1, max: 10, labels: ["只能接受手", "各种工具都可以"], text: "你对在SP活动中使用不同工具的接受度？" },
    { id: 9, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不想", "非常渴望"], text: "你对主导他人的兴趣程度？" },
    { id: 10, category: "sensory", type: "slider", min: 1, max: 10, labels: ["不能接受", "非常喜欢"], text: "你对温度刺激（蜡烛、冰块）的喜好？" },
    { id: 11, category: "sm", type: "slider", min: 1, max: 10, labels: ["绝对不行", "可以尝试"], text: "你对强烈疼痛刺激的态度？" },
    { id: 12, category: "bondage", type: "slider", min: 1, max: 10, labels: ["几分钟都不行", "几小时都可以"], text: "你对长时间束缚的接受程度？" },
    { id: 13, category: "sp", type: "slider", min: 1, max: 10, labels: ["绝对不可以", "很有吸引力"], text: "你对公开场合进行SP活动的想法？" },
    { id: 14, category: "psychological", type: "slider", min: 1, max: 10, labels: ["非常抗拒", "完全服从"], text: "你对被他人完全支配的感受？" },
    { id: 15, category: "sensory", type: "slider", min: 1, max: 10, labels: ["太过刺激", "非常期待"], text: "你对多种感官刺激同时进行的兴趣？" },
    { id: 16, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不能接受", "可以适度尝试"], text: "你对语言羞辱或心理压制的接受度？" },
    { id: 17, category: "psychological", type: "slider", min: 1, max: 10, labels: ["非常抗拒", "有点兴奋"], text: "你对被制定严格规则并服从的感受？" },
    { id: 18, category: "psychological", type: "slider", min: 1, max: 10, labels: ["不感兴趣", "非常向往"], text: "你对长期的精神支配关系的兴趣？" },
    { id: 19, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["不愿意", "愿意并自豪"], text: "你对公开承认身份（如Sub/Dom）的想法？" },
    { id: 20, category: "psychological", type: "slider", min: 1, max: 10, labels: ["不在意", "非常在意且有效"], text: "你对评价与奖惩体系的敏感程度？" },
    { id: 21, category: "fetish", type: "slider", min: 1, max: 10, labels: ["无感觉", "非常迷恋"], text: "你对特定材质（皮革、丝袜等）的偏好？" },
    { id: 22, category: "fetish", type: "slider", min: 1, max: 10, labels: ["没有", "很明显"], text: "你对气味、触感等物理特性有执着吗？" },
    { id: 23, category: "fetish", type: "slider", min: 1, max: 10, labels: ["几乎没有", "非常强烈"], text: "你对特定服饰/道具的性吸引力？" },
    { id: 24, category: "fetish", type: "slider", min: 1, max: 10, labels: ["不会", "经常会"], text: "你会主动收集或准备偏好物品吗？" },
    { id: 25, category: "fetish", type: "slider", min: 1, max: 10, labels: ["完全不是", "往往是"], text: "偏好物品是否是必须条件？" },
    { id: 26, category: "exhibition", type: "slider", min: 1, max: 10, labels: ["不兴奋", "非常兴奋"], text: "你对被观看或公开展示的兴奋度？" },
    { id: 27, category: "exhibition", type: "slider", min: 1, max: 10, labels: ["不愿意", "愿意尝试"], text: "你愿意在半公开环境参与轻度展示吗？" },
    { id: 28, category: "exhibition", type: "slider", min: 1, max: 10, labels: ["不接受", "可在安全范围内"], text: "你对拍照或录制并分享的接受度？" },
    { id: 29, category: "exhibition", type: "slider", min: 1, max: 10, labels: ["无感觉", "很刺激"], text: "你对被评价或点赞的刺激程度？" },
    { id: 30, category: "exhibition", type: "slider", min: 1, max: 10, labels: ["仍不愿意", "愿意尝试"], text: "你在保证安全匿名的前提下展示意愿？" },
    { id: 31, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我尤其喜欢在卧室里被支配。" },
    { id: 32, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我尤其喜欢在卧室里支配我的伴侣。" },
    { id: 33, category: "sm", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在私密生活中，我喜欢感受疼痛，并且喜欢着疼痛给自己带来的反馈，如淤青，眼泪等等。" },
    { id: 34, category: "sm", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在私密生活中，我喜欢给我的伴侣带来疼痛，并且喜欢看疼痛给TA带来反馈，如淤青，眼泪等等。" },
    { id: 35, category: "fetish", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我没有任何恋物癖（皮革，乳胶，丝袜等等）。", reverse: true },
    { id: 36, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "如果我不能满足自己伴侣的所有欲望，我会鼓励TA去找别人来满足TA。" },
    { id: 37, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我可以在某一时间段内臣服于我的伴侣，然后在另一个时候支配TA（无论是对同一个人或者另一个人）。" },
    { id: 38, category: "sensory", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我愿意尝试任何新鲜事物，即使我觉得自己可能不喜欢。" },
    { id: 39, category: "sm", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在私密生活中，被适度折磨的想法是很吸引人的。" },
    { id: 40, category: "sm", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "折磨某人的想法是很吸引人的。" },
    { id: 41, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我会自然而然地在一段关系中承担培育，引导的责任，成为像父母一样的角色。" },
    { id: 42, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我希望我的伴侣在一段关系中承担培育，引导的责任，成为像父母一样的角色。" },
    { id: 43, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢在私密生活中被语言羞辱或者被叫羞辱性的称呼。" },
    { id: 44, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢在私密生活中用语言羞辱我的伴侣。" },
    { id: 45, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢扮演和我真实年龄有（较大）区别的角色。" },
    { id: 46, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在伴侣方面,我倾向于选择和我有很大年龄差距的人。" },
    { id: 47, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢我的性伴侣在卧室里完完全全由我掌管，并且对TA发号施令。" },
    { id: 48, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢在卧室里被我的性伴侣完完全全掌控，并且对我发号施令。" },
    { id: 49, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在私密生活中，我经常表现出动物的行为（咆哮，嚎叫等）。" },
    { id: 50, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在理想的关系中，我应当没有什么下限，我的一切应当属于我的伴侣，由TA来决定什么是对我好的。" },
    { id: 51, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在理想的关系中，伴侣应当没有什么下限，ta的一切应当属于我，由我来决定什么是对ta好的。" },
    { id: 52, category: "bondage", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我希望发生亲密行为的时候，我的伴侣是完全被捆绑住的。" },
    { id: 53, category: "bondage", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我想在亲密生活时完全被束缚住。" },
    { id: 54, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在亲密行为期间完全不被尊重对我来说有吸引力。" },
    { id: 55, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在二人世界里完全不尊重我的伴侣对我来说很有吸引力。" },
    { id: 56, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢被伴侣当成宠物，被关在笼子里，用宠物专用的碗吃饭，被抚摸等。" },
    { id: 57, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢把伴侣当成宠物，把TA关在笼子里，给TA用宠物专用的碗吃饭，抚摸TA等。" },
    { id: 58, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢表现得像一个宠物（狗，猫，小马驹等）。" },
    { id: 59, category: "exhibition", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢让别人看到我的裸体，甚至（尤其）是在他们没有打算去这么做的时候。" },
    { id: 60, category: "exhibition", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢看别人的裸体或性行为，甚至（尤其）是在他们不知情的情况下。" },
    { id: 61, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "用顽皮或者反抗的方式来和支配者对话是臣服者的乐趣之一。" },
    { id: 62, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我想每周7天，每天24小时不间断地服务我的伴侣，并把它当作我一生的目标。" },
    { id: 63, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我想要我的伴侣每周7天，每天24小时不间断地向我臣服，并愿意承担相应的责任。" },
    { id: 64, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我喜欢穿着或表现得像小孩子一样，或做适合小孩子的事情，如给绘画书上色或去游乐场。" },
    { id: 65, category: "bondage", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在二人世界里（用衣服，绳子，链条等）限制我伴侣的身体对我来说有吸引力。" },
    { id: 66, category: "bondage", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "在二人世界里被我的伴侣（用衣服，绳子，链条等）限制身体对我来说很有吸引力。" },
    { id: 67, category: "sensory", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "当我尝试了自己并不喜欢的事情之后，我觉得这没什么大不了的，这是探寻自己喜好的必经之路。" },
    { id: 68, category: "sensory", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我有很多性幻想，并且比其他和我一样有一些性怪癖的人更乐于尝试。" },
    { id: 69, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "如果我是单身，我出于性关系和/或情感目的，想加入一对情侣或多人关系。" },
    { id: 70, category: "roleplay", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我享受成为我的伴侣的家庭佣人，操持所有家务，如烹饪，清洁等，并以此为骄傲。" },
    { id: 71, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "比起主动地臣服，我更喜欢被迫臣服。" },
    { id: 72, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "比起TA主动地臣服，我更喜欢强迫我的伴侣臣服。" },
    { id: 73, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "和一群属于我，服务于我的奴隶生活在一起是我人生的终极目标。" },
    { id: 74, category: "psychological", type: "slider", min: 1, max: 10, labels: ["完全不同意", "完全同意"], text: "我想在一个正式的环境中（为主人）服务，并且有严格的奴隶训练，规定好的身体姿势和仪式等。" },
    {
        id: 75,
        category: "sp",
        type: "slider",
        min: 1,
        max: 10,
        labels: ["完全不同意", "完全同意"],
        text: {
            "zh-CN": "我喜欢马鞭或藤条带来的刺痛感。",
            "en-US": "I enjoy the sting of a crop or cane.",
            "ja-JP": "私は鞭や籐の鞭による刺すような痛みが好きです。",
            "zh-TW": "我喜歡馬鞭或藤條帶來的刺痛感。"
        }
    },
    {
        id: 76,
        category: "sp",
        type: "slider",
        min: 1,
        max: 10,
        labels: ["完全不同意", "完全同意"],
        text: {
            "zh-CN": "在伴侣皮肤上留下痕迹让我兴奋。",
            "en-US": "Leaving marks on my partner's skin excites me.",
            "ja-JP": "パートナーの肌に跡を残すことに興奮します。",
            "zh-TW": "在伴侶皮膚上留下痕跡讓我興奮。"
        }
    },
    {
        id: 77,
        category: "sensory",
        type: "slider",
        min: 1,
        max: 10,
        labels: ["完全不同意", "完全同意"],
        text: {
            "zh-CN": "我享受被剥夺感官输入（如戴眼罩耳塞）的感觉。",
            "en-US": "I enjoy being deprived of sensory input (e.g., blindfolds, earplugs).",
            "ja-JP": "感覚入力を奪われる（目隠しや耳栓など）ことを楽しみます。",
            "zh-TW": "我享受被剝奪感官輸入（如戴眼罩耳塞）的感覺。"
        }
    },
    {
        id: 78,
        category: "sensory",
        type: "slider",
        min: 1,
        max: 10,
        labels: ["完全不同意", "完全同意"],
        text: {
            "zh-CN": "鞭打或撞击的声音会增加我的性唤起。",
            "en-US": "The sound of a whip or impact adds to my arousal.",
            "ja-JP": "鞭や衝撃の音は私の興奮を高めます。",
            "zh-TW": "鞭打或撞擊的聲音會增加我的性喚起。"
        }
    },
    {
        id: 79,
        category: "fetish",
        type: "slider",
        min: 1,
        max: 10,
        labels: ["完全不同意", "完全同意"],
        text: {
            "zh-CN": "我对医疗玩法或诊所场景感到兴奋。",
            "en-US": "I am aroused by medical play or clinical settings.",
            "ja-JP": "医療プレイやクリニックの環境に興奮します。",
            "zh-TW": "我對醫療玩法或診所場景感到興奮。"
        }
    },
    {
        id: 80,
        category: "fetish",
        type: "slider",
        min: 1,
        max: 10,
        labels: ["完全不同意", "完全同意"],
        text: {
            "zh-CN": "我喜欢被当作物体或家具对待（物化）。",
            "en-US": "I enjoy being treated as an object or piece of furniture (objectification).",
            "ja-JP": "物や家具として扱われる（客体化）のが好きです。",
            "zh-TW": "我喜歡被當作物體或傢俱對待（物化）。"
        }
    }
];

// 瓶子类型配置
const BottleTypes = {
    sm: { 
        name: "SM 性癖", 
        description: "疼痛接受度", 
        color: "#dc2626", 
        interpretations: { low: "SM Low", medium: "SM Medium", high: "SM High" } 
    },
    sp: { 
        name: "SP 喜好", 
        description: "打屁股偏好", 
        color: "#7c3aed", 
        interpretations: { low: "SP Low", medium: "SP Medium", high: "SP High" } 
    },
    bondage: { 
        name: "束缚", 
        description: "束缚控制度", 
        color: "#059669", 
        interpretations: { low: "Bondage Low", medium: "Bondage Medium", high: "Bondage High" } 
    },
    roleplay: { 
        name: "角色扮演", 
        description: "权力交换", 
        color: "#ea580c", 
        interpretations: { low: "RP Low", medium: "RP Medium", high: "RP High" } 
    },
    sensory: { 
        name: "感官刺激", 
        description: "感官体验度", 
        color: "#7c2d12", 
        interpretations: { low: "Sensory Low", medium: "Sensory Medium", high: "Sensory High" } 
    },
    psychological: { 
        name: "心理控制", 
        description: "精神支配与服从", 
        color: "#8b5cf6", 
        interpretations: { low: "Psych Low", medium: "Psych Medium", high: "Psych High" } 
    },
    fetish: { 
        name: "恋物癖", 
        description: "特定物品偏好", 
        color: "#f97316", 
        interpretations: { low: "Fetish Low", medium: "Fetish Medium", high: "Fetish High" } 
    },
    exhibition: { 
        name: "展示癖", 
        description: "展示兴奋度", 
        color: "#06b6d4", 
        interpretations: { low: "Exhib Low", medium: "Exhib Medium", high: "Exhib High" } 
    }
};

const BottleSubItems = {
    sm: [
        { key: 'binta' }, { key: 'belly_punch' }, { key: 'kicking' }, { key: 'trampling' }, { key: 'sitting' }, { key: 'human_chair' }, { key: 'body_writing' }, { key: 'biting' }, { key: 'single_whip' }, { key: 'paddle' }, { key: 'boots' }, { key: 'irama' }, { key: 'vomit' }, { key: 'drinking' }, { key: 'restraint' }, { key: 'collar' }, { key: 'bondage' }, { key: 'blindfold' }, { key: 'gag' }, { key: 'nose_hook' }, { key: 'enema' }, { key: 'breath_control' }, { key: 'neck_squeeze' }, { key: 'fainting' }, { key: 'water_torture' }, { key: 'buddhist_chant' }, { key: 'urine_drinking' }, { key: 'golden_shower' }, { key: 'electric_collar' }, { key: 'nipple_electric' }, { key: 'stun_gun' }, { key: 'tacker' }, { key: 'needle_play' }, { key: 'human_ashtray' }, { key: 'hypnosis' }, { key: 'enema_advanced' }, { key: 'scat' }, { key: 'outdoor_training' }, { key: 'abandonment' }, { key: 'drug_play' }, { key: 'wheel_torture' }, { key: 'fisting' }
    ],
    sp: [
        { key: 'hand_spanking' }, { key: 'paddle' }, { key: 'cane' }, { key: 'whip' }, { key: 'crop' }, { key: 'flogger' }, { key: 'ruler' }, { key: 'leather_belt' }, { key: 'slipper' }, { key: 'hairbrush' }, { key: 'wooden_spoon' }, { key: 'shoe' }, { key: 'flyswatter' }, { key: 'hanger' }, { key: 'corner_time' }, { key: 'position_otk' }, { key: 'position_bent_over' }, { key: 'public_sp' }, { key: 'judicial' }, { key: 'roleplay_sp' }
    ],
    bondage: [
        { key: 'rope' }, { key: 'handcuffs' }, { key: 'chains' }, { key: 'tape' }, { key: 'straitjacket' }, { key: 'spreader_bar' }, { key: 'suspension' }, { key: 'blindfold' }, { key: 'gag' }, { key: 'collar' }, { key: 'leash' }, { key: 'ankle_cuffs' }, { key: 'arm_binder' }, { key: 'hogtie' }, { key: 'mummification' }, { key: 'cage' }, { key: 'stocks' }, { key: 'vacuum_bed' }, { key: 'sensory_deprivation' }, { key: 'predicament_bondage' }
    ],
    roleplay: [
        { key: 'master_slave' }, { key: 'teacher_student' }, { key: 'doctor_patient' }, { key: 'police_criminal' }, { key: 'parent_child' }, { key: 'boss_employee' }, { key: 'dom_sub' }, { key: 'daddy_little' }, { key: 'owner_pet' }, { key: 'trainer_trainee' }, { key: 'captor_captive' }, { key: 'royalty_servant' }, { key: 'priest_sinner' }, { key: 'vampire_victim' }, { key: 'alien_human' }, { key: 'demon_angel' }, { key: 'pirate_captive' }, { key: 'knight_princess' }
    ],
    sensory: [
        { key: 'ice' }, { key: 'wax' }, { key: 'feather' }, { key: 'electric' }, { key: 'heat' }, { key: 'vibration' }, { key: 'pinwheel' }, { key: 'brush' }, { key: 'silk' }, { key: 'fur' }, { key: 'metal' }, { key: 'glass' }, { key: 'oil' }, { key: 'menthol' }, { key: 'capsaicin' }, { key: 'sound' }, { key: 'scent' }, { key: 'texture' }
    ],
    psychological: [
        { key: 'humiliation' }, { key: 'verbal_abuse' }, { key: 'mind_control' }, { key: 'hypnosis' }, { key: 'degradation' }, { key: 'training' }, { key: 'obedience' }, { key: 'punishment' }, { key: 'reward' }, { key: 'rules' }, { key: 'protocol' }, { key: 'ritual' }, { key: 'worship' }, { key: 'denial' }, { key: 'edging' }, { key: 'orgasm_control' }, { key: 'chastity' }, { key: 'blackmail' }
    ],
    fetish: [
        { key: 'feet' }, { key: 'underwear' }, { key: 'stockings' }, { key: 'leather' }, { key: 'latex' }, { key: 'uniform' }, { key: 'shoes' }, { key: 'boots' }, { key: 'gloves' }, { key: 'corset' }, { key: 'mask' }, { key: 'helmet' }, { key: 'rubber' }, { key: 'pvc' }, { key: 'silk' }, { key: 'satin' }, { key: 'lace' }, { key: 'denim' }
    ],
    exhibition: [
        { key: 'public' }, { key: 'voyeur' }, { key: 'exposure' }, { key: 'webcam' }, { key: 'photography' }, { key: 'streaming' }, { key: 'outdoor' }, { key: 'window' }, { key: 'balcony' }, { key: 'car' }, { key: 'beach' }, { key: 'forest' }, { key: 'club' }, { key: 'party' }, { key: 'mirror' }, { key: 'video_call' }, { key: 'social_media' }, { key: 'anonymous' }
    ]
};

module.exports = {
    StandardQuestions,
    BottleTypes,
    BottleSubItems
};
