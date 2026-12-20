export type SquareCrop = { x: number; y: number; side: number };
export type FaceBox = { x: number; y: number; width: number; height: number };
export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export function initialSquareCrop(
  width: number,
  height: number,
  face?: FaceBox,
  portrait = true,
): SquareCrop {
  const side = Math.min(width, height);
  if (!face)
    return { x: (width - side) / 2, y: portrait && height > width ? 0 : (height - side) / 2, side };
  // Face boxes omit hair: leave generous headroom above the detected forehead.
  return {
    side,
    x: clamp(face.x + face.width / 2 - side / 2, 0, width - side),
    y: clamp(
      Math.min(face.y + face.height / 2 - side * 0.42, face.y - face.height * 0.65),
      0,
      height - side,
    ),
  };
}

export function zoomSquareCrop(
  crop: SquareCrop,
  width: number,
  height: number,
  zoom: number,
): SquareCrop {
  const side = Math.min(width, height) / clamp(zoom, 1, 3);
  return {
    side,
    x: clamp(crop.x + (crop.side - side) / 2, 0, width - side),
    y: clamp(crop.y + (crop.side - side) / 2, 0, height - side),
  };
}

let detector: Promise<import("@mediapipe/tasks-vision").FaceDetector> | undefined;
export async function detectPortraitFace(image: HTMLImageElement): Promise<FaceBox | undefined> {
  const browser = window as typeof window & {
    FaceDetector?: new (options: { fastMode: boolean; maxDetectedFaces: number }) => {
      detect(source: CanvasImageSource): Promise<{ boundingBox: FaceBox }[]>;
    };
  };
  try {
    if (browser.FaceDetector) {
      const faces = await new browser.FaceDetector({ fastMode: true, maxDetectedFaces: 4 }).detect(
        image,
      );
      const face = faces.sort(
        (a, b) =>
          b.boundingBox.width * b.boundingBox.height - a.boundingBox.width * a.boundingBox.height,
      )[0];
      if (face) return face.boundingBox;
    }
  } catch {
    /* Try the cross-browser detector below. */
  }
  try {
    detector ??= (async () => {
      const { FaceDetector, FilesetResolver } = await import("@mediapipe/tasks-vision");
      const files = await FilesetResolver.forVisionTasks("/assets/face-crop/wasm");
      return FaceDetector.createFromOptions(files, {
        baseOptions: {
          modelAssetPath: "/assets/face-crop/blaze_face_short_range.tflite",
          delegate: "CPU",
        },
        runningMode: "IMAGE",
        minDetectionConfidence: 0.5,
      });
    })();
    const results = (await detector).detect(image).detections;
    const box = results
      .map((result) => result.boundingBox)
      .filter((box) => !!box)
      .sort((a, b) => b.width * b.height - a.width * a.height)[0];
    return box
      ? { x: box.originX, y: box.originY, width: box.width, height: box.height }
      : undefined;
  } catch {
    detector = undefined;
    return undefined;
  }
}
