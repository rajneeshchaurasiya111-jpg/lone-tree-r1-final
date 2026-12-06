import cv2
import numpy as np
import json
import sys
from sklearn.cluster import KMeans

def rgb_to_hex(rgb):
    return "#{:02X}{:02X}{:02X}".format(int(rgb[0]), int(rgb[1]), int(rgb[2]))

def analyze_video(video_path, sample_fps=2):
    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    step = max(1, int(fps / sample_fps))

    shadow_ratios, brightness_vals, sat_vals, blur_scores, motion_vals = [], [], [], [], []
    cut_frames = [0]
    pixels_pool = []
    prev_gray = None
    frame_idx = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if frame_idx % step == 0:
            small = cv2.resize(frame, (216, 384))
            hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
            gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)

            brightness_vals.append(float(np.mean(hsv[:, :, 2]) / 255.0 * 100))
            sat_vals.append(float(np.mean(hsv[:, :, 1]) / 255.0 * 100))
            shadow_ratios.append(float(np.mean(hsv[:, :, 2] < 45) * 100))
            blur_scores.append(float(cv2.Laplacian(gray, cv2.CV_64F).var()))

            if prev_gray is not None:
                diff = float(np.mean(cv2.absdiff(gray, prev_gray)))
                if diff > 28.0:
                    cut_frames.append(frame_idx)
                else:
                    flow = cv2.calcOpticalFlowFarneback(
                        prev_gray, gray, None, 0.5, 3, 15, 3, 5, 1.2, 0
                    )
                    mag, _ = cv2.cartToPolar(flow[..., 0], flow[..., 1])
                    motion_vals.append(float(np.mean(mag)))
            prev_gray = gray
            rgb = cv2.cvtColor(small, cv2.COLOR_BGR2RGB)
            pixels_pool.append(rgb.reshape(-1, 3)[::30])
        frame_idx += 1

    cap.release()
    all_pixels = np.vstack(pixels_pool)
    kmeans = KMeans(n_clusters=6, n_init=5, random_state=42).fit(all_pixels)
    centers = sorted(kmeans.cluster_centers_, key=lambda c: np.mean(c))
    palette_hex = [rgb_to_hex(c) for c in centers]

    cut_frames.append(frame_idx)
    shot_durs = [round((cut_frames[i+1] - cut_frames[i]) / fps, 2) for i in range(len(cut_frames)-1)]

    report = {
        "fps": round(fps, 2),
        "palette_dark_to_light_hex": palette_hex,
        "shadow_coverage_pct": round(float(np.mean(shadow_ratios)), 2),
        "avg_brightness_pct": round(float(np.mean(brightness_vals)), 2),
        "avg_saturation_pct": round(float(np.mean(sat_vals)), 2),
        "avg_sharpness_laplacian": round(float(np.mean(blur_scores)), 2),
        "avg_camera_motion_px": round(float(np.mean(motion_vals)), 3) if motion_vals else 0.0,
        "avg_shot_duration_sec": round(float(np.mean(shot_durs)), 2) if shot_durs else 0.0,
        "max_shot_duration_sec": round(float(max(shot_durs)), 2) if shot_durs else 0.0
    }
    with open("reference_metrics.json", "w") as f:
        json.dump(report, f, indent=2)
    print(json.dumps(report, indent=2))

if __name__ == "__main__":
    analyze_video(sys.argv[1])
