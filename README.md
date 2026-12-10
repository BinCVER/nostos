<p align="center">
  <img src="assets/logo.png" alt="Nostos" width="320">
</p>

<h1 align="center">Nostos: Towards Place Permanence in Interactive World Generation</h1>

<p align="center"><a href="https://edhuang1.github.io/">Guoxi Huang</a></p>

<p align="center">
  <a href="https://arxiv.org/abs/2612.04759"><img src="https://img.shields.io/badge/arXiv-2612.04759-b31b1b" alt="arXiv"></a>
  <a href="https://huggingface.co/papers/2612.04759"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20HuggingFace-Paper-d4a72c" alt="Hugging Face paper page"></a>
  <a href="https://bincver.github.io/nostos"><img src="https://img.shields.io/badge/Project-Website-5aa02c" alt="Project page"></a>
  <a href="https://huggingface.co/laputazz/nostos"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20HuggingFace-Weights-ffc107" alt="Nostos reader weights"></a>
  <img src="https://img.shields.io/badge/Code-Coming%20soon-007ec6" alt="Code: coming soon">
  <a href="https://huggingface.co/datasets/laputazz/nostos-bench"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20HuggingFace-Benchmark-e8792e" alt="Nostos-Bench"></a>
  <a href="https://huggingface.co/datasets/laputazz/nostos-data"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20HuggingFace-Data-e8792e" alt="Training data"></a>
</p>

https://github.com/user-attachments/assets/be516081-8c7f-4dbe-9f04-27fb47f4808e

*Leave a place, explore, and come back: the place is still there. Each world starts from a text prompt or a reference
image and is steered live with key presses; the inset compares the returned view with the first visit (2 min 20 s).*

## About

Interactive world models build a world segment by segment from text and camera commands. When the camera leaves a
place and later returns, the place often comes back changed. Nostos gives such a model place permanence. Before each
2-second segment is denoised, it selects the earlier views that overlap the live camera, reprojects them into that
camera with monocular depth, and lets a small trained reader pass these aligned views to the frozen DiT. Characters and
vehicles keep moving instead of being copied from memory. This holds in third-person game worlds, simulator loops and
first-person exploration.

Nostos is built on [Hy-Nomas](https://github.com/Tencent-Hunyuan/Hy-Nomas). Its weights, lifelong KV cache and text and
camera interface stay unchanged, and the reader adds 0.115% of the DiT's parameters. The input is the same as for
Hy-Nomas: a text prompt or a reference image, plus one key command per 2-second segment (W/A/S/D to move, arrow keys to
turn).

## Updates

- **2026-12-10** Reader weights ([laputazz/nostos](https://huggingface.co/laputazz/nostos), 9.87M parameters, `safetensors`) are now publicly released on Hugging Face.
- **2026-12-04** The paper is on [arXiv](https://arxiv.org/abs/2612.04759). The revisit benchmark
  [Nostos-Bench](https://huggingface.co/datasets/laputazz/nostos-bench) (prompts, camera paths, seeds, generated videos
  and per-trial scores) and the [training data](https://huggingface.co/datasets/laputazz/nostos-data) are on Hugging
  Face.
- Code: coming soon.

## Results

Both columns use the same prompt, seed and key commands; the baseline is the frozen Hy-Nomas without Nostos memory.
Full numbers, the other online baselines and the ablations are in the paper.

| Benchmark | Trials | Baseline (Hy-Nomas) | Nostos |
|---|---|---|---|
| Third-person game-world revisits, background PSNR / LPIPS | 84 | 10.78 / 0.607 | **16.46 / 0.374** |
| CARLA `Town07` loops against rendered ground truth, background PSNR / LPIPS | 43 | 8.55 / 0.756 | **14.46 / 0.578** |
| First-person held-out prompts, endpoint PSNR / LPIPS | 176 | 9.72 / 0.730 | **13.67 / 0.523** |

## Citation

```bibtex
@article{huang2026nostos,
  title   = {Nostos: Towards Place Permanence in Interactive World Generation},
  author  = {Huang, Guoxi},
  journal = {arXiv preprint arXiv:2612.04759},
  year    = {2026}
}
```

## Acknowledgements

Nostos builds on [Hy-Nomas](https://github.com/Tencent-Hunyuan/Hy-Nomas). Thanks to its authors for releasing the model
and code.
