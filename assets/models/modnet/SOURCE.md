# MODNet, portrait matting

- Authors: Zhanghan Ke, Jiayu Sun, Kaican Li, Qiong Yan and Rynson W.H. Lau, https://github.com/ZHKKKe/MODNet
- License: Apache License 2.0 for code and models, see `LICENSE.txt`
- File: `onnx/model_fp16.onnx` from https://huggingface.co/Xenova/modnet, revision `fa2fa546052fba4c08921230a26cc69a333fca12`, renamed and otherwise unchanged
- SHA-256: `25f165da9bfd30830a575f1f0490f1acd995975cb349bc02f3d79332e1fe5cf6`

The versions with 8-bit numbers are half as large, but they tear holes into faces and clothes. This one gives the same result as the original with 32-bit numbers.
