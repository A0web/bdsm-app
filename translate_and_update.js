const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'bdsm_test.db');
const db = new sqlite3.Database(dbPath);

const questions = JSON.parse(fs.readFileSync('questions_to_translate.json', 'utf8'));

function stripLanguagePrefix(text) {
    if (typeof text !== 'string') {
        return '';
    }
    return text.replace(/^\s*\[[a-zA-Z-]+\]\s*/, '').trim();
}

function detectLanguageKey(text) {
    if (!text) {
        return 'en-US';
    }
    if (/[\u3040-\u30ff\u31f0-\u31ff]/.test(text)) {
        return 'ja-JP';
    }
    if (/[\u4e00-\u9fff]/.test(text)) {
        return 'zh-CN';
    }
    return 'en-US';
}

function getTranslations(sourceText) {
    const normalizedText = stripLanguagePrefix(sourceText);
    const t = {
        "zh-CN": "",
        "zh-TW": "",
        "en-US": "",
        "ja-JP": ""
    };

    if (!normalizedText) {
        return t;
    }

    const map = {
        "我对被绳索束缚感到兴奋": {
            "zh-TW": "我對被繩索束縛感到興奮",
            "en-US": "I am excited by being bound with ropes.",
            "ja-JP": "縄で縛られることに興奮を覚える。"
        },
        "我喜欢被手铐或镣铐限制行动": {
            "zh-TW": "我喜歡被手銬或鐐銬限制行動",
            "en-US": "I like being restricted by handcuffs or shackles.",
            "ja-JP": "手錠や足枷で動きを制限されるのが好きだ。"
        },
        "被束缚带紧紧包裹让我有安全感": {
            "zh-TW": "被束縛帶緊緊包裹讓我有安全感",
            "en-US": "Being tightly wrapped in bondage tape gives me a sense of security.",
            "ja-JP": "ボンデージテープできつく巻かれると安心感がある。"
        },
        "眼罩蒙住眼睛增加了我的兴奋感": {
            "zh-TW": "眼罩蒙住眼睛增加了我的興奮感",
            "en-US": "Being blindfolded increases my excitement.",
            "ja-JP": "目隠しをされると興奮が高まる。"
        },
        "口球让我无法说话的感觉很刺激": {
            "zh-TW": "口球讓我無法說話的感覺很刺激",
            "en-US": "The feeling of being unable to speak due to a gag is stimulating.",
            "ja-JP": "猿轡で話せなくなる感覚が刺激的だ。"
        },
        "我喜欢被训练和指导": {
            "zh-TW": "我喜歡被訓練和指導",
            "en-US": "I like being trained and instructed.",
            "ja-JP": "訓練や指導を受けるのが好きだ。"
        },
        "接受惩罚让我感到满足": {
            "zh-TW": "接受懲罰讓我感到滿足",
            "en-US": "Receiving punishment makes me feel satisfied.",
            "ja-JP": "罰を受けることに満足感を感じる。"
        },
        "得到奖励时我会更加努力": {
            "zh-TW": "得到獎勵時我會更加努力",
            "en-US": "I work harder when I receive rewards.",
            "ja-JP": "褒美をもらえるともっと努力する。"
        },
        "遵循严格的规则让我安心": {
            "zh-TW": "遵循嚴格的規則讓我安心",
            "en-US": "Following strict rules makes me feel at ease.",
            "ja-JP": "厳しいルールに従うと安心する。"
        },
        "参加调教仪式让我兴奋": {
            "zh-TW": "參加調教儀式讓我興奮",
            "en-US": "Participating in training rituals excites me.",
            "ja-JP": "調教の儀式に参加するのは興奮する。"
        },
        "我喜欢下达命令和控制他人": {
            "zh-TW": "我喜歡下達命令和控制他人",
            "en-US": "I enjoy giving orders and controlling others.",
            "ja-JP": "命令を下し、他人を支配するのが好きだ。"
        },
        "做决定和指导他人让我有成就感": {
            "zh-TW": "做決定和指導他人讓我有成就感",
            "en-US": "Making decisions and guiding others gives me a sense of achievement.",
            "ja-JP": "決断を下し、他人を導くことに達成感を感じる。"
        },
        "掌控局面的感觉很棒": {
            "zh-TW": "掌控局面的感覺很棒",
            "en-US": "The feeling of being in control is great.",
            "ja-JP": "状況を掌握している感覚は素晴らしい。"
        },
        "我的意见被重视很重要": {
            "zh-TW": "我的意見被重視很重要",
            "en-US": "It is important that my opinions are valued.",
            "ja-JP": "自分の意見が尊重されることは重要だ。"
        },
        "领导和管理他人是我的强项": {
            "zh-TW": "領導和管理他人是我的強項",
            "en-US": "Leading and managing others is my strength.",
            "ja-JP": "他人を指導し管理するのが得意だ。"
        },
        "我愿意听从他人的指示": {
            "zh-TW": "我願意聽從他人的指示",
            "en-US": "I am willing to follow others' instructions.",
            "ja-JP": "他人の指示に従うのはやぶさかではない。"
        },
        "顺从让我感到安全和放松": {
            "zh-TW": "順從讓我感到安全和放鬆",
            "en-US": "Submission makes me feel safe and relaxed.",
            "ja-JP": "服従することで安心し、リラックスできる。"
        },
        "为他人服务让我快乐": {
            "zh-TW": "為他人服務讓我快樂",
            "en-US": "Serving others makes me happy.",
            "ja-JP": "他人に尽くすことに喜びを感じる。"
        },
        "被人照顾和保护我很享受": {
            "zh-TW": "被人照顧和保護我很享受",
            "en-US": "I enjoy being taken care of and protected.",
            "ja-JP": "世話を焼かれ、守られるのが好きだ。"
        },
        "按照要求行事让我满足": {
            "zh-TW": "按照要求行事讓我滿足",
            "en-US": "Doing as requested gives me satisfaction.",
            "ja-JP": "要求通りに行動することに満足感を覚える。"
        },
        "轻微的疼痛让我兴奋": {
            "zh-TW": "輕微的疼痛讓我興奮",
            "en-US": "Slight pain excites me.",
            "ja-JP": "軽い痛みには興奮する。"
        },
        "中等强度的疼痛我能接受": {
            "zh-TW": "中等強度的疼痛我能接受",
            "en-US": "I can accept moderate pain.",
            "ja-JP": "中程度の痛みなら受け入れられる。"
        },
        "强烈的疼痛挑战我的极限": {
            "zh-TW": "強烈的疼痛挑戰我的極限",
            "en-US": "Intense pain challenges my limits.",
            "ja-JP": "激しい痛みは私の限界を試す。"
        },
        "针刺和鞭打造成的疼痛很刺激": {
            "zh-TW": "針刺和鞭打造成的疼痛很刺激",
            "en-US": "Pain from needles and whipping is stimulating.",
            "ja-JP": "針や鞭による痛みは刺激的だ。"
        },
        "疼痛带来的快感让我着迷": {
            "zh-TW": "疼痛帶來的快感讓我著迷",
            "en-US": "I am fascinated by the pleasure brought by pain.",
            "ja-JP": "痛みがもたらす快感に魅了されている。"
        },
        "被言语羞辱让我兴奋": {
            "zh-TW": "被言語羞辱讓我興奮",
            "en-US": "Verbal humiliation excites me.",
            "ja-JP": "言葉で辱められると興奮する。"
        },
        "身体上的羞辱增加了刺激感": {
            "zh-TW": "身體上的羞辱增加了刺激感",
            "en-US": "Physical humiliation adds to the stimulation.",
            "ja-JP": "身体的な屈辱は刺激を増幅させる。"
        },
        "在公众场合被羞辱很刺激": {
            "zh-TW": "在公眾場合被羞辱很刺激",
            "en-US": "Being humiliated in public is stimulating.",
            "ja-JP": "公衆の面前で恥をかかされるのは刺激的だ。"
        },
        "私下的羞辱让我更有安全感": {
            "zh-TW": "私下的羞辱讓我更有安全感",
            "en-US": "Private humiliation makes me feel safer.",
            "ja-JP": "プライベートな屈辱の方が安心感がある。"
        },
        "适度的羞辱是我喜欢的": {
            "zh-TW": "適度的羞辱是我喜歡的",
            "en-US": "I like moderate humiliation.",
            "ja-JP": "適度な屈辱は好みだ。"
        },
        "丝袜和高跟鞋让我着迷": {
            "zh-TW": "絲襪和高跟鞋讓我著迷",
            "en-US": "Stockings and high heels fascinate me.",
            "ja-JP": "ストッキングとハイヒールには目がない。"
        },
        "内衣和睡衣很有吸引力": {
            "zh-TW": "內衣和睡衣很有吸引力",
            "en-US": "Lingerie and sleepwear are very attractive.",
            "ja-JP": "ランジェリーや寝間着はとても魅力的だ。"
        },
        "制服和工作服让我兴奋": {
            "zh-TW": "制服和工作服讓我興奮",
            "en-US": "Uniforms and workwear excite me.",
            "ja-JP": "制服や作業着に興奮する。"
        },
        "皮革和橡胶制品很性感": {
            "zh-TW": "皮革和橡膠製品很性感",
            "en-US": "Leather and rubber items are very sexy.",
            "ja-JP": "レザーやラバー製品はとてもセクシーだ。"
        },
        "特定材质的触感让我愉悦": {
            "zh-TW": "特定材質的觸感讓我愉悅",
            "en-US": "The touch of specific materials pleases me.",
            "ja-JP": "特定の素材の肌触りが心地よい。"
        },
        "扮演主人/奴隶的角色很有趣": {
            "zh-TW": "扮演主人/奴隸的角色很有趣",
            "en-US": "Roleplaying as master/slave is fun.",
            "ja-JP": "主人/奴隷のロールプレイは楽しい。"
        },
        "师生关系的角色扮演让我兴奋": {
            "zh-TW": "師生關係的角色扮演讓我興奮",
            "en-US": "Teacher/student roleplay excites me.",
            "ja-JP": "教師と生徒のロールプレイに興奮する。"
        },
        "医生和病人的场景很有意思": {
            "zh-TW": "醫生和病人的場景很有意思",
            "en-US": "Doctor/patient scenes are interesting.",
            "ja-JP": "医者と患者のシチュエーションは面白い。"
        },
        "警察和犯人的情节很刺激": {
            "zh-TW": "警察和犯人的情節很刺激",
            "en-US": "Police/criminal plots are stimulating.",
            "ja-JP": "警官と犯罪者の筋書きは刺激的だ。"
        },
        "各种幻想角色扮演都很吸引我": {
            "zh-TW": "各種幻想角色扮演都很吸引我",
            "en-US": "Various fantasy roleplays attract me.",
            "ja-JP": "様々なファンタジーロールプレイに惹かれる。"
        },
        "在二人世界里限制我的伴侣（绳子、镣铐）让我很感兴趣。": {
            "zh-TW": "在二人世界裡限制我的伴侶（繩子、鐐銬）讓我很感興趣。",
            "en-US": "I am interested in restraining my partner (ropes, shackles) in private.",
            "ja-JP": "二人きりの時にパートナーを拘束する（縄、手錠など）ことに興味がある。"
        },
        "如果我是单身，我会很乐于加入一个单身配对的俱乐部。": {
            "zh-TW": "如果我是單身，我會很樂於加入一個單身配對的俱樂部。",
            "en-US": "If I were single, I would be happy to join a singles matchmaking club.",
            "ja-JP": "もし独身なら、独身者向けのマッチングクラブに喜んで参加するだろう。"
        },
        "折磨某人的想法是很吸引人的。": {
            "zh-TW": "折磨某人的想法是很吸引人的。",
            "en-US": "The idea of torturing someone is appealing.",
            "ja-JP": "誰かを苦しめるという考えには魅力がある。"
        },
        "在性生活里，我喜欢辱骂或者侮辱我的伴侣。": {
            "zh-TW": "在性生活裡，我喜歡辱罵或者侮辱我的伴侶。",
            "en-US": "In my sex life, I like to verbally abuse or insult my partner.",
            "ja-JP": "セックスの際、パートナーを罵倒したり侮辱したりするのが好きだ。"
        },
        "我愿意去认识各种奇奇怪怪的人。": {
            "zh-TW": "我願意去認識各種奇奇怪怪的人。",
            "en-US": "I am willing to meet all kinds of strange people.",
            "ja-JP": "変わった人たちと知り合うのはやぶさかではない。"
        },
        "我享受并且喜欢成为某人的家庭佣人，为TA打理各种生活事务。": {
            "zh-TW": "我享受並且喜歡成為某人的家庭傭人，為TA打理各種生活事務。",
            "en-US": "I enjoy and like being someone's domestic servant, managing their daily affairs.",
            "ja-JP": "誰かの家事使用人となり、身の回りの世話をすることに喜びと楽しみを感じる。"
        },
        "在性伴侣方面，我倾向于选择和我有很大年龄差距的人。": {
            "zh-TW": "在性伴侶方面，我傾向於選擇和我有很大年齡差距的人。",
            "en-US": "Regarding sexual partners, I tend to choose people with a large age gap from me.",
            "ja-JP": "性的パートナーに関しては、自分と年齢が大きく離れている人を選ぶ傾向がある。"
        },
        "在性生活中被限制身体行动（绳子、镣铐）对我来说非常有吸引力。": {
            "zh-TW": "在性生活中被限制身體行動（繩子、鐐銬）對我來說非常有吸引力。",
            "en-US": "Being physically restrained (ropes, shackles) during sex is very attractive to me.",
            "ja-JP": "セックス中に身体の自由を奪われる（縄、手錠など）ことは、私にとって非常に魅力的だ。"
        },
        "我幻想过把伴侣关在一个笼子里，给TA食物以及爱抚。": {
            "zh-TW": "我幻想過把伴侶關在一個籠子裡，給TA食物以及愛撫。",
            "en-US": "I have fantasized about locking my partner in a cage and giving them food and affection.",
            "ja-JP": "パートナーを檻に閉じ込め、食事や愛情を与えることを夢想したことがある。"
        },
        "我喜欢欣赏别人的裸体和大尺度行为，尤其是在别人不知情的情况下。": {
            "zh-TW": "我喜歡欣賞別人的裸體和大尺度行為，尤其是在別人不知情的情況下。",
            "en-US": "I like watching others' nudity and explicit acts, especially without their knowledge.",
            "ja-JP": "他人の裸や過激な行為を見るのが好きだ。特に相手が気づいていない場合はなおさらだ。"
        },
        "我享受自己表现得像个动物（猫、狗）。": {
            "zh-TW": "我享受自己表現得像個動物（貓、狗）。",
            "en-US": "I enjoy acting like an animal (cat, dog).",
            "ja-JP": "動物（犬や猫）のように振る舞うことを楽しんでいる。"
        },
        "我喜欢被控制，尤其是在卧室里。": {
            "zh-TW": "我喜歡被控制，尤其是在臥室裡。",
            "en-US": "I like being controlled, especially in the bedroom.",
            "ja-JP": "支配されるのが好きだ。特に寝室では。"
        },
        "我希望我的伴侣24小时不间断地向我臣服，并愿意承担相应的责任。": {
            "zh-TW": "我希望我的伴侶24小時不間斷地向我臣服，並願意承擔相應的責任。",
            "en-US": "I want my partner to submit to me 24/7 and be willing to take on the corresponding responsibilities.",
            "ja-JP": "パートナーには24時間体制で私に服従し、それ相応の責任を負うことを望んでいる。"
        },
        "我无法一直保持支配或者被支配的欲望，我有时会在其中来回切换。": {
            "zh-TW": "我無法一直保持支配或者被支配的慾望，我有時會在其中來回切換。",
            "en-US": "I cannot maintain the desire to dominate or be dominated all the time; sometimes I switch between them.",
            "ja-JP": "支配したい、あるいは支配されたいという欲求を常に持ち続けることはできず、その間を行き来することがある。"
        },
        "我喜欢看到伴侣眼中的恐惧，并享受给他们带来痛苦的过程。": {
            "zh-TW": "我喜歡看到伴侶眼中的恐懼，並享受給他們帶來痛苦的過程。",
            "en-US": "I like seeing fear in my partner's eyes and enjoy the process of inflicting pain on them.",
            "ja-JP": "パートナーの目に宿る恐怖を見るのが好きだし、苦痛を与える過程を楽しんでいる。"
        },
        "我愿意放弃现在所有的生活，去接受理想中的SM的生活。": {
            "zh-TW": "我願意放棄現在所有的生活，去接受理想中的SM的生活。",
            "en-US": "I am willing to give up my current life to accept my ideal SM life.",
            "ja-JP": "理想のSMライフを手に入れるためなら、今の生活をすべて捨てても構わない。"
        },
        "How would you feel about a little biting in the bedroom?": {
            "zh-TW": "你對在臥室裡稍微咬一下這件事感覺如何？",
            "en-US": "How would you feel about a little biting in the bedroom?",
            "ja-JP": "寝室で少し噛まれることについて、どう感じますか？"
        },
        "In your own sexual fantasies, which role do you usually play?": {
            "zh-TW": "在你自己的性幻想裡，你通常扮演什麼角色？",
            "en-US": "In your own sexual fantasies, which role do you usually play?",
            "ja-JP": "あなた自身の性的な空想の中で、普段はどの役割を演じますか？"
        },
        "Have you ever fantasized about using toys in the bedroom?": {
            "zh-TW": "你是否曾幻想過在臥室裡使用玩具？",
            "en-US": "Have you ever fantasized about using toys in the bedroom?",
            "ja-JP": "寝室でおもちゃを使うことを想像したことはありますか？"
        },
        "Have you ever fantasized about hooking up with more than 1 person at a time?": {
            "zh-TW": "你是否曾幻想過同時與超過 1 個人發生關係？",
            "en-US": "Have you ever fantasized about hooking up with more than 1 person at a time?",
            "ja-JP": "同時に複数の相手と関係を持つことを想像したことはありますか？"
        },
        "Do you find the idea of being tied up, or tying someone up, appealing?": {
            "zh-TW": "你會覺得被綁起來，或把他人綁起來這個想法很有吸引力嗎？",
            "en-US": "Do you find the idea of being tied up, or tying someone up, appealing?",
            "ja-JP": "縛られること、または誰かを縛ることに魅力を感じますか？"
        },
        "Would you ever want to hook up with someone while you were blindfolded?": {
            "zh-TW": "你會想在蒙眼的情況下與他人發生關係嗎？",
            "en-US": "Would you ever want to hook up with someone while you were blindfolded?",
            "ja-JP": "目隠しをした状態で誰かと関係を持ってみたいと思いますか？"
        },
        "How willing are you to try new things in the bedroom?": {
            "zh-TW": "你在臥室裡嘗試新事物的意願有多高？",
            "en-US": "How willing are you to try new things in the bedroom?",
            "ja-JP": "寝室で新しいことを試す意欲はどのくらいありますか？"
        },
        "Have you ever fantasized about roleplaying in the bedroom? (Role play is when you play a character, like a nurse or a cop, while you’re hooking up with someone.)": {
            "zh-TW": "你是否曾幻想過在臥室裡角色扮演？（角色扮演是指在親密行為時扮演某個角色，例如護士或警察。）",
            "en-US": "Have you ever fantasized about roleplaying in the bedroom? (Role play is when you play a character, like a nurse or a cop, while you’re hooking up with someone.)",
            "ja-JP": "寝室でのロールプレイを想像したことはありますか？（ロールプレイとは、親密な行為の際に看護師や警官などの役になりきることです。）"
        },
        "Have you ever fantasized about hooking up with someone in the great outdoors?": {
            "zh-TW": "你是否曾幻想過在戶外與他人發生關係？",
            "en-US": "Have you ever fantasized about hooking up with someone in the great outdoors?",
            "ja-JP": "屋外で誰かと関係を持つことを想像したことはありますか？"
        },
        "What do you think about more: romance or physical intimacy?": {
            "zh-TW": "你更常在意的是浪漫，還是身體親密？",
            "en-US": "What do you think about more: romance or physical intimacy?",
            "ja-JP": "あなたがより重視するのは、ロマンスと身体的な親密さのどちらですか？"
        },
        "When you think about hooking up, what's usually the vibe?": {
            "zh-TW": "當你想到親密接觸時，通常是什麼樣的氛圍？",
            "en-US": "When you think about hooking up, what's usually the vibe?",
            "ja-JP": "親密な関係を思い浮かべるとき、普段どんな雰囲気をイメージしますか？"
        },
        "Would you ever send ~spicy~ messages to someone you’re into?": {
            "zh-TW": "你會不會傳一些偏曖昧或火辣的訊息給你有好感的人？",
            "en-US": "Would you ever send ~spicy~ messages to someone you’re into?",
            "ja-JP": "気になる相手に、少し刺激的なメッセージを送ることはありますか？"
        },
        "Did you like this quiz?": {
            "zh-TW": "你喜歡這份測驗嗎？",
            "en-US": "Did you like this quiz?",
            "ja-JP": "このクイズは気に入りましたか？"
        },
        "What is BDSM?": {
            "zh-TW": "什麼是 BDSM？",
            "en-US": "What is BDSM?",
            "ja-JP": "BDSM とは何ですか？"
        },
        "What is kink?": {
            "zh-TW": "什麼是 kink？",
            "en-US": "What is kink?",
            "ja-JP": "kink とは何ですか？"
        },
        "Is BDSM problematic?": {
            "zh-TW": "BDSM 會有問題嗎？",
            "en-US": "Is BDSM problematic?",
            "ja-JP": "BDSM には問題がありますか？"
        },
        "How do you participate in BDSM safely?": {
            "zh-TW": "要如何安全地參與 BDSM？",
            "en-US": "How do you participate in BDSM safely?",
            "ja-JP": "BDSM に安全に参加するにはどうすればよいですか？"
        },
        "How can you have safer sex?": {
            "zh-TW": "如何進行更安全的性行為？",
            "en-US": "How can you have safer sex?",
            "ja-JP": "より安全なセックスを行うにはどうすればよいですか？"
        },
        "Want to learn more?": {
            "zh-TW": "想了解更多嗎？",
            "en-US": "Want to learn more?",
            "ja-JP": "もっと知りたいですか？"
        },
        "BDSM Test: What's Your Kink Rating?": {
            "zh-TW": "BDSM 測試：你的癖好指數是多少？",
            "en-US": "BDSM Test: What's Your Kink Rating?",
            "ja-JP": "BDSMテスト：あなたのキンク度は？"
        },
        "BDSM Test: What’s My Kink Rating?": {
            "zh-TW": "BDSM 測試：我的癖好指數是多少？",
            "en-US": "BDSM Test: What’s My Kink Rating?",
            "ja-JP": "BDSMテスト：私のキンク度は？"
        },
        "No account yet?": {
            "zh-TW": "還沒有帳號嗎？",
            "en-US": "No account yet?",
            "ja-JP": "まだアカウントをお持ちではありませんか？"
        },
        "Ever wondered how spicy you are compared to the people around you? Are your thoughts wilder than everyone else’s? Or are you as innocent as an angel?": {
            "zh-CN": "你是否好奇自己和身边的人相比有多火辣？你的想法比其他人更大胆吗？还是你像天使一样纯真？",
            "zh-TW": "你是否好奇自己和身邊的人相比有多火辣？你的想法比其他人更大膽嗎？還是你像天使一樣純真？",
            "en-US": "Ever wondered how spicy you are compared to the people around you? Are your thoughts wilder than everyone else’s? Or are you as innocent as an angel?",
            "ja-JP": "周りの人と比べて自分がどれくらい刺激的か気になったことはありますか？あなたの考えは他の人より大胆ですか？それとも天使のように無垢ですか？"
        }
    };

    const translation = map[normalizedText];
    if (translation) {
        t["zh-CN"] = translation["zh-CN"] || normalizedText;
        t["zh-TW"] = translation["zh-TW"];
        t["en-US"] = translation["en-US"];
        t["ja-JP"] = translation["ja-JP"];
    } else {
        const languageKey = detectLanguageKey(normalizedText);
        t[languageKey] = normalizedText;
        if (languageKey === 'zh-CN') {
            t["zh-TW"] = normalizedText;
        }
    }
    return t;
}

function replaceWithMap(text, map) {
    if (!text) {
        return '';
    }
    return Array.from(text).map(char => map[char] || char).join('');
}

const traditionalToSimplifiedMap = {
    '對': '对', '與': '与', '為': '为', '這': '这', '個': '个', '說': '说', '話': '话', '嗎': '吗',
    '裡': '里', '興': '兴', '覺': '觉', '覺得': '觉得', '愛': '爱', '歡': '欢', '從': '从', '點': '点',
    '關': '关', '係': '系', '會': '会', '應': '应', '擇': '择', '場': '场', '學': '学', '師': '师',
    '醫': '医', '實': '实', '種': '种', '間': '间', '過': '过', '進': '进', '問': '问', '題': '题',
    '測': '测', '還': '还', '號': '号', '戶': '户', '帳': '账', '體': '体', '親': '亲', '時': '时',
    '麼': '么', '風': '风', '貓': '猫', '戀': '恋', '覺': '觉', '誇': '夸', '認': '认', '護': '护',
    '處': '处', '樣': '样', '態': '态', '門': '门', '開': '开', '閉': '闭', '風': '风', '臺': '台',
    '願': '愿', '觸': '触', '語': '语', '導': '导', '檢': '检', '誤': '误', '無': '无', '務': '务',
    '務': '务', '將': '将', '專': '专', '業': '业', '轉': '转', '換': '换', '練': '练', '習': '习',
    '懲': '惩', '罰': '罚', '獎': '奖', '勵': '励', '讓': '让', '滿': '满', '適': '适', '當': '当',
    '總': '总', '國': '国', '擔': '担', '責': '责', '標': '标', '長': '长', '眾': '众', '輕': '轻',
    '強': '强', '針': '针', '帶': '带', '來': '来', '詞': '词', '雙': '双', '腳': '脚', '衛': '卫'
};

const simplifiedToTraditionalMap = Object.fromEntries(
    Object.entries(traditionalToSimplifiedMap).map(([traditional, simplified]) => [simplified, traditional])
);

function normalizeSpacing(text) {
    if (typeof text !== 'string') {
        return '';
    }
    let normalized = text.trim().replace(/\s+/g, ' ');
    for (let i = 0; i < 4; i++) {
        normalized = normalized
            .replace(/([\u4e00-\u9fff\u3040-\u30ff])\s+([\u4e00-\u9fff\u3040-\u30ff])/g, '$1$2')
            .replace(/\s+([，。！？：；、）】》」』])/g, '$1')
            .replace(/([（【《「『])\s+/g, '$1');
    }
    return normalized;
}

function cleanText(text) {
    return normalizeSpacing(stripLanguagePrefix(text));
}

const TRANSLATION_CACHE = new Map();

function looksLikeLanguage(text, languageKey) {
    if (!text) {
        return false;
    }
    const hasCjk = /[\u4e00-\u9fff]/.test(text);
    const hasKana = /[\u3040-\u30ff\u31f0-\u31ff]/.test(text);
    const hasLatin = /[A-Za-z]/.test(text);
    if (languageKey === 'ja-JP') {
        return hasKana || (hasCjk && /[。、「」]/.test(text));
    }
    if (languageKey === 'en-US') {
        return hasLatin && !hasKana && !/^[\u4e00-\u9fff\s，。！？：；、（）【】《》「」『』]+$/.test(text);
    }
    return hasCjk;
}

function buildPlaceholderTranslation(sourceText, targetLang) {
    const normalizedSource = cleanText(sourceText);
    if (!normalizedSource) {
        return '';
    }
    if (targetLang === 'zh-TW') {
        return replaceWithMap(normalizedSource, simplifiedToTraditionalMap);
    }
    if (targetLang === 'zh-CN') {
        return replaceWithMap(normalizedSource, traditionalToSimplifiedMap);
    }
    if (targetLang === 'en-US') {
        return `Auto translation pending: ${normalizedSource}`;
    }
    if (targetLang === 'ja-JP') {
        return `自動翻訳保留です。原文: ${normalizedSource}`;
    }
    return normalizedSource;
}

function resolveTranslationResponse(payload) {
    if (!payload || typeof payload !== 'object') {
        return '';
    }
    if (typeof payload.translatedText === 'string') {
        return payload.translatedText;
    }
    if (payload.data && Array.isArray(payload.data.translations) && payload.data.translations[0]?.translatedText) {
        return payload.data.translations[0].translatedText;
    }
    if (Array.isArray(payload.translations) && payload.translations[0]?.text) {
        return payload.translations[0].text;
    }
    if (typeof payload.result === 'string') {
        return payload.result;
    }
    return '';
}

async function requestTranslationService(sourceText, sourceLang, targetLang) {
    const apiUrl = process.env.TRANSLATE_API_URL || process.env.TRANSLATION_API_URL || '';
    if (!apiUrl) {
        return '';
    }
    const apiKey = process.env.TRANSLATE_API_KEY || process.env.TRANSLATION_API_KEY || '';
    const timeoutMs = Number(process.env.TRANSLATE_TIMEOUT_MS || 3000);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const payload = {
            q: sourceText,
            source: sourceLang === 'zh-TW' ? 'zh' : sourceLang.split('-')[0],
            target: targetLang === 'zh-TW' ? 'zh-TW' : targetLang.split('-')[0],
            format: 'text'
        };
        if (apiKey) {
            payload.api_key = apiKey;
        }
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal
        });
        if (!response.ok) {
            return '';
        }
        const body = await response.json();
        return cleanText(resolveTranslationResponse(body));
    } catch (error) {
        return '';
    } finally {
        clearTimeout(timer);
    }
}

async function getFallbackTranslationAsync(sourceText, sourceLang, targetLang) {
    if (!sourceText) {
        return '';
    }
    if (sourceLang === targetLang) {
        return cleanText(sourceText);
    }
    const cacheKey = `${sourceLang}|${targetLang}|${sourceText}`;
    if (TRANSLATION_CACHE.has(cacheKey)) {
        return TRANSLATION_CACHE.get(cacheKey);
    }
    const translatedByService = await requestTranslationService(sourceText, sourceLang, targetLang);
    const finalValue = translatedByService || buildPlaceholderTranslation(sourceText, targetLang);
    TRANSLATION_CACHE.set(cacheKey, finalValue);
    return finalValue;
}

async function normalizeLanguageObject(raw) {
    const originalObject = raw && typeof raw === 'object' ? raw : {};
    const existing = {
        'zh-CN': cleanText(originalObject['zh-CN'] || originalObject.zh || ''),
        'zh-TW': cleanText(originalObject['zh-TW'] || ''),
        'ja-JP': cleanText(originalObject['ja-JP'] || ''),
        'en-US': cleanText(originalObject['en-US'] || '')
    };

    const sourceText = existing['zh-CN'] || existing['zh-TW'] || existing['ja-JP'] || existing['en-US'] || '';
    const sourceLang = detectLanguageKey(sourceText);
    const generated = getTranslations(sourceText);

    if (/^debug-\d+$/i.test(existing['en-US'] || existing['zh-CN'])) {
        const debugValue = (existing['en-US'] || existing['zh-CN']).toLowerCase();
        existing['zh-CN'] = `调试-${debugValue.replace(/^debug-/, '')}`;
        existing['zh-TW'] = `偵錯-${debugValue.replace(/^debug-/, '')}`;
        existing['ja-JP'] = `デバッグ-${debugValue.replace(/^debug-/, '')}`;
        existing['en-US'] = `debug-${debugValue.replace(/^debug-/, '')}`;
    }

    const issueFlags = {
        missingKeyFixed: 0,
        emptyValueFixed: 0,
        languageMismatchFixed: 0,
        simplifiedFixed: 0
    };

    for (const key of ['zh-CN', 'zh-TW', 'ja-JP', 'en-US']) {
        const current = existing[key];
        const fallbackGenerated = generated[key] || await getFallbackTranslationAsync(sourceText, sourceLang, key);
        if (!(key in originalObject)) {
            issueFlags.missingKeyFixed++;
        }
        if (!current && fallbackGenerated) {
            existing[key] = cleanText(fallbackGenerated);
            issueFlags.emptyValueFixed++;
            continue;
        }
        if (current && !looksLikeLanguage(current, key) && fallbackGenerated) {
            existing[key] = cleanText(fallbackGenerated);
            issueFlags.languageMismatchFixed++;
        }
    }

    if (existing['zh-CN'] && !looksLikeLanguage(existing['zh-CN'], 'zh-CN')) {
        if (looksLikeLanguage(existing['zh-TW'], 'zh-TW')) {
            existing['zh-CN'] = replaceWithMap(existing['zh-TW'], traditionalToSimplifiedMap);
            issueFlags.languageMismatchFixed++;
        } else if (generated['zh-CN'] && looksLikeLanguage(generated['zh-CN'], 'zh-CN')) {
            existing['zh-CN'] = cleanText(generated['zh-CN']);
            issueFlags.languageMismatchFixed++;
        }
    }

    existing['zh-CN'] = replaceWithMap(existing['zh-CN'], traditionalToSimplifiedMap);
    if (existing['zh-CN'] && /[對與為這個說話嗎裡興覺愛歡從點關係會應擇場學師醫實種間過進問題測還號戶帳體親時麼風貓戀認護處樣態門開閉臺願觸語導檢誤無務將專業轉換練習懲罰獎勵讓滿適當總國擔責標長眾輕強針帶來詞雙腳衛]/.test(existing['zh-CN'])) {
        existing['zh-CN'] = replaceWithMap(existing['zh-CN'], traditionalToSimplifiedMap);
    }

    const sourceLooksChinese = /[\u4e00-\u9fff]/.test(existing['zh-CN']);
    if (sourceLooksChinese && (!existing['zh-TW'] || existing['zh-TW'] === existing['zh-CN'])) {
        existing['zh-TW'] = replaceWithMap(existing['zh-CN'], simplifiedToTraditionalMap);
        issueFlags.simplifiedFixed++;
    }

    for (const key of ['zh-CN', 'zh-TW', 'ja-JP', 'en-US']) {
        existing[key] = cleanText(existing[key]);
    }

    return {
        normalizedObject: {
            'zh-CN': existing['zh-CN'],
            'zh-TW': existing['zh-TW'],
            'ja-JP': existing['ja-JP'],
            'en-US': existing['en-US']
        },
        issueFlags
    };
}

function dbRun(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function onRun(err) {
            if (err) {
                reject(err);
                return;
            }
            resolve(this);
        });
    });
}

function dbAll(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(rows);
        });
    });
}

function dbClose() {
    return new Promise((resolve, reject) => {
        db.close((err) => {
            if (err) {
                reject(err);
                return;
            }
            resolve();
        });
    });
}

async function runSeedTranslationUpdate() {
    let updatedCount = 0;
    for (const q of questions) {
        if (!q || !q.id || typeof q.zh !== 'string' || !q.zh.trim()) {
            continue;
        }
        const translations = getTranslations(q.zh);
        const newTextObj = {
            'zh-CN': cleanText(translations['zh-CN']),
            'zh-TW': cleanText(translations['zh-TW']),
            'ja-JP': cleanText(translations['ja-JP']),
            'en-US': cleanText(translations['en-US'])
        };
        await dbRun('UPDATE question_bank SET question_text = ? WHERE id = ?', [JSON.stringify(newTextObj), q.id]);
        updatedCount++;
    }
    return updatedCount;
}

async function runAuditAndFix() {
    const rows = await dbAll('SELECT id, question_text FROM question_bank');
    const counters = {
        total: rows.length,
        jsonWrapped: 0,
        updated: 0,
        missingKeyFixed: 0,
        emptyValueFixed: 0,
        languageMismatchFixed: 0,
        simplifiedFixed: 0
    };

    for (const row of rows) {
        let parsed;
        try {
            parsed = JSON.parse(row.question_text);
        } catch (error) {
            parsed = { 'zh-CN': cleanText(String(row.question_text || '')) };
            counters.jsonWrapped++;
        }

        const { normalizedObject, issueFlags } = await normalizeLanguageObject(parsed);
        counters.missingKeyFixed += issueFlags.missingKeyFixed;
        counters.emptyValueFixed += issueFlags.emptyValueFixed;
        counters.languageMismatchFixed += issueFlags.languageMismatchFixed;
        counters.simplifiedFixed += issueFlags.simplifiedFixed;

        const normalizedJson = JSON.stringify(normalizedObject);
        if (normalizedJson !== row.question_text) {
            await dbRun('UPDATE question_bank SET question_text = ? WHERE id = ?', [normalizedJson, row.id]);
            counters.updated++;
        }
    }

    return counters;
}

async function verifyDatabaseQuality() {
    const rows = await dbAll('SELECT question_text FROM question_bank');
    const summary = {
        total: rows.length,
        empty: { 'zh-CN': 0, 'zh-TW': 0, 'ja-JP': 0, 'en-US': 0 },
        prefixIssues: 0,
        spacingIssues: 0,
        zhCNTraditionalIssues: 0,
        languageMismatch: { 'zh-CN': 0, 'zh-TW': 0, 'ja-JP': 0, 'en-US': 0 }
    };

    for (const row of rows) {
        let parsed;
        try {
            parsed = JSON.parse(row.question_text);
        } catch (error) {
            parsed = {};
        }

        const values = {
            'zh-CN': cleanText(parsed['zh-CN'] || ''),
            'zh-TW': cleanText(parsed['zh-TW'] || ''),
            'ja-JP': cleanText(parsed['ja-JP'] || ''),
            'en-US': cleanText(parsed['en-US'] || '')
        };

        for (const key of ['zh-CN', 'zh-TW', 'ja-JP', 'en-US']) {
            if (!values[key]) {
                summary.empty[key]++;
            }
            if (values[key] && !looksLikeLanguage(values[key], key)) {
                summary.languageMismatch[key]++;
            }
            if (values[key] && /^\s*\[[a-zA-Z-]+\]/.test(values[key])) {
                summary.prefixIssues++;
            }
            if (values[key] && /([\u4e00-\u9fff\u3040-\u30ff])\s+([\u4e00-\u9fff\u3040-\u30ff])/.test(values[key])) {
                summary.spacingIssues++;
            }
        }

        if (/[對與為這個說話嗎裡興覺愛歡從點關係會應擇場學師醫實種間過進問題測還號戶帳體親時麼風貓戀認護處樣態門開閉臺願觸語導檢誤無務將專業轉換練習懲罰獎勵讓滿適當總國擔責標長眾輕強針帶來詞雙腳衛]/.test(values['zh-CN'])) {
            summary.zhCNTraditionalIssues++;
        }
    }

    return summary;
}

async function main() {
    const seedOnly = process.argv.includes('--seed-only');
    const auditOnly = process.argv.includes('--audit-only');

    const needSeed = !auditOnly;
    const needAudit = !seedOnly;

    if (needSeed) {
        const updatedCount = await runSeedTranslationUpdate();
        console.log(`Seed update completed: ${updatedCount}`);
    }

    if (needAudit) {
        const auditResult = await runAuditAndFix();
        console.log(`Audit result: ${JSON.stringify(auditResult)}`);
        const qualityResult = await verifyDatabaseQuality();
        console.log(`Quality check: ${JSON.stringify(qualityResult)}`);
    }
}

main()
    .catch((error) => {
        console.error('translate_and_update failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await dbClose();
    });
