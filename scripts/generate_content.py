import os
import sys
import json
import random

# Force UTF-8 encoding on Windows terminal to prevent UnicodeEncodeError when printing emojis
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except AttributeError:
        pass

# Load Persona
PERSONA_PATH = os.path.join(os.path.dirname(__file__), 'persona.json')
ENV_PATH = os.path.join(os.path.dirname(__file__), '..', '.env')

# Helper: Load .env file if environment variable is not already set
def load_env_file(path=ENV_PATH):
    env = {}
    if not os.path.exists(path):
        return env
    with open(path, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            key, value = line.split('=', 1)
            env[key.strip()] = value.strip().strip('"').strip("'")
    return env

_dotenv = load_env_file()

def get_gemini_api_key():
    return os.getenv("GEMINI_API_KEY") or _dotenv.get("GEMINI_API_KEY")


def load_persona():
    try:
        with open(PERSONA_PATH, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        # Fallback default
        return {
            "name": "Kira",
            "age": 21,
            "location": "Bandung, Indonesia",
            "niche": "Tech & Aesthetic Lifestyle",
            "style": "Casual Streetwear & Minimalist Tech",
            "backstory": "Mahasiswi DKV pencinta setup meja minimalis dan kopi.",
            "talking_style": "Santai, bersahabat, pakai campuran Indonesia-Inggris, emoji ✨, ☕."
        }

# Generate Offline Mode Templates
def generate_offline_content(persona, topic):
    # Templates for caption based on persona talking style
    captions = [
        f"Another day, another hustle ✨ Hari ini aku lagi nyobain {topic} dan jujur langsung jatuh cinta! Cocok banget buat nemenin produktivitas seharian. Menurut kalian gimana? Let me know in the comments! ☕💻 #AestheticTech #{persona['name']}Journal",
        f"Weekend vibes but still coding (or just staring at my setup) 🌿 Cobain {topic} buat workspace baru aku. Desainnya clean banget, pas sama gaya {persona['style']}. Definite 10/10! Rate my setup? 👇 #MinimalistSetup #AestheticWorkspace",
        f"Living in {persona['location']} means looking for the best coffee spots while doing research. Kali ini ditemenin sama {topic}. Suka banget sama feel-nya! Aesthetic but highly functional. ✨ What's your current daily driver? #TechLifestyle #DailyTech"
    ]
    
    selected_caption = random.choice(captions)
    
    # Generate image prompt for Leonardo.ai / Midjourney
    image_prompt = (
        f"A hyper-realistic photography of {persona['name']}, a {persona['age']} years old Indonesian female influencer with {persona['style']}, "
        f"in a modern aesthetic minimalist café in {persona['location']}. She is interacting with {topic}. "
        f"Soft natural lighting, shallow depth of field, high-end commercial tech aesthetic, shot on 85mm lens, f/1.8, 8k resolution, detailed skin texture."
    )
    
    return {
        "caption": selected_caption,
        "image_prompt": image_prompt,
        "mode": "Offline Template Mode"
    }

# Generate Online Mode (Gemini API)
def generate_online_content(persona, topic, api_key):
    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        
        # Using gemini-1.5-flash for speed and reliability
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        prompt = f"""
        Kamu adalah sistem AI pembuat konten untuk AI Influencer bernama {persona['name']}.
        Berikut profil lengkapnya:
        - Nama: {persona['name']}
        - Umur: {persona['age']}
        - Lokasi: {persona['location']}
        - Niche: {persona['niche']}
        - Gaya Berpakaian: {persona['style']}
        - Latar Belakang: {persona['backstory']}
        - Gaya Bicara: {persona['talking_style']}

        TUGAS:
        Buatlah satu postingan Instagram/TikTok yang menarik mengenai topik: "{topic}".
        Keluaran harus berformat JSON dengan struktur persis seperti berikut:
        {{
            "caption": "Tulis caption postingan yang sangat natural, menggunakan gaya bicara AI Influencer di atas, lengkap dengan emoji dan hashtag yang relevan.",
            "image_prompt": "Tulis prompt gambar bahasa Inggris yang SANGAT DETAIL untuk Leonardo.ai atau Midjourney agar menghasilkan foto sang influencer sedang berpose dengan produk/topik tersebut. Pastikan deskripsi visualnya konsisten dengan gaya pakaian dan lokasi sang influencer."
        }}
        
        Catatan: Jangan tambahkan markdown or raw text di luar JSON tersebut agar bisa langsung di-parse.
        """
        
        response = model.generate_content(prompt)
        text = response.text.strip()
        
        # Clean response if markdown code block exists
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()
        
        result = json.loads(text)
        result["mode"] = "Online Gemini AI Mode"
        return result
        
    except Exception as e:
        print(f"[Warning] Gagal menggunakan Gemini API ({str(e)}). Mengalihkan ke mode Offline.", file=sys.stderr)
        return generate_offline_content(persona, topic)

def main():
    if len(sys.argv) < 2:
        topic = "Aesthetic Desk Setup"
    else:
        topic = " ".join(sys.argv[1:])
        
    persona = load_persona()
    api_key = get_gemini_api_key()
    
    if api_key:
        result = generate_online_content(persona, topic, api_key)
    else:
        result = generate_offline_content(persona, topic)
        
    # Output to stdout as pretty JSON so the web app or user can capture it
    print(json.dumps(result, indent=2, ensure_ascii=False))

if __name__ == '__main__':
    main()
