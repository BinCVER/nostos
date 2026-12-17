<p align="center">
  <img src="assets/logo.png" alt="Nostos" width="320">
</p>

<h1 align="center">Nostos: Towards Place Permanence in Interactive World Generation</h1>

<p align="center"><a href="https://edhuang1.github.io/">Guoxi Huang</a></p>

<p align="center"><a href="README.md">English</a> | <a href="README_zh.md">简体中文</a> | <b>日本語</b> | <a href="README_ko.md">한국어</a></p>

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

*ある場所を離れ、探索し、戻ってきても、その場所はそのまま残っています。各ワールドはテキストプロンプトまたは参照画像から始まり、キー入力でその場で操作します。小窓では、戻ったときの視点と最初に訪れたときの視点を比較しています（2 分 20 秒）。*

## ブラウザまたは自分の PC で遊ぶ

- **ブラウザで試す（ローカル GPU 不要）：** **[Hugging Face ZeroGPU オンラインデモを開く（832 × 480 量子化プレビュー）](https://huggingface.co/spaces/hugging-apps/nostos)**（Hugging Face チームが構築したコミュニティ Space）
- **自分の PC で動かす：** **[Windows 11 版 Nostos をダウンロード（量子化版、v1.0）](https://github.com/BinCVER/nostos/releases/tag/v1.0-win11)**

> [!IMPORTANT]
> **オンライン Space と Windows 11 アプリは、どちらも 1 枚の GPU で動くようにした Nostos の量子化版です。** 画質と場所の記憶は、論文および上の動画の Nostos より劣ります。どちらも INT8 と FP8 のモデル重みを使用しています（オンライン Space は論文に基づく 832 × 480 の再実装、Windows アプリはより小さな深度モデルとより短い視覚履歴を使用）。下の評価結果は、これらで測定したものではありません。

<img src="assets/app_screens.jpg" alt="Windows アプリの 4 つの画面：開始画面、ワールド選択、開いた直後の 2 つのワールド" width="100%">

*アプリのスクリーンショット：開始画面、ワールド選択、開いた直後の 2 つのワールド。内蔵ワールドの最初の 2 秒は事前に生成したもので、それ以降のステップはすべてお使いの GPU で生成されます。*

W/A/S/D と矢印キーで 11 のワールドを歩けます。Windows 11 と、24 GB の VRAM を搭載した NVIDIA GPU が必要です（640 × 352 なら 16 GB）。リアルタイムでは動作しません。キーを 1 回押すと 2 秒分の映像が生成され、RTX 4090 では 1280 × 704 で約 42 秒、640 × 352 で約 8 秒かかります。セットアップ手順と既知の制限はリリースページをご覧ください。

## 概要

インタラクティブな世界モデルは、テキストとカメラの指示から、世界をセグメントごとに生成します。カメラがある場所を離れて後で戻ると、その場所が変わってしまっていることがよくあります。Nostos は、こうしたモデルに場所の永続性（place permanence）を与えます。2 秒のセグメントをデノイズする前に、現在のカメラと重なる過去の視点を選び、単眼深度を使って現在のカメラに再投影し、学習済みの小さなリーダーを通して、位置の揃った視点を凍結した DiT に渡します。人物や車両は、記憶からコピーされるのではなく、動き続けます。これは三人称のゲームワールド、シミュレーターの周回コース、一人称の探索のいずれでも成り立ちます。

Nostos は [Hy-Nomas](https://github.com/Tencent-Hunyuan/Hy-Nomas) を基盤としています。Hy-Nomas の重み、全履歴の KV キャッシュ、テキストとカメラのインターフェースは変更せず、リーダーが追加するパラメータは DiT の 0.115% です。入力も Hy-Nomas と同じで、テキストプロンプトまたは参照画像に加え、2 秒のセグメントごとに 1 つのキー操作を与えます（W/A/S/D で移動、矢印キーで視点の回転）。

## 更新情報

- **2026-12-16** Hugging Face チームが構築した [Hugging Face ZeroGPU オンラインデモ](https://huggingface.co/spaces/hugging-apps/nostos)が公開され、ブラウザから試せるようになりました（832 × 480 量子化プレビュー）。
- **2026-12-10** 実際に遊べる [Windows 11 アプリ](https://github.com/BinCVER/nostos/releases/tag/v1.0-win11)を公開しました。量子化版のため、論文のモデルより品質は低くなります。
- **2026-12-10** リーダーの重み（[laputazz/nostos](https://huggingface.co/laputazz/nostos)、987 万パラメータ、`safetensors` 形式）を Hugging Face で公開しました。
- **2026-12-04** 論文を [arXiv](https://arxiv.org/abs/2612.04759) で公開しました。再訪ベンチマーク [Nostos-Bench](https://huggingface.co/datasets/laputazz/nostos-bench)（プロンプト、カメラ経路、シード、生成動画、試行ごとのスコア）と[学習データ](https://huggingface.co/datasets/laputazz/nostos-data)を Hugging Face で公開しています。
- コード：近日公開。

## 結果

どちらの列も、同じプロンプト、シード、キー操作を使用しています。ベースラインは、Nostos の記憶を持たない凍結した Hy-Nomas です。すべての数値、他のオンラインベースライン、アブレーションは論文をご覧ください。

| ベンチマーク | 試行数 | ベースライン（Hy-Nomas） | Nostos |
|---|---|---|---|
| 三人称ゲームワールドの再訪、背景 PSNR / LPIPS | 84 | 10.78 / 0.607 | **16.46 / 0.374** |
| CARLA `Town07` の周回、レンダリングした正解との比較、背景 PSNR / LPIPS | 43 | 8.55 / 0.756 | **14.46 / 0.578** |
| 一人称、未使用のプロンプト、終点 PSNR / LPIPS | 176 | 9.72 / 0.730 | **13.67 / 0.523** |

## 引用

```bibtex
@article{huang2026nostos,
  title   = {Nostos: Towards Place Permanence in Interactive World Generation},
  author  = {Huang, Guoxi},
  journal = {arXiv preprint arXiv:2612.04759},
  year    = {2026}
}
```

## 謝辞

Nostos は [Hy-Nomas](https://github.com/Tencent-Hunyuan/Hy-Nomas) を基盤としています。モデルとコードを公開してくださった著者の皆様に感謝します。
