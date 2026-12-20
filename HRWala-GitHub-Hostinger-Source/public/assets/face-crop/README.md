# Local face-crop assets

Face detection runs in the browser. Profile photos are not sent to a face-detection service.

- Runtime: `@mediapipe/tasks-vision` 0.10.32, Apache-2.0, copied from its `wasm` directory.
- Model: Google MediaPipe BlazeFace short-range float16, version 1.
- Model source: https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite
- Documentation: https://developers.google.com/edge/mediapipe/solutions/vision/face_detector

Keep both SIMD and non-SIMD runtime files with the model when deploying. They are loaded only when native browser face detection is unavailable.
