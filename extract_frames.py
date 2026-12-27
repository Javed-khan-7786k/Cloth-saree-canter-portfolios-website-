"""
Single-file Python tool to capture every frame of a video into one output file.

Supported single-file output formats:
  - zip  : All frames as individual images inside one .zip file (full resolution, low RAM)
  - pdf  : Every frame as a page inside one .pdf file
  - grid : All frames combined into one contact-sheet image (.jpg/.png)

Usage:
  python extract_frames.py "<video_path>"
  python extract_frames.py "<video_path>" --format pdf
  python extract_frames.py "<video_path>" --format grid --cols 20 --thumb-width 180
"""

import argparse
import io
import math
import os
import sys
import zipfile
import cv2
from PIL import Image


DEFAULT_VIDEO = (
    r"c:\Users\PARVEJ ALAM\Desktop\lolo\noolam-saree-app"
    r"\Alagappan _ Web Developer on Instagram_ _Dm for paid website projects 🔥_._._._#viralreels #webdevel.mp4"
)


def iter_frames(video_path: str, step: int = 1):
    """Yield (frame_index, BGR numpy array) from the video."""
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {video_path}")

    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    idx = 0
    saved = 0
    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            if idx % step == 0:
                saved += 1
                yield saved, total, frame
            idx += 1
    finally:
        cap.release()


def save_as_zip(video_path: str, out_path: str, ext: str, quality: int, step: int) -> int:
    """Write every frame directly into a single ZIP file."""
    count = 0
    encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), quality] if ext == "jpg" else []
    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for num, total, frame in iter_frames(video_path, step=step):
            ok, buf = cv2.imencode(f".{ext}", frame, encode_param)
            if not ok:
                raise RuntimeError(f"Failed to encode frame {num}")
            zf.writestr(f"frame_{num:05d}.{ext}", buf.tobytes())
            count = num
            if num % 100 == 0 or num == total:
                print(f"\rProcessed {num}/{total} frames...", end="", flush=True)
    print()
    return count


def save_as_pdf(video_path: str, out_path: str, step: int, max_width: int = 720) -> int:
    """Write every frame as a page into a single PDF file."""
    images = []
    for num, total, frame in iter_frames(video_path, step=step):
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        img = Image.fromarray(rgb)
        if max_width and img.width > max_width:
            ratio = max_width / img.width
            img = img.resize((max_width, int(img.height * ratio)), Image.Resampling.LANCZOS)
        images.append(img)
        if num % 100 == 0 or num == total:
            print(f"\rCollected {num}/{total} frames...", end="", flush=True)
    print()

    if not images:
        raise RuntimeError("No frames captured from video.")

    print("Writing PDF (this may take a few seconds)...")
    images[0].save(out_path, "PDF", resolution=100.0, save_all=True, append_images=images[1:])
    return len(images)


def save_as_grid(
    video_path: str, out_path: str, cols: int, thumb_width: int, step: int, quality: int
) -> int:
    """Combine all frames into a single contact-sheet image."""
    thumbs = []
    for num, total, frame in iter_frames(video_path, step=step):
        h, w = frame.shape[:2]
        thumb_h = max(1, int(h * (thumb_width / w)))
        resized = cv2.resize(frame, (thumb_width, thumb_h), interpolation=cv2.INTER_AREA)
        rgb = cv2.cvtColor(resized, cv2.COLOR_BGR2RGB)
        thumbs.append(Image.fromarray(rgb))
        if num % 100 == 0 or num == total:
            print(f"\rCaptured {num}/{total} frames...", end="", flush=True)
    print()

    if not thumbs:
        raise RuntimeError("No frames captured from video.")

    tw, th = thumbs[0].size
    rows = math.ceil(len(thumbs) / cols)
    sheet = Image.new("RGB", (cols * tw, rows * th), (0, 0, 0))

    for i, thumb in enumerate(thumbs):
        r, c = divmod(i, cols)
        sheet.paste(thumb, (c * tw, r * th))

    sheet.save(out_path, quality=quality)
    return len(thumbs)


def main():
    parser = argparse.ArgumentParser(
        description="Capture every frame of a video into a single file (zip, pdf, or grid)."
    )
    parser.add_argument("video", nargs="?", default=DEFAULT_VIDEO, help="Path to input video")
    parser.add_argument(
        "-f", "--format", choices=["zip", "pdf", "grid"], default="zip",
        help="Single output file format (default: zip)"
    )
    parser.add_argument("-o", "--output", help="Output file path (auto-generated if omitted)")
    parser.add_argument("--step", type=int, default=1, help="Capture every Nth frame (default: 1 = all)")
    parser.add_argument("--ext", choices=["jpg", "png"], default="jpg", help="Image format inside zip (default: jpg)")
    parser.add_argument("--quality", type=int, default=90, help="JPEG quality 1-100 (default: 90)")
    parser.add_argument("--cols", type=int, default=25, help="Columns for grid mode (default: 25)")
    parser.add_argument("--thumb-width", type=int, default=160, help="Thumbnail width for grid mode (default: 160)")
    args = parser.parse_args()

    if not os.path.isfile(args.video):
        print(f"Error: Video file not found: {args.video}", file=sys.stderr)
        sys.exit(1)

    base = os.path.splitext(args.video)[0]
    ext_map = {"zip": ".zip", "pdf": ".pdf", "grid": ".jpg"}
    out_path = args.output or f"{base}_frames{ext_map[args.format]}"

    print(f"Input : {args.video}")
    print(f"Format: {args.format}")
    print(f"Output: {out_path}")

    if args.format == "zip":
        count = save_as_zip(args.video, out_path, args.ext, args.quality, args.step)
    elif args.format == "pdf":
        count = save_as_pdf(args.video, out_path, args.step)
    else:
        count = save_as_grid(args.video, out_path, args.cols, args.thumb_width, args.step, args.quality)

    size_mb = os.path.getsize(out_path) / (1024 * 1024)
    print(f"Done! Saved {count} frames into 1 file: {out_path} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
