import os
import glob
import cv2

FRAMES_DIR = os.path.join(os.path.dirname(__file__), '..', 'temp', 'video_frames')
OUTPUT_PATH = os.path.join(os.path.dirname(__file__), '..', 'public', 'service-desk-audit.mp4')

def create_mp4():
    pattern = os.path.join(FRAMES_DIR, 'frame_*.png')
    files = sorted(glob.glob(pattern))

    if not files:
        print("No frames found!")
        return

    print(f"Found {len(files)} frames. Generating MP4 video...")

    # Read first image to get dimensions
    first_img = cv2.imread(files[0])
    height, width, layers = first_img.shape

    # 4 FPS (approx 250ms per frame, very smooth for code demo)
    fps = 4
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    video = cv2.VideoWriter(OUTPUT_PATH, fourcc, fps, (width, height))

    for f in files:
        img = cv2.imread(f)
        video.write(img)

    # Repeat last frame a few times so the final report stays visible at the end of the video
    last_img = cv2.imread(files[-1])
    for _ in range(8):
        video.write(last_img)

    video.release()
    size_mb = os.path.getsize(OUTPUT_PATH) / (1024 * 1024)
    print(f"MP4 video created successfully at {OUTPUT_PATH}! Size: {size_mb:.2f} MB")

if __name__ == '__main__':
    create_mp4()
