import os
import glob
from PIL import Image

FRAMES_DIR = os.path.join(os.path.dirname(__file__), '..', 'temp', 'video_frames')
OUTPUT_PATH = os.path.join(os.path.dirname(__file__), '..', 'public', 'service-desk-audit.gif')

def create_gif():
    pattern = os.path.join(FRAMES_DIR, 'frame_*.png')
    files = sorted(glob.glob(pattern))

    if not files:
        print("No frames found!")
        return

    print(f"Found {len(files)} frames. Processing...")

    # Load and optimize images
    images = []
    # Target size: 960 width for great balance between quality and small file size
    target_width = 960

    for i, f in enumerate(files):
        img = Image.open(f).convert('RGB')
        w, h = img.size
        target_height = int((target_width / w) * h)
        img_resized = img.resize((target_width, target_height), Image.Resampling.LANCZOS)
        # Convert to P mode with adaptive palette for crisp GIF rendering
        img_p = img_resized.convert('P', palette=Image.Palette.ADAPTIVE, colors=128)
        images.append(img_p)

    # Durations: default 250ms, last 10 frames pause for 600ms
    durations = [250] * len(images)
    if len(durations) > 5:
        durations[-1] = 2000  # Pause at final frame for 2 seconds

    print(f"Saving animated GIF to {OUTPUT_PATH}...")
    images[0].save(
        OUTPUT_PATH,
        save_all=True,
        append_images=images[1:],
        duration=durations,
        loop=0,
        optimize=True
    )

    size_mb = os.path.getsize(OUTPUT_PATH) / (1024 * 1024)
    print(f"GIF created successfully! Size: {size_mb:.2f} MB")

if __name__ == '__main__':
    create_gif()
