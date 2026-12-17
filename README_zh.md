<p align="center">
  <img src="assets/logo.png" alt="Nostos" width="320">
</p>

<h1 align="center">Nostos: Towards Place Permanence in Interactive World Generation</h1>

<p align="center"><a href="https://edhuang1.github.io/">Guoxi Huang</a></p>

<p align="center"><a href="README.md">English</a> | <b>简体中文</b> | <a href="README_ja.md">日本語</a> | <a href="README_ko.md">한국어</a></p>

<p align="center">
  <a href="https://arxiv.org/abs/2612.04759"><img src="https://img.shields.io/badge/arXiv-2612.04759-b31b1b" alt="arXiv"></a>
  <a href="https://huggingface.co/papers/2612.04759"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20HuggingFace-Paper-d4a72c" alt="Hugging Face paper page"></a>
  <a href="https://bincver.github.io/nostos"><img src="https://img.shields.io/badge/Project-Website-5aa02c" alt="Project page"></a>
  <a href="https://huggingface.co/laputazz/nostos"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20HuggingFace-Weights-ffc107" alt="Nostos reader weights"></a>
  <a href="https://huggingface.co/spaces/hugging-apps/nostos"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20HuggingFace-ZeroGPU%20Demo-ff9d00" alt="Hugging Face ZeroGPU demo"></a>
  <img src="https://img.shields.io/badge/Code-Coming%20soon-007ec6" alt="Code: coming soon">
  <a href="https://huggingface.co/datasets/laputazz/nostos-bench"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20HuggingFace-Benchmark-e8792e" alt="Nostos-Bench"></a>
  <a href="https://huggingface.co/datasets/laputazz/nostos-data"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20HuggingFace-Data-e8792e" alt="Training data"></a>
</p>

https://github.com/user-attachments/assets/be516081-8c7f-4dbe-9f04-27fb47f4808e

*离开一个地方，四处探索，再回来时，它还在那里。每个世界都从一段文字或一张参考图开始，用按键实时操控；画面中的小图把返回时的视角与第一次到访时对比（时长 2 分 20 秒）。*

## 在线试玩或在自己的电脑上玩

- **浏览器直接试玩（无需本地显卡）：** **[打开 Hugging Face ZeroGPU 在线体验版（832 × 480 量化预览）](https://huggingface.co/spaces/hugging-apps/nostos)**（由 Hugging Face 官方团队搭建）
- **本地电脑运行：** **[下载 Nostos Windows 11 版（量化版本，v1.0）](https://github.com/BinCVER/nostos/releases/tag/v1.0-win11)**

> [!IMPORTANT]
> **在线 Space 和 Windows 11 软件都是为了能在一张显卡上运行而制作的量化版本。** 它们的画质和对地点的记忆都不如论文和上方视频中的 Nostos。两者均使用 INT8 和 FP8 模型权重（在线 Space 为基于论文复现的 832 × 480 版本；Windows 软件使用较小的深度模型和较短的历史画面）。下文的实验结果不是用它们测得的。

<img src="assets/app_screens.jpg" alt="Windows 软件的四张截图：开始界面、选择世界、两个刚打开的世界" width="100%">

*软件截图：开始界面、选择世界，以及两个刚打开的世界。每个内置世界的前 2 秒是提前生成的，之后的每一步都在你的显卡上生成。*

用 W/A/S/D 和方向键在 11 个世界中行走。需要 Windows 11 和一张 24 GB 显存的 NVIDIA 显卡（640 × 352 分辨率需要 16 GB）。软件不是实时的：每按一次键生成 2 秒视频，在 RTX 4090 上，1280 × 704 约需 42 秒，640 × 352 约需 8 秒。安装步骤和已知限制见下载页。

## 简介

交互式世界模型根据文字和镜头指令，一段一段地生成世界。镜头离开一个地方再回来时，那里往往已经变了样。Nostos 让这类模型具备地点恒存性（place permanence）。在对每个 2 秒片段去噪之前，它先选出与当前镜头有重叠的历史视角，借助单目深度把它们重投影到当前镜头下，再由一个经过训练的小型读出器把这些对齐后的视角传给冻结的 DiT。人物和车辆会继续运动，而不是从记忆中照搬。这在第三人称游戏世界、仿真器环路和第一人称探索中都成立。

Nostos 建立在 [Hy-Nomas](https://github.com/Tencent-Hunyuan/Hy-Nomas) 之上。Hy-Nomas 的权重、全程 KV 缓存以及文字和镜头接口都保持不变，读出器只增加相当于 DiT 0.115% 的参数。输入也与 Hy-Nomas 相同：一段文字提示或一张参考图，再加上每 2 秒片段一个按键指令（W/A/S/D 移动，方向键转动视角）。

## 更新

- **2026-12-16** 由 Hugging Face 团队搭建的 [Hugging Face ZeroGPU 在线体验版](https://huggingface.co/spaces/hugging-apps/nostos)已上线，可在浏览器直接试玩（832 × 480 量化预览版）。
- **2026-12-10** 可以试玩的 [Windows 11 软件](https://github.com/BinCVER/nostos/releases/tag/v1.0-win11)已发布。它是量化版本，质量低于论文中的模型。
- **2026-12-10** 读出器权重（[laputazz/nostos](https://huggingface.co/laputazz/nostos)，987 万参数，`safetensors` 格式）已在 Hugging Face 公开。
- **2026-12-04** 论文已发布在 [arXiv](https://arxiv.org/abs/2612.04759)。回访基准 [Nostos-Bench](https://huggingface.co/datasets/laputazz/nostos-bench)（提示词、镜头路径、随机种子、生成的视频和每次试验的得分）以及[训练数据](https://huggingface.co/datasets/laputazz/nostos-data)已在 Hugging Face 公开。
- 代码：即将发布。

## 结果

两列使用相同的提示词、随机种子和按键指令；基线是不带 Nostos 记忆的冻结 Hy-Nomas。完整数据、其他在线基线和消融实验见论文。

| 基准 | 试验数 | 基线（Hy-Nomas） | Nostos |
|---|---|---|---|
| 第三人称游戏世界回访，背景 PSNR / LPIPS | 84 | 10.78 / 0.607 | **16.46 / 0.374** |
| CARLA `Town07` 环路，与渲染真值对比，背景 PSNR / LPIPS | 43 | 8.55 / 0.756 | **14.46 / 0.578** |
| 第一人称留出提示词，终点 PSNR / LPIPS | 176 | 9.72 / 0.730 | **13.67 / 0.523** |

## 引用

```bibtex
@article{huang2026nostos,
  title   = {Nostos: Towards Place Permanence in Interactive World Generation},
  author  = {Huang, Guoxi},
  journal = {arXiv preprint arXiv:2612.04759},
  year    = {2026}
}
```

## 致谢

Nostos 建立在 [Hy-Nomas](https://github.com/Tencent-Hunyuan/Hy-Nomas) 之上。感谢其作者公开模型和代码。
