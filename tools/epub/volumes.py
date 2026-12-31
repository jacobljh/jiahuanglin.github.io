"""The volume plan: which lesson tracks get bound into which book.

Cut lines follow three rules, in priority order:

1. Language is a wall. English and Chinese tracks never share a volume —
   they want different fonts, justification, and line height, and Kobo
   sorts its library per book.
2. Never cut through a dense link cluster. ``llm_from_scratch`` points at
   ``cs336`` 52 times; ``computer_vision_3d`` at ``computer_vision`` 35
   times. Those pairs ship together or several hundred cross-references
   degrade to plain text.
3. Target 6-20 hours of reading. Under that a volume is a pamphlet
   cluttering the library; over it, Kobo's TOC and progress bar stop
   being usable.

Where a track is too big to fit rule 3 on its own, it is split at a
boundary the track itself declares (``reinforcement_learning`` names its
own Part I-IV; ``system_design`` separates lessons from cases). Those
splits are expressed as ``slice_`` predicates rather than invented here.
"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class Part:
    """One track's contribution to a volume — becomes a Part in the TOC."""

    track: str
    title: str
    # Optional filename filter, for tracks split across volumes.
    only: str | None = None  # regex matched against the lesson filename
    drop: str | None = None


@dataclass
class Volume:
    slug: str
    title: str
    lang: str  # "en" or "zh-CN"
    subject: str
    blurb: str
    parts: list[Part] = field(default_factory=list)
    series: str | None = None  # Calibre/Kobo series name
    series_index: int | None = None


def _p(track: str, title: str, **kw) -> Part:
    return Part(track=track, title=title, **kw)


VOLUMES: list[Volume] = [
    # ---------------------------------------------------------------- English
    Volume(
        "programming-first-principles",
        "Programming from First Principles",
        "en",
        "Computers / Programming",
        "Structure and interpretation of programs, then the algebra underneath them: "
        "SICP rebuilt in JavaScript, followed by functional programming and category theory.",
        [
            _p("sicp_javascript", "SICP in JavaScript"),
            _p("functional_programming", "Functional Programming & Category Theory"),
        ],
    ),
    Volume(
        "systems-languages",
        "Systems Languages: C++ and Go",
        "en",
        "Computers / Programming Languages",
        "Two languages derived from the constraints that shaped them — C++ from the machine up, "
        "Go from the team up.",
        [_p("cpp", "C++ from the Machine Up"), _p("go", "Go from the Team Up")],
    ),
    Volume(
        "rust-contract-up",
        "Rust from the Contract Up",
        "en",
        "Computers / Programming Languages",
        "Rust derived from its two promises — safe code has no undefined behavior, and nothing "
        "costs what you did not write — down to ownership, the law of borrowing, traits, "
        "concurrency, async and unsafe.",
        [_p("rust", "Rust from the Contract Up")],
    ),
    Volume(
        "computer-vision",
        "Computer Vision and 3D",
        "en",
        "Computers / Computer Vision",
        "One warehouse, built up for readers new to the field: a packing-line camera that learns to see "
        "and stay right in production, then a small robot that learns where things are in the room.",
        [
            _p("computer_vision", "Computer Vision"),
            _p("computer_vision_3d", "3D Vision"),
        ],
    ),
    Volume(
        "computer-graphics",
        "Computer Graphics",
        "en",
        "Computers / Computer Graphics",
        "Rendering derived from first principles: transforms, rasterization, sampling, "
        "the rendering equation, and physically based shading.",
        [_p("computer_graphics", "Computer Graphics")],
    ),
    Volume(
        "world-models",
        "World Models and Synthetic Vision",
        "en",
        "Computers / Artificial Intelligence",
        "What an agent must contain to answer 'if I do this, what happens next' — and how to "
        "manufacture the data such models train on.",
        [
            _p("world_models", "World Models"),
            _p("synthetic_vision", "Synthetic Vision Data"),
        ],
    ),
    Volume(
        "robot-model-training",
        "Robot Model Training",
        "en",
        "Computers / Artificial Intelligence",
        "How a robot policy is trained, and where its data comes from: the policy contract, "
        "collecting on its own states, action chunks, and what cameras cannot see.",
        [_p("robot_model_training", "Robot Model Training")],
    ),
    Volume(
        "diffusion-flow-matching",
        "Diffusion and Flow Matching",
        "en",
        "Computers / Machine Learning",
        "Continuous generative modeling built up from scratch: score matching, diffusion, "
        "flow matching, and the samplers that make them practical.",
        [_p("generative_continuous", "Generative Continuous")],
    ),
    Volume(
        "llm-from-scratch",
        "Building an LLM from Scratch",
        "en",
        "Computers / Natural Language Processing",
        "A language model assembled end to end — the from-scratch GPT build through DPO and RLVR, "
        "the Stanford CS336 treatment of every part in depth, then mixture of experts.",
        [
            _p("llm_from_scratch", "Build a GPT, from Scratch"),
            _p("cs336", "CS336 — Language Modeling from Scratch"),
            _p("moe", "Mixture of Experts, from First Principles"),
        ],
    ),
    Volume(
        "reinforcement-learning-1",
        "Reinforcement Learning I — Classical RL and RL for LLMs",
        "en",
        "Computers / Machine Learning",
        "From the Markov decision process to the algorithms and systems that post-train modern language models.",
        [
            _p("reinforcement_learning", "Classical Reinforcement Learning"),
            _p("rl_for_llms", "RL for LLMs, from First Principles"),
        ],
        series="Reinforcement Learning",
        series_index=1,
    ),
    Volume(
        "reinforcement-learning-2",
        "Reinforcement Learning II — Applications",
        "en",
        "Computers / Machine Learning",
        "Applied reinforcement learning: the domain concepts, then the engineering that ships them.",
        [_p("rl_applications", "RL Applications")],
        series="Reinforcement Learning",
        series_index=2,
    ),
    Volume(
        "gpu-kernels",
        "GPU Kernels",
        "en",
        "Computers / Hardware",
        "CUDA from first principles through the optimization loop, then the Hopper and "
        "Blackwell features that changed how kernels are written.",
        [
            _p("gpu_kernels", "GPU Kernels for ML Engineers"),
            _p("modern_gpu", "Modern GPU Programming — Hopper & Blackwell"),
        ],
    ),
    Volume(
        "triton-compilers",
        "Triton and AI Compilers",
        "en",
        "Computers / Hardware",
        "Writing GPU kernels in Python, and the compiler stack that turns a graph into those kernels.",
        [
            _p("triton_kernels", "Triton — Writing GPU Kernels in Python"),
            _p("ai_compilers", "AI Compilers — From Graph to Kernel"),
        ],
    ),
    Volume(
        "serving-distributed-training",
        "LLM Serving and Distributed Training",
        "en",
        "Computers / Distributed Systems",
        "How an inference engine serves a language model, from the KV cache to disaggregation, "
        "and the parallelism strategies behind training at scale.",
        [
            _p("llm_serving", "LLM Serving, from First Principles"),
            _p("system_ml", "System ML — Distributed Training"),
        ],
    ),
    Volume(
        "kubernetes-for-ml",
        "Kubernetes for ML",
        "en",
        "Computers / Distributed Systems",
        "Kubernetes derived from the problems it solves, then bent to the shape of generative AI workloads.",
        [
            _p("kubernetes", "Kubernetes from First Principles"),
            _p("kubernetes_genai", "Generative AI on Kubernetes"),
        ],
    ),
    Volume(
        "ml-systems-design",
        "ML Systems Design",
        "en",
        "Computers / Machine Learning",
        "Designing machine learning systems end to end, and the data plane that feeds them.",
        [
            _p("ml_system_design", "ML Systems Design"),
            _p("data_engineering", "Data Engineering for Post-Training"),
        ],
    ),
    Volume(
        "os-networking",
        "Operating Systems and Networking",
        "en",
        "Computers / Operating Systems",
        "How one machine is shared among many programs, and how machines exchange bytes over a network that loses them.",
        [
            _p("operating_systems", "Operating Systems"),
            _p("networking", "Computer Networking"),
        ],
    ),
    Volume(
        "security",
        "Security and Cryptography",
        "en",
        "Computers / Security",
        "Threat models, the cryptographic building blocks, and the isolation and careful code that make systems hold.",
        [_p("security", "Security and Cryptography")],
    ),
    Volume(
        "data-intensive-systems",
        "Data-Intensive Systems",
        "en",
        "Computers / Databases",
        "Storage, replication, partitioning, transactions, and consensus — derived rather than catalogued.",
        [_p("data_intensive_systems", "Data-Intensive Systems")],
    ),
    # Deliberately over the 20-hour target. Split into Principles and Cases it
    # fits the size rule, but the case studies cite the principles lessons 376
    # times and the principles cite back 44 more — 42% of every degraded
    # cross-reference in the library came from this one cut. Case studies are
    # material you dip into rather than read straight through, which is exactly
    # where a working link matters most, so the two parts ship together.
    Volume(
        "distributed-systems-design",
        "Distributed Systems Design",
        "en",
        "Computers / Distributed Systems",
        "The reusable machinery behind distributed system design, then forty-four "
        "worked designs applying it to real systems.",
        [
            _p("system_design", "Principles", drop=r"^case_"),
            _p("system_design", "Case Studies", only=r"^case_"),
        ],
    ),
    Volume(
        "ray-agentic-systems",
        "Ray and Agentic Systems",
        "en",
        "Computers / Artificial Intelligence",
        "Distributed Python with Ray, and the architecture of systems that plan and act.",
        [_p("ray", "Ray Systems"), _p("agentic_systems", "Agentic AI Systems")],
    ),
    Volume(
        "search-ads-recsys",
        "Search, Ads and Recommender Systems",
        "en",
        "Computers / Information Retrieval",
        "Production ranking from first principles — retrieval, ranking, objectives, and the "
        "feedback loops that corrupt them.",
        [_p("search_ads_recsys", "Search, Ads and Recommender Systems")],
    ),
    Volume(
        "ml-interview-prep",
        "ML Interview Prep",
        "en",
        "Computers / Careers",
        "Condensed, exam-oriented digests: classical ML, deep learning foundations, and coding patterns.",
        [
            _p("interview_questions/traditional_ml", "Classical Machine Learning"),
            _p("interview_questions/deep_learning", "Deep Learning Foundations"),
            _p("interview_questions/python_coding", "Python & Coding Patterns"),
        ],
    ),
    # ---------------------------------------------------------------- Chinese
    Volume(
        "math",
        "数学的逻辑",
        "zh-CN",
        "数学",
        "从计数与证明出发，一环扣一环地推到实数、复数、分析与概率——每一课都被上一课没答完的问题逼出来；"
        "后半是《机器学习的数学》：把这套数学搭成会学习的机器。",
        [_p("math", "数学的逻辑"), _p("ml_math", "机器学习的数学")],
    ),
    Volume(
        "physics",
        "物理的逻辑",
        "zh-CN",
        "科学",
        "世界怎么变，又有什么不变：什么守恒（凭什么对称）、什么在改变什么（变化率）、很多粒子加起来会怎样（统计）——从一个扔出去的球推到半导体，再用望远镜读懂星光。",
        [_p("physics", "物理的逻辑")],
    ),
    Volume(
        "natural-sciences",
        "自然科学四讲：宇宙 · 物质 · 地球 · 能源",
        "zh-CN",
        "科学",
        "宇宙从何而来，物质为什么会变，地球的形状如何决定了人类的历史，人类又怎样驾驭能量——四条相扣的推理链。",
        [
            _p("cosmos", "宇宙简史"),
            _p("chemistry", "物质为什么会变"),
            _p("geography", "地理的逻辑"),
            _p("energy", "能源的逻辑"),
        ],
    ),
    Volume(
        "humankind",
        "人类学",
        "zh-CN",
        "历史",
        "文化从哪来：会讲故事的猿如何成为智人，以及人类学怎样解释我们至今仍在遵守的规则。",
        [_p("anthropology", "人类学")],
        series="人类与文明",
        series_index=1,
    ),
    Volume(
        "civilization",
        "人类与文明简史：从会讲故事的猿到加速的世界",
        "zh-CN",
        "历史",
        "一条推理线：认知革命、农业、第一座城、帝国与宗教、科学与资本，直到一个不断加速的现代世界。",
        [_p("history", "人类与文明简史")],
        series="人类与文明",
        series_index=2,
    ),
    Volume(
        "religion",
        "宗教的逻辑",
        "zh-CN",
        "宗教",
        "两副眼镜看宗教：局外人看它怎样让陌生人之间的承诺变得可信，传统自己怎样讲自己——不判断任何一种宗教的真假。",
        [_p("religion", "宗教的逻辑")],
        series="人类与文明",
        series_index=3,
    ),
    Volume(
        "life",
        "生命的逻辑",
        "zh-CN",
        "科学",
        "复制、变异、选择，跑在一股远离平衡的能量流上：不需要设计师，设计感就会一点一点自己积累——从细胞与代谢一直推到人类自己。",
        [_p("biology", "生命的逻辑")],
    ),
    Volume(
        "medicine",
        "医学的逻辑",
        "zh-CN",
        "科学",
        "身体看不见里面，多数病会自己好转或变坏，每一种干预都有代价：怎样才知道一种疗法有没有用，又该怎样替一个病人做决定。",
        [_p("medicine", "医学的逻辑")],
    ),
    Volume(
        "mind",
        "心智：心理学与计算心智",
        "zh-CN",
        "心理学",
        "心智不是被发现的，而是被建构的——从知觉与情绪，一直推到把心智当作计算过程来看。",
        [_p("psychology", "心理学"), _p("psychology_play", "从零学会用脑"), _p("computational_mind", "计算心智")],
    ),
    Volume(
        "thought",
        "思想：哲学与反脆弱",
        "zh-CN",
        "哲学",
        "「这一切到底意味着什么」的经典追问，接上一套关于如何在不确定性中获益的现代回答。",
        [_p("philosophy", "哲学"), _p("antifragile", "反脆弱")],
    ),
    Volume(
        "economics",
        "经济的逻辑",
        "zh-CN",
        "经济",
        "没有人在指挥，早餐却准时送到：从稀缺与取舍，一路推到价格、货币、利率与周期。",
        [_p("economics", "经济的逻辑")],
        series="社会如何运转",
        series_index=1,
    ),
    Volume(
        "politics",
        "政治的逻辑",
        "zh-CN",
        "政治",
        "政治秩序如何从暴力与协调问题中长出来，以及刘仲敬这套史观自身的逻辑与其可被检验之处。",
        [_p("politics", "政治的逻辑"), _p("liu_zhongjing", "刘仲敬思想的逻辑")],
        series="社会如何运转",
        series_index=2,
    ),
    Volume(
        "regimes",
        "政体的逻辑",
        "zh-CN",
        "政治",
        "统治怎样被组织起来，又怎样失败：从一个人说了算，到权力被分开、被检验、被交接。",
        [_p("regimes", "政体的逻辑")],
        series="社会如何运转",
        series_index=3,
    ),
    Volume(
        "law",
        "法律的逻辑",
        "zh-CN",
        "法律",
        "没有人在审判，争端却能了结：从第三方裁决，一路推到合同、侵权、刑法与宪法。",
        [_p("law", "法律的逻辑")],
        series="社会如何运转",
        series_index=4,
    ),
    Volume(
        "war",
        "战争的逻辑",
        "zh-CN",
        "政治",
        "打仗双方都亏，为什么不先谈好：战争是一笔没谈成的交易——看不清、信不过、分不开，一副解释而不辩护的眼镜。",
        [_p("war", "战争的逻辑")],
        series="社会如何运转",
        series_index=5,
    ),
    Volume(
        "world-regions",
        "世界的逻辑",
        "zh-CN",
        "政治",
        "把经济、政治、政体与法律的工具用到今天的世界：一个地区一个地区地读懂它为什么是现在的样子。",
        [_p("world_regions", "世界的逻辑")],
        series="社会如何运转",
        series_index=6,
    ),
    Volume(
        "arts",
        "艺术：作曲与电影",
        "zh-CN",
        "艺术",
        "两门时间的艺术——作曲如何在时间里制造张力与解决，电影如何在时间里制造注意与意义。",
        [_p("music", "作曲的逻辑"), _p("film", "电影的逻辑")],
    ),
    Volume(
        "living",
        "生活的逻辑：烹饪、酒与饮品",
        "zh-CN",
        "生活",
        "把厨房、酒杯和街头那一杯里发生的事，还原成可以推导的物理与化学——再用一条实践线把你带到灶台前。",
        [_p("cooking", "烹饪的逻辑"), _p("cooking_play", "从零学会做饭"), _p("drinks", "酒的逻辑"), _p("beverages", "饮品的逻辑")],
    ),
    Volume(
        "travel",
        "旅行的逻辑",
        "zh-CN",
        "旅行",
        "旅行不是清单，而是一套关于如何看见一个陌生地方的方法。",
        [_p("travel", "旅行的逻辑")],
    ),
    Volume(
        "music_industry",
        "音乐产业的逻辑",
        "zh-CN",
        "生活",
        "你听一首歌付的几分钱，要经过厂牌、发行、平台和主办方的手。为什么偏偏是这几环？每一环替别人扛了什么，因此拿走什么，全部用真实的公司来算。",
        [_p("music_industry", "音乐产业的逻辑")],
    ),
    Volume(
        "show_business",
        "娱乐产业的逻辑",
        "zh-CN",
        "生活",
        "你笑了一分钟，没有付钱，那是谁在付？演员经纪、综艺、主播与 MCN、短剧，都是有人站在两拨找不到对方的人中间：它替两边省了什么，又从哪一边收钱。",
        [_p("show_business", "娱乐产业的逻辑")],
    ),
    Volume(
        "artist",
        "艺人的逻辑",
        "zh-CN",
        "生活",
        "作品可以复制，人只有一个。从试唱室到热度退去以后，一个名字怎样变得值钱，站在名字后面的那个人又付出了什么。",
        [_p("artist", "艺人的逻辑")],
    ),
    Volume(
        "concert",
        "演唱会的逻辑",
        "zh-CN",
        "生活",
        "从开演前十二个月的会议室，走到灯暗的那一秒，再走到手机上的直播和剪辑室：准备、配合、传送，全部由真实的演出带路。",
        [_p("concert", "演唱会的逻辑")],
    ),
    Volume(
        "venues",
        "场馆的逻辑",
        "zh-CN",
        "生活",
        "坐得下最多人的馆，票房为什么排不上号？从一把椅子推到一整年的账：几个人、几个晚上、每人留下多少、房子花多少，全部用真实的场馆来算。",
        [_p("venues", "场馆的逻辑")],
    ),
    Volume(
        "taste",
        "品味的逻辑",
        "zh-CN",
        "生活",
        "一句「这个更好」里混着三层话：分得出、喜欢、对一个用途更好。分开它们，才知道哪一层可以检验、哪一层属于自己。",
        [_p("taste", "品味的逻辑")],
    ),
    Volume(
        "finance-1-value",
        "金融 I：折现、证据与价值",
        "zh-CN",
        "金融",
        "三张表怎样互相锁死，一份对未来现金的索取权怎样折回今天，以及一家公司值一个区间而不是一个数。",
        [_p("finance", "金融的逻辑（第 00–36 课）", only=r"^([0-2]\d|3[0-6])_")],
        series="金融的逻辑",
        series_index=1,
    ),
    Volume(
        "finance-2-price",
        "金融 II：价格怎样形成、被什么驱动",
        "zh-CN",
        "金融",
        "从订单簿、做市与套利，到流动性、杠杆、情绪与资金流：价值之外，那最后一笔成交是怎么来的。",
        [_p("finance", "金融的逻辑（第 37–64 课）", only=r"^(3[7-9]|[45]\d|6[0-4])_")],
        series="金融的逻辑",
        series_index=2,
    ),
    Volume(
        "finance-3-survival",
        "金融 III：尺寸、生存与组合",
        "zh-CN",
        "金融",
        "一个判断变成结果之前，还要经过仓位、成本、回撤与时间；再把同一台机器搬进没有护栏的市场。不是投资建议。",
        [_p("finance", "金融的逻辑（第 65–84 课与附录 A1–A6）", only=r"^(6[5-9]|7\d|8[0-4]|A\d)_")],
        series="金融的逻辑",
        series_index=3,
    ),
    Volume(
        "reconnaissance",
        "侦查与犯罪心理",
        "zh-CN",
        "社会",
        "侦查与反侦察是同一套推理的正反面，犯罪心理学则解释这套推理面对的是什么人。",
        [
            _p("reconnaissance", "侦查与反侦察的逻辑"),
            _p("criminal_psychology", "犯罪心理学的逻辑"),
        ],
    ),
    Volume(
        "training",
        "训练与单板滑雪",
        "zh-CN",
        "运动",
        "训练为什么有效的通用原理，加上一项把这些原理逼到极处的运动。",
        [_p("training", "训练的逻辑"), _p("snowboard", "单板滑雪的技术")],
    ),
]

# The shared spine, then the eight competitive-sport volumes. Each pairs the track that explains why
# the game is the way it is with the unlisted `*_play` companion that teaches
# you to actually play it — theory and practice of one sport in one book.
_SPORTS = [
    ("soccer", "足球", "足球的逻辑", "从零学会踢足球"),
    ("basketball", "篮球", "篮球的逻辑", "从零学会打篮球"),
    ("baseball", "棒球", "棒球的逻辑", "从零学会打棒球"),
    ("american_football", "美式橄榄球", "美式橄榄球的逻辑", "从零学会玩美式橄榄球"),
    ("hockey", "冰球", "冰球的逻辑", "从零学会打冰球"),
    ("tennis", "网球", "网球的逻辑", "从零学会打网球"),
    ("golf", "高尔夫", "高尔夫的逻辑", "从零学会打高尔夫"),
    ("f1", "F1", "F1 的逻辑", "从零开始开赛车"),
]

VOLUMES.append(
    Volume(
        "sports-logic",
        "运动的逻辑",
        "zh-CN",
        "运动",
        "九项运动共用的那条推理线：规则制造稀缺、泊松与爆冷、给状态定价、期望值革命、运气与实力、保守偏差、套利会消失、工资帽与动力链。先读这一卷，再读各项运动。",
        [_p("sports_logic", "运动的逻辑")],
        series="竞技的逻辑",
        series_index=1,
    )
)

for _i, (_track, _short, _theory, _play) in enumerate(_SPORTS, start=2):
    VOLUMES.append(
        Volume(
            f"sport-{_track.replace('_', '-')}",
            f"{_short} · 逻辑与实战",
            "zh-CN",
            "运动",
            f"先把{_short}拆成一条从规则到战术的推理链，再用一条实战线把你带上场。",
            [_p(_track, _theory), _p(f"{_track}_play", _play)],
            series="竞技的逻辑",
            series_index=_i,
        )
    )


BY_SLUG = {v.slug: v for v in VOLUMES}
