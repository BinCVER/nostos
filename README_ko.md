<p align="center">
  <img src="assets/logo.png" alt="Nostos" width="320">
</p>

<h1 align="center">Nostos: Towards Place Permanence in Interactive World Generation</h1>

<p align="center"><a href="https://edhuang1.github.io/">Guoxi Huang</a></p>

<p align="center"><a href="README.md">English</a> | <a href="README_zh.md">简体中文</a> | <a href="README_ja.md">日本語</a> | <b>한국어</b></p>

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

*어떤 장소를 떠나 탐험하다가 돌아와도 그 장소는 그대로 있습니다. 각 월드는 텍스트 프롬프트나 참조 이미지에서 시작하며 키 입력으로 실시간 조작합니다. 작은 화면은 돌아왔을 때의 시점을 처음 방문했을 때와 비교해 보여 줍니다(2분 20초).*

## 브라우저 또는 내 PC에서 플레이하기

- **브라우저에서 바로 체험(로컬 GPU 불필요):** **[Hugging Face ZeroGPU 온라인 데모 열기(832 × 480 양자화 프리뷰)](https://huggingface.co/spaces/hugging-apps/nostos)**(Hugging Face 팀이 제작한 커뮤니티 Space)
- **내 PC에서 실행:** **[Windows 11용 Nostos 다운로드(양자화 버전, v1.0)](https://github.com/BinCVER/nostos/releases/tag/v1.0-win11)**

> [!IMPORTANT]
> **온라인 Space와 Windows 11 앱은 모두 GPU 한 장에서 실행되도록 만든 Nostos의 양자화 버전입니다.** 화질과 장소에 대한 기억은 논문과 위 영상의 Nostos보다 떨어집니다. 두 버전 모두 INT8 및 FP8 모델 가중치를 사용합니다(온라인 Space는 논문을 바탕으로 한 832 × 480 재구현 버전이며, Windows 앱은 더 작은 깊이 모델과 더 짧은 시각 기록을 사용합니다). 아래의 실험 결과는 이 버전들로 측정한 것이 아닙니다.

<img src="assets/app_screens.jpg" alt="Windows 앱의 네 화면: 시작 화면, 월드 선택, 막 열린 두 월드" width="100%">

*앱 스크린샷: 시작 화면, 월드 선택 화면, 막 열린 두 월드. 내장 월드의 처음 2초는 미리 생성한 것이며, 그 이후의 모든 단계는 사용자의 GPU에서 생성됩니다.*

W/A/S/D와 방향키로 11개의 월드를 돌아다닐 수 있습니다. Windows 11과 VRAM 24 GB의 NVIDIA GPU가 필요합니다(640 × 352는 16 GB). 앱은 실시간으로 동작하지 않습니다. 키를 한 번 누르면 2초 분량의 영상이 생성되며, RTX 4090에서 1280 × 704는 약 42초, 640 × 352는 약 8초가 걸립니다. 설치 방법과 알려진 제한 사항은 릴리스 페이지에 있습니다.

## 소개

인터랙티브 월드 모델은 텍스트와 카메라 명령을 받아 세계를 세그먼트 단위로 생성합니다. 카메라가 어떤 장소를 떠났다가 나중에 돌아오면 그 장소가 달라져 있는 경우가 많습니다. Nostos는 이런 모델에 장소 영속성(place permanence)을 부여합니다. 2초 길이의 각 세그먼트를 디노이징하기 전에 현재 카메라와 겹치는 이전 시점을 고르고, 단안 깊이를 이용해 현재 카메라로 재투영한 뒤, 학습된 작은 리더가 이렇게 정렬된 시점을 동결된 DiT에 전달합니다. 인물과 차량은 기억에서 복사되지 않고 계속 움직입니다. 이는 3인칭 게임 월드, 시뮬레이터 순환 경로, 1인칭 탐험에서 모두 성립합니다.

Nostos는 [Hy-Nomas](https://github.com/Tencent-Hunyuan/Hy-Nomas)를 기반으로 합니다. Hy-Nomas의 가중치, 전체 기록 KV 캐시, 텍스트 및 카메라 인터페이스는 그대로 유지되며, 리더가 추가하는 파라미터는 DiT의 0.115%입니다. 입력도 Hy-Nomas와 같습니다. 텍스트 프롬프트나 참조 이미지에 더해 2초 세그먼트마다 키 명령 하나를 줍니다(W/A/S/D는 이동, 방향키는 시점 회전).

## 업데이트

- **2026-12-16** Hugging Face 팀이 구축한 [Hugging Face ZeroGPU 온라인 데모](https://huggingface.co/spaces/hugging-apps/nostos)가 공개되어 브라우저에서 바로 체험할 수 있습니다(832 × 480 양자화 프리뷰).
- **2026-12-10** 직접 플레이할 수 있는 [Windows 11 앱](https://github.com/BinCVER/nostos/releases/tag/v1.0-win11)을 공개했습니다. 양자화 버전이므로 논문의 모델보다 품질이 낮습니다.
- **2026-12-10** 리더 가중치([laputazz/nostos](https://huggingface.co/laputazz/nostos), 파라미터 987만 개, `safetensors` 형식)를 Hugging Face에 공개했습니다.
- **2026-12-04** 논문을 [arXiv](https://arxiv.org/abs/2612.04759)에 공개했습니다. 재방문 벤치마크 [Nostos-Bench](https://huggingface.co/datasets/laputazz/nostos-bench)(프롬프트, 카메라 경로, 시드, 생성된 영상, 시행별 점수)와 [학습 데이터](https://huggingface.co/datasets/laputazz/nostos-data)를 Hugging Face에서 받을 수 있습니다.
- 코드: 공개 예정.

## 결과

두 열은 같은 프롬프트, 시드, 키 명령을 사용합니다. 베이스라인은 Nostos의 기억이 없는 동결된 Hy-Nomas입니다. 전체 수치와 다른 온라인 베이스라인, 절제 실험은 논문에 있습니다.

| 벤치마크 | 시행 수 | 베이스라인(Hy-Nomas) | Nostos |
|---|---|---|---|
| 3인칭 게임 월드 재방문, 배경 PSNR / LPIPS | 84 | 10.78 / 0.607 | **16.46 / 0.374** |
| CARLA `Town07` 순환 경로, 렌더링된 정답과 비교, 배경 PSNR / LPIPS | 43 | 8.55 / 0.756 | **14.46 / 0.578** |
| 1인칭, 학습에 쓰지 않은 프롬프트, 종점 PSNR / LPIPS | 176 | 9.72 / 0.730 | **13.67 / 0.523** |

## 인용

```bibtex
@article{huang2026nostos,
  title   = {Nostos: Towards Place Permanence in Interactive World Generation},
  author  = {Huang, Guoxi},
  journal = {arXiv preprint arXiv:2612.04759},
  year    = {2026}
}
```

## 감사의 글

Nostos는 [Hy-Nomas](https://github.com/Tencent-Hunyuan/Hy-Nomas)를 기반으로 합니다. 모델과 코드를 공개해 준 저자들께 감사드립니다.
