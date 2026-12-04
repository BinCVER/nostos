<p align="center">
    <img src="assets/logo.png" alt="Nostos" width="380"/> <br>
</p>

<h1 align="center">
    Nostos: Towards Place Permanence <br> in Interactive World Generation
</h1>

**Nostos** gives a streaming world model place permanence: when the camera leaves a place and comes back, the place
looks the same. It adds a small trained memory reader to a frozen [Hy-Nomas](https://github.com/Tencent-Hunyuan/Hy-Nomas)
and keeps the backbone weights, its lifelong KV cache and its text and camera interface unchanged.

<div align="center" style="line-height: 1;">

<a href="https://arxiv.org/abs/2612.04759" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/arXiv-2612.04759-b31b1b" alt="arXiv"></a>
&nbsp;&nbsp;
<a href="https://bincver.github.io/nostos" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/Project%20Page-Nostos-1f3b63" alt="Project page"></a>
&nbsp;&nbsp;
<a href="https://huggingface.co/datasets/laputazz/nostos-bench" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20Benchmark-Nostos--Bench-ffc107" alt="Nostos-Bench on Hugging Face"></a>
&nbsp;&nbsp;
<img src="https://img.shields.io/badge/Code-coming%20soon-lightgrey" alt="Code coming soon">

</div>

<p align="center">
    🌐&nbsp;<a href="https://bincver.github.io/nostos"><b>Project Page</b></a>&nbsp;&nbsp;|&nbsp;&nbsp;
    📄&nbsp;<a href="https://arxiv.org/abs/2612.04759"><b>Paper</b></a>
</p>

## 🔥 News

- 📄 The paper is on [arXiv](https://arxiv.org/abs/2612.04759), and the [project page](https://bincver.github.io/nostos)
  shows the comparison videos.
- 📦 The revisit benchmark [Nostos-Bench](https://huggingface.co/datasets/laputazz/nostos-bench) (prompts, camera paths,
  seeds, generated videos and per-trial scores) and the [training data](https://huggingface.co/datasets/laputazz/nostos-data)
  are on Hugging Face.
- ⏳ **Code and model weights: coming soon.**

## 🎥 Demo

https://github.com/user-attachments/assets/a7fb260f-348f-4c03-9c0e-a4e967fbe13c

[Watch the full-resolution video](https://bincver.github.io/nostos/assets/video/nostos_demo.mp4)

Every clip comes from the paper's experiments: a text prompt or a single reference image starts the world, key presses
steer the camera away and back, and the inset compares the returned view with the first one. The side-by-side chapter
runs the frozen Hy-Nomas baseline and Nostos with the same prompt, seed and key presses (2 min 18 s; the player above is
720p, the link opens 1080p). More comparison videos are on the
[project page](https://bincver.github.io/nostos).

## Overview

Interactive world models generate a world segment by segment from text and camera commands. Hy-Nomas keeps every
past segment in a lifelong KV cache, yet a place the camera has left often comes back changed. Nostos reads the
committed past directly: before each 2-second segment is denoised, it selects the earlier views that overlap the live
camera, reprojects them into that camera with monocular depth, and lets a small trained reader pass these aligned
views to the frozen DiT. Moving characters and vehicles keep moving instead of being copied from memory.

- **Place permanence on return:** a departed place returns when the camera comes back, in third-person game worlds,
  simulator loops and first-person exploration.
- **Frozen backbone:** the Hy-Nomas DiT, its weights and its lifelong KV cache stay untouched; the reader adds 0.115%
  of the DiT's parameters.
- **Same interface as Hy-Nomas:** a text prompt or a reference image, plus one key command per 2-second segment
  (W/A/S/D to move, arrow keys to turn).

## Results

Same prompt, seed and key commands for Hy-Nomas and Nostos; full numbers, baselines and ablations are in the paper.

| Benchmark | Trials | Hy-Nomas | Nostos |
|---|---|---|---|
| Third-person game-world revisits, background PSNR / LPIPS | 84 | 10.78 / 0.607 | **16.46 / 0.374** |
| CARLA `Town07` loops against rendered ground truth, background PSNR / LPIPS | 43 | 8.55 / 0.756 | **14.46 / 0.578** |
| First-person held-out prompts, endpoint PSNR / LPIPS | 176 | 9.72 / 0.730 | **13.67 / 0.523** |

## Citation

If you find this work useful, please cite:

```bibtex
@article{huang2026nostos,
  title   = {Nostos: Towards Place Permanence in Interactive World Generation},
  author  = {Huang, Guoxi},
  journal = {arXiv preprint arXiv:2612.04759},
  year    = {2026}
}
```

## Acknowledgement

Nostos builds on [Hy-Nomas](https://github.com/Tencent-Hunyuan/Hy-Nomas).
