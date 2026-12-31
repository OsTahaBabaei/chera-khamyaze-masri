"""Download free-license images from Wikimedia Commons into ./images (stdlib only).
Run: python download_images.py
"""
import json, re, time, html, urllib.parse, urllib.request, urllib.error
from pathlib import Path

API = "https://commons.wikimedia.org/w/api.php"
UA = "ShortVideoImageFetcher/1.0 (personal educational video)"
OUT = Path(__file__).resolve().parent / "images"
PER_TOPIC = 4
TOPICS = {
    "01_yawning_person": "person yawning",
    "02_yawning_baby": "baby yawning",
    "03_yawning_cat": "cat yawning",
    "04_yawning_dog": "dog yawning",
    "05_chimpanzee": "chimpanzee yawn",
    "06_lion": "lion yawning",
    "07_brain": "human brain illustration",
    "08_neuron": "neuron microscope",
    "09_crowd": "people in subway train",
    "10_sleepy": "sleepy student desk",
}

def get(url):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 3:
                raise
            time.sleep(10 * (attempt + 1))

def clean(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()

def free(lic):
    l = lic.lower()
    if "nc" in re.split(r"[\s-]+", l) or "nd" in re.split(r"[\s-]+", l):
        return False
    return l.startswith(("public domain", "cc0", "cc by", "pd"))

def search(query):
    params = {"action": "query", "format": "json", "generator": "search",
              "gsrsearch": query + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 15,
              "prop": "imageinfo", "iiprop": "url|extmetadata|mime", "iiurlwidth": 1920}
    data = json.loads(get(API + "?" + urllib.parse.urlencode(params)))
    pages = data.get("query", {}).get("pages", {}).values()
    return sorted(pages, key=lambda p: p.get("index", 999))

def main():
    OUT.mkdir(exist_ok=True)
    credits, missing = [], []
    for name, query in TOPICS.items():
        n = 0
        try:
            for page in search(query):
                info = (page.get("imageinfo") or [{}])[0]
                meta = info.get("extmetadata", {})
                lic = clean(meta.get("LicenseShortName", {}).get("value"))
                url = info.get("thumburl") or info.get("url")
                if not url or info.get("mime") not in ("image/jpeg", "image/png", "image/tiff") or not free(lic):
                    continue
                ext = ".png" if url.lower().split("?")[0].endswith(".png") else ".jpg"
                try:
                    blob = get(url)
                except OSError as e:
                    print("skip", page.get("title"), e)
                    continue
                n += 1
                fname = f"{name}_{n}{ext}"
                (OUT / fname).write_bytes(blob)
                author = clean(meta.get("Artist", {}).get("value")) or "unknown"
                credits.append(f"{fname} | {page['title']} | {author} | {lic} | {info.get('descriptionurl', '')}")
                print("ok", fname, "-", page["title"])
                time.sleep(1)
                if n >= PER_TOPIC:
                    break
        except (OSError, ValueError) as e:
            print("error", name, e)
        if n == 0:
            missing.append(name)
    (OUT / "credits.txt").write_text("\n".join(credits) + "\n", encoding="utf-8")
    print(f"\n{len(credits)} images saved to {OUT}")
    if missing:
        print("No image for:", ", ".join(missing))

if __name__ == "__main__":
    main()
