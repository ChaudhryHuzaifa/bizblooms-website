import os
import shutil
from pathlib import Path
from PIL import Image

def get_valid_service_id():
    """Ask user for service ID (e.g., logo-design, seo, business-websites)"""
    while True:
        service_id = input("Enter service ID (e.g., logo-design, seo, business-websites): ").strip().lower()
        if service_id:
            return service_id
        print("Service ID cannot be empty. Try again.")

def get_image_files(source_folder):
    """Get all image files from source folder (sorted by name)."""
    extensions = ('.jpg', '.jpeg', '.png', '.webp', '.bmp', '.tiff')
    files = [f for f in os.listdir(source_folder) if f.lower().endswith(extensions)]
    files.sort()
    if len(files) != 7:
        print(f"⚠️ Warning: Found {len(files)} images in '{source_folder}', expected 7.")
        proceed = input("Continue anyway? (y/n): ").strip().lower()
        if proceed != 'y':
            exit()
    return files[:7]

def convert_to_jpg(input_path, output_path):
    """Convert any image to JPG (RGB, white background for transparency)."""
    try:
        with Image.open(input_path) as img:
            # Convert RGBA to RGB (fill transparent areas with white)
            if img.mode in ('RGBA', 'LA', 'P'):
                # Create a white background
                rgb_img = Image.new('RGB', img.size, (255, 255, 255))
                # Paste the image using alpha as mask if available
                if img.mode == 'RGBA':
                    rgb_img.paste(img, mask=img.split()[-1])
                elif img.mode == 'P':
                    img = img.convert('RGBA')
                    rgb_img.paste(img, mask=img.split()[-1])
                else:
                    rgb_img.paste(img)
                img = rgb_img
            elif img.mode != 'RGB':
                img = img.convert('RGB')
            img.save(output_path, 'JPEG', quality=90)
        return True
    except Exception as e:
        print(f"❌ Error converting {input_path}: {e}")
        return False

def rename_and_convert(service_id, source_folder, dest_folder, image_files):
    """Convert each image to JPG and save as service-id-N.jpg."""
    converted = []
    for idx, old_name in enumerate(image_files, start=1):
        old_path = Path(source_folder) / old_name
        new_name = f"{service_id}-{idx}.jpg"
        new_path = Path(dest_folder) / new_name

        # Check if destination file already exists
        if new_path.exists():
            overwrite = input(f"⚠️ '{new_name}' already exists. Overwrite? (y/n): ").strip().lower()
            if overwrite != 'y':
                print(f"Skipping {old_name}")
                continue

        # Convert and save
        if convert_to_jpg(old_path, new_path):
            converted.append(new_name)
            print(f"✅ Converted & saved: {old_name} → {new_name}")
        else:
            print(f"❌ Failed to convert {old_name}")

    print(f"\n📦 Done! {len(converted)} images converted to JPG for service '{service_id}'.")
    print(f"   Destination: {dest_folder}")

def main():
    print("=" * 60)
    print("📸 Service Image Converter → JPG & Renamer")
    print("=" * 60)

    # Source folder (where your raw images are)
    default_source = "source_images"
    source = input(f"Source folder containing the 7 images (default: '{default_source}'): ").strip()
    if not source:
        source = default_source
    if not os.path.isdir(source):
        print(f"❌ Error: Folder '{source}' does not exist.")
        return

    # Destination folder (where index.html is)
    default_dest = "."
    dest = input(f"Destination folder (default: current folder '{default_dest}'): ").strip()
    if not dest:
        dest = default_dest
    if not os.path.isdir(dest):
        print(f"❌ Error: Destination folder '{dest}' does not exist.")
        return

    # Service ID
    service_id = get_valid_service_id()

    # Get image files from source
    image_files = get_image_files(source)
    if not image_files:
        print("❌ No image files found in source folder.")
        return

    print(f"\n📂 Found {len(image_files)} images:")
    for f in image_files:
        print(f"   - {f}")

    confirm = input(f"\nConvert these to JPG, rename to '{service_id}-1.jpg' … '{service_id}-{len(image_files)}.jpg', and save to '{dest}'? (y/n): ").strip().lower()
    if confirm == 'y':
        rename_and_convert(service_id, source, dest, image_files)
    else:
        print("❌ Cancelled.")

if __name__ == "__main__":
    main()