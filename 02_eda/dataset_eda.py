import os
import json
import pandas as pd
import numpy as np
from PIL import Image
import matplotlib.pyplot as plt
import seaborn as sns

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

def run_exploratory_analysis(
    dataset_dir: str = os.path.join(ROOT_DIR, "dataset"),
    output_dir: str = os.path.join(ROOT_DIR, "outputs", "eda")
):
    """
    Milestone 1 & Module 10: Complete Exploratory Data Analysis (EDA) for DermAI dataset.
    Automatically locates metadata CSV and image folders inside dataset/, checks missingness,
    class balance, image dimensions, RGB channel statistics, and exports summary charts + JSON report.
    """
    os.makedirs(output_dir, exist_ok=True)
    csv_files = []
    image_records = []

    for root, _, files in os.walk(dataset_dir):
        for fname in files:
            fpath = os.path.join(root, fname)
            if fname.lower().endswith(".csv"):
                csv_files.append(fpath)
            elif fname.lower().endswith((".png", ".jpg", ".jpeg")):
                image_records.append((fname, fpath))

    print("=" * 65)
    print("  DERMAI - EXPLORATORY DATA ANALYSIS (EDA) ENGINE")
    print("=" * 65)
    print(f"Dataset Root       : {dataset_dir}")
    print(f"Discovered CSVs    : {len(csv_files)} -> {csv_files}")
    print(f"Discovered Images  : {len(image_records)}")

    if not csv_files and not image_records:
        print("No dataset files found yet. Place your metadata CSV and image folders inside 'dataset/' and re-run.")
        return {"status": "empty_dataset", "message": "Place CSV and images inside dataset/ directory."}

    eda_summary = {
        "total_images_found": len(image_records),
        "csv_files": csv_files,
    }

    if csv_files:
        df = pd.read_csv(csv_files[0])
        print(f"\nLoaded Metadata Shape: {df.shape[0]} rows x {df.shape[1]} columns")
        print("Columns:", list(df.columns))

        missing_counts = df.isnull().sum().to_dict()
        eda_summary["shape"] = {"rows": int(df.shape[0]), "cols": int(df.shape[1])}
        eda_summary["missing_values"] = {k: int(v) for k, v in missing_counts.items() if v > 0}

        label_col = next((c for c in ["diagnostic", "dx", "label", "class", "target"] if c in df.columns), None)
        if label_col:
            class_dist = df[label_col].value_counts()
            imbalance_ratio = round(float(class_dist.max() / max(class_dist.min(), 1)), 2)
            eda_summary["label_column"] = label_col
            eda_summary["class_distribution"] = class_dist.to_dict()
            eda_summary["imbalance_ratio"] = imbalance_ratio

            print(f"\nClass Distribution ({label_col}) [Imbalance Ratio: {imbalance_ratio}:1]:")
            print(class_dist)

            plt.figure(figsize=(9, 4.5))
            sns.barplot(x=class_dist.index, y=class_dist.values, hue=class_dist.index, palette="viridis", legend=False)
            plt.title(f"DermAI Dataset Class Distribution ({label_col})")
            plt.xlabel("Skin Condition Class")
            plt.ylabel("Sample Count")
            plt.xticks(rotation=25)
            plt.tight_layout()
            plt.savefig(os.path.join(output_dir, "01_class_distribution.png"))
            plt.close()

        age_col = next((c for c in ["age", "age_approx"] if c in df.columns), None)
        if age_col:
            plt.figure(figsize=(8, 4))
            sns.histplot(df[age_col].dropna(), bins=25, kde=True, color="#0d9488")
            plt.title("Patient Age Distribution in Dataset")
            plt.xlabel("Age (Years)")
            plt.tight_layout()
            plt.savefig(os.path.join(output_dir, "02_age_distribution.png"))
            plt.close()

    sample_imgs = image_records[:300]
    widths, heights, means_r, means_g, means_b = [], [], [], [], []
    corrupt_count = 0

    for _, p in sample_imgs:
        try:
            with Image.open(p) as im:
                im_rgb = im.convert("RGB")
                w, h = im_rgb.size
                widths.append(w)
                heights.append(h)
                arr = np.asarray(im_rgb, dtype=np.float32) / 255.0
                means_r.append(float(arr[:, :, 0].mean()))
                means_g.append(float(arr[:, :, 1].mean()))
                means_b.append(float(arr[:, :, 2].mean()))
        except Exception:
            corrupt_count += 1

    if widths:
        eda_summary["image_stats_sample"] = {
            "sampled_count": len(widths),
            "corrupt_images": corrupt_count,
            "avg_resolution": f"{int(np.mean(widths))}x{int(np.mean(heights))}",
            "min_resolution": f"{int(np.min(widths))}x{int(np.min(heights))}",
            "max_resolution": f"{int(np.max(widths))}x{int(np.max(heights))}",
            "rgb_channel_means": [round(float(np.mean(means_r)), 4), round(float(np.mean(means_g)), 4), round(float(np.mean(means_b)), 4)]
        }

    report_json = os.path.join(output_dir, "eda_summary_report.json")
    with open(report_json, "w") as jf:
        json.dump(eda_summary, jf, indent=2)

    print(f"\nEDA Complete! Reports & charts saved inside: {output_dir}")
    return eda_summary

if __name__ == "__main__":
    run_exploratory_analysis()
