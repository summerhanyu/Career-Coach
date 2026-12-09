<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.png">
    <img src="assets/header-light.png" alt="career coach。每天早上，撕一页。放进 Claude 项目里的求职工作流：找岗位、打分、微调简历，投不投你说了算。" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://summerhanyu.github.io/Career-Coach/"><b>打开日历主页</b></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://summerhanyu.github.io/Career-Coach/#setup">我也要一本</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#start">三步开始</a>
</p>

<br>

<p align="center">
  <a href="https://summerhanyu.github.io/Career-Coach/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.jpg">
    <img src="assets/hero-light.jpg" alt="日历主页：中间是一本撕页日历，写着当天推荐的岗位、宜与忌和一句安慰的话；左边是一幅秒表插画，右边是今天的求职冷知识。" width="100%">
  </picture>
  </a>
</p>

<p align="center">
  今天推荐了哪些岗位、为什么、差在哪，都写在这一页上。<br>
  投不投、投哪家，你说了算。
</p>

<br>

Career Coach 不是要安装的程序，是一套放进 Claude 项目（Project）里的规则书、提示词和模板。每天早上，一个定时任务替你找岗位、打分、按岗位微调简历稿、记在本子上，再往手机推一条摘要。

主页上那本日历是示意，公司和数据都是虚构的；点一下纸，就撕掉一页，看前一天。

<br>

<h3 align="center">日历旁边，每天一条冷知识</h3>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/facts-dark.png">
    <img src="assets/facts-light.png" alt="三张冷知识卡片：招聘方第一眼看一份简历平均 7.4 秒；2027 届高校毕业生预计 1299 万人，一粒蒲公英种子是一万人；大雪这天北京的白昼 9 小时 28 分。" width="100%">
  </picture>
</p>

<p align="center"><sub>
  平常是求职相关的数据，二十四节气当天换成节气小知识和北京的白昼长短，每条都写了出处。<br>
  插画都是页面自己画的，不加载外部图片；圣诞、春节和节气当天，日历上还有限定的印章和宜忌。
</sub></p>

<br>

<h3 align="center"><a name="start"></a>三步开始</h3>

1. 打开 [日历主页](https://summerhanyu.github.io/Career-Coach/#setup)，在「我也要一本」里填几句想找的工作：岗位、城市、薪资底线、不想要的。都可以空着。
2. 点「复制提示词」。
3. 在 [claude.ai](https://claude.ai) 新建一个项目（Project），在项目里开一个新对话：粘贴，再把简历拖进对话框（PDF、Word、截图都行），发送。

Claude 会先看你的简历，告诉你最强的两点和最该改的地方；再一次问你一个问题，把每天早上的推荐建好，马上试跑一次。以后想改方向、加城市、不要某类岗位，直接在项目里说一句就行。

> 想分享给朋友，发这个链接就好：https://summerhanyu.github.io/Career-Coach/#setup

<details>
<summary><b>想自己一步步搭</b></summary>

<br>

1. **建项目**：在 claude.ai 新建一个 Project。
2. **填文档**：把 `docs/` 下五份文件里的 `【…】` 换成你的内容，上传到项目的 `claude/` 目录，文件名保持不变。简历底版和经历素材库写得越准，后面的定制稿越可靠。
3. **放模板**：`templates/岗位库.md`、`templates/投递记录.md` 传到 `claude/`；`templates/定制简历稿.md`、`templates/jobs.schema.json` 传到 `claude/templates/`。
4. **投递清单页（可选）**：在项目对话里粘贴 `prompts/投递清单页.md`，把得到的链接填回定时任务提示词。
5. **设定时任务**：说「帮我建一个定时任务，每天早上 8 点前后运行，提示词如下」，再粘贴 `prompts/定时任务_求职岗位日报.md` 的正文（先换掉 `【…】`）。
6. **试跑一次**：看日报和定制稿合不合意，再调规则书。

</details>

<details>
<summary><b>每天怎么运行</b></summary>

<br>

1. **抓岗位**：官方招聘页、聚合站、公众号与社区，近 7 天的新岗位。
2. **去重**：公司、岗位、城市都相同的，不再记。
3. **打分**：方向、行业、公司、可投性各 0–5 分，12 分以上推荐。
4. **微调简历**：只换定位行、调技能顺序、写匹配说明，不加任何事实。
5. **记下来**：岗位库、日报、每日存档，可选的投递清单页。
6. **推送**：手机收到 3–8 行：推荐了谁、为什么、链接在哪。
7. **你来决定**：自己登录、自己上传、自己提交，在清单上点「已投」。

</details>

<details>
<summary><b>分工：Claude 做什么，你做什么</b></summary>

<br>

**Claude 替你做**

- 每天早上定时出发，搜近 7 天的新岗位，去重、打分，挑出值得投的。
- 按每个岗位微调简历稿，写清匹配在哪、差在哪。
- 记进岗位库，往手机推一条摘要。
- 你说一句「别推外包」「加上深圳」，它就改规则。

**你来决定**

- 投不投、投哪家、用哪一版简历、什么时候点「提交」。

简历只按岗位调整说法和顺序，不替你编经历；岗位要求而你还没有的，会写进「差距」，让你知道该补什么。定时任务用你自己的 Claude 订阅额度运行，不需要 API key，也不用装任何东西。

</details>

<details>
<summary><b>只能在 Claude 里用吗</b></summary>

<br>

规则书、模板和样例都是纯文本，哪个 AI 助手都读得懂；本地校验脚本只要 Python。「每天自动跑」用到了 Claude 的项目读写、定时任务、联网搜索和手机推送，投递清单页还用到了 Claude 里带数据库的网页。换别的工具，选一个同样有「项目文件 + 定时任务 + 联网搜索」的，改提示词里「用 Projects 工具读写」和「投递清单数据库」两处；没有定时任务，就每天手动贴一次日报提示词。

</details>

<details>
<summary><b>仓库里有什么</b></summary>

<br>

| 路径 | 用途 |
|---|---|
| `docs/01_求职方向与约束.md` | 你的方向、地区、硬性边界，先填这份 |
| `docs/02_筛选标准与流程.md` | 规则书：检索渠道、评分表、改简历规则、边界 |
| `docs/03_简历底版.md` | 简历底版（三个定位变体） |
| `docs/04_经历素材库.md` | 事实来源：每条经历的数字、口径、是否已核实 |
| `docs/05_用语规则.md` | 哪些词能用、哪些不能用，数字与归属怎么写 |
| `prompts/一键搭建.md` | 粘贴给 Claude，问答式搭好整套 |
| `prompts/定时任务_求职岗位日报.md` | 定时任务的完整提示词 |
| `prompts/投递清单页.md` | 生成「投递清单」网页的提示词（可选） |
| `templates/` | 岗位库、投递记录、定制简历稿、每日 jobs.json 的格式 |
| `examples/` | 用虚构人物「林晓」填好的样例 |
| `tools/check_draft.py` | 本地校验：定制稿相对底版有没有多出任何事实 |
| `index.html`、`site/` | 日历主页；`site/src.html` 是源文件（含每日冷知识和插画），`site/build.py` 把字体子集嵌进去 |

本地校验脚本需要 Python 3.9+，无第三方依赖：

```bash
python3 tools/check_draft.py examples/简历底版_样例.md examples/定制稿_样例_通过.md     # 通过
python3 tools/check_draft.py examples/简历底版_样例.md examples/定制稿_样例_不通过.md   # 列出 2 处改动，exit 1
```

</details>

<br>

<sub>[MIT](LICENSE)，随便改，随便用。主页字体：霞鹜文楷（LXGW WenKai）、Poppins、Long Cang、Playpen Sans，均为 SIL Open Font License 1.1。天气数据：[Open-Meteo](https://open-meteo.com/)（CC BY 4.0）。</sub>
