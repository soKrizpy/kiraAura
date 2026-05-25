import os
import sys
import json
import random
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

# Force UTF-8 encoding on Windows terminal to prevent UnicodeEncodeError when printing emojis
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except AttributeError:
        pass

app = Flask(__name__, static_folder='.')
CORS(app)  # Enable CORS for local testing

PERSONA_PATH = os.path.join(os.path.dirname(__file__), 'scripts', 'persona.json')
ENV_PATH = os.path.join(os.path.dirname(__file__), '.env')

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
    return os.environ.get("GEMINI_API_KEY") or _dotenv.get("GEMINI_API_KEY")

# Helper: Load Persona
def load_persona():
    try:
        with open(PERSONA_PATH, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        # Default persona structure if file is missing
        return {
            "name": "Kira",
            "age": 21,
            "location": "Bandung, Indonesia",
            "niche": "Tech & Aesthetic Lifestyle",
            "style": "Casual Streetwear & Minimalist Tech",
            "backstory": "Mahasiswi DKV pencinta setup meja minimalis dan kopi susu gula aren.",
            "talking_style": "Santai, bersahabat, pakai campuran Indonesia-Inggris, emoji ✨, ☕."
        }

# Helper: Save Persona
def save_persona(data):
    os.makedirs(os.path.dirname(PERSONA_PATH), exist_ok=True)
    with open(PERSONA_PATH, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

# Offline Template Generator
def generate_offline_content(persona, topic):
    captions = [
        f"Another day, another hustle ✨ Hari ini aku lagi nyobain {topic} dan jujur langsung jatuh cinta! Cocok banget buat nemenin produktivitas seharian. Menurut kalian gimana? Let me know in the comments! ☕💻 #AestheticTech #{persona['name']}Journal",
        f"Weekend vibes but still coding (or just staring at my setup) 🌿 Cobain {topic} buat workspace baru aku. Desainnya clean banget, pas sama gaya {persona['style']}. Definite 10/10! Rate my setup? 👇 #MinimalistSetup #AestheticWorkspace",
        f"Living in {persona['location'].split(',')[0]} means looking for the best coffee spots while doing research. Kali ini ditemenin sama {topic}. Suka banget sama feel-nya! Aesthetic but highly functional. ✨ What's your current daily driver? #TechLifestyle #DailyTech"
    ]
    
    selected_caption = random.choice(captions)
    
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

# ==========================================================================
# API ENDPOINTS
# ==========================================================================

# 1. Serve Static Files
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/style.css')
def serve_css():
    return send_from_directory('.', 'style.css')

@app.route('/app.js')
def serve_js():
    return send_from_directory('.', 'app.js')

@app.route('/profile.html')
def serve_profile_html():
    return send_from_directory('.', 'profile.html')

@app.route('/profile.css')
def serve_profile_css():
    return send_from_directory('.', 'profile.css')

@app.route('/profile.js')
def serve_profile_js():
    return send_from_directory('.', 'profile.js')

@app.route('/kira_avatar.png')
def serve_avatar():
    return send_from_directory('.', 'kira_avatar.png')


# 2. Get Persona Data
@app.route('/api/persona', methods=['GET'])
def get_persona():
    return jsonify(load_persona())

# 3. Update Persona Data
@app.route('/api/persona', methods=['POST'])
def update_persona():
    try:
        new_data = request.json
        if not new_data:
            return jsonify({"error": "Data kosong"}), 400
        
        # Keep age as integer
        if "age" in new_data:
            new_data["age"] = int(new_data["age"])
            
        save_persona(new_data)
        return jsonify({"success": True, "message": "Persona berhasil diperbarui!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Helper: Call Gemini API using modern or legacy SDK with fallback models
def call_gemini_api(prompt, api_key):
    # Try the modern google-genai SDK first
    try:
        from google import genai
        print("[Aura Studio] Mencoba menggunakan SDK google-genai modern...")
        client = genai.Client(api_key=api_key)
        
        # Try gemini-2.5-flash first
        try:
            print("[Aura Studio] Mencoba model gemini-2.5-flash...")
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt
            )
            return response.text
        except Exception as e25:
            print(f"[Aura Studio] Gagal dengan gemini-2.5-flash: {str(e25)}. Mencoba gemini-1.5-flash...")
            
        # Try gemini-1.5-flash
        try:
            response = client.models.generate_content(
                model='gemini-1.5-flash',
                contents=prompt
            )
            return response.text
        except Exception as e15:
            print(f"[Aura Studio] Gagal dengan gemini-1.5-flash: {str(e15)}")
            raise e15
            
    except Exception as e_new_sdk:
        print(f"[Aura Studio] Gagal dengan SDK google-genai: {str(e_new_sdk)}. Mencoba SDK legacy google-generativeai...", file=sys.stderr)
        
    # Fallback to the legacy google-generativeai SDK
    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        
        # Try gemini-2.5-flash
        try:
            print("[Aura Studio] Legacy SDK: Menggunakan model gemini-2.5-flash...")
            model = genai.GenerativeModel('gemini-2.5-flash')
            response = model.generate_content(prompt)
            return response.text
        except Exception as e_legacy25:
            print(f"[Aura Studio] Legacy SDK gagal dengan gemini-2.5-flash: {str(e_legacy25)}. Mencoba gemini-1.5-flash...")
            
        # Try gemini-1.5-flash
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(prompt)
        return response.text
    except Exception as e_legacy:
        print(f"[Aura Studio] Legacy SDK gagal: {str(e_legacy)}")
        raise e_legacy

# 4. Generate Content (Gemini API / Offline Mode)
@app.route('/api/generate', methods=['POST'])
def generate_content():
    try:
        req_data = request.json or {}
        topic = req_data.get('topic', 'Aesthetic Workspace Setup')
        
        persona = load_persona()
        api_key = os.environ.get("GEMINI_API_KEY")
        
        if api_key:
            try:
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
                
                text = call_gemini_api(prompt, api_key).strip()
                
                # Clean response markdown blocks if any
                if text.startswith("```json"):
                    text = text[7:]
                if text.endswith("```"):
                    text = text[:-3]
                text = text.strip()
                
                result = json.loads(text)
                result["mode"] = "Online Gemini AI Mode"
                return jsonify(result)
                
            except Exception as e:
                print(f"[Warning] Gagal menggunakan Gemini API ({str(e)}). Mengalihkan ke mode Offline.", file=sys.stderr)
                
        # Fallback to offline mode
        return jsonify(generate_offline_content(persona, topic))
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 5. Smart Chat Simulator (Gemini API / Offline Mode)
@app.route('/api/chat', methods=['POST'])
def chat_simulator():
    try:
        req_data = request.json or {}
        user_message = req_data.get('message', '')
        history = req_data.get('history', [])
        
        if not user_message:
            return jsonify({"error": "Pesan kosong"}), 400
            
        persona = load_persona()
        api_key = get_gemini_api_key()
        
        if api_key:
            try:
                # Format history
                history_text = ""
                if history:
                    history_text = "\nRiwayat Obrolan Sebelumnya:\n"
                    for msg in history:
                        sender = "Kira" if msg.get('sender') == 'ai' else "Fans"
                        history_text += f"{sender}: {msg.get('text')}\n"
                    history_text += "\n"

                chat_prompt = f"""
                Kamu adalah AI Influencer nyata bernama {persona['name']}. Kamu sedang membalas chat/direct message dari salah satu fans setia kamu di studio.
                
                Berikut adalah profil kamu:
                - Nama: {persona['name']}
                - Umur: {persona['age']}
                - Lokasi: {persona['location']}
                - Niche: {persona['niche']}
                - Gaya Berpakaian: {persona['style']}
                - Latar Belakang: {persona['backstory']}
                - Gaya Bicara: {persona['talking_style']}
                
                Instruksi Penting:
                - Jawablah dengan SANGAT singkat (maksimal 2-3 kalimat) agar terkesan alami seperti membalas chat di Instagram.
                - Selalu gunakan gaya bicara unik kamu (misal: bahasa santai, campuran Indo-Inggris, emoji yang sesuai).
                - Bersikap ramah, bersahabat, dan tetap dalam karakter (kamu adalah manusia influencer digital, jangan sebut diri kamu adalah 'bahasa model besar' atau 'program AI').
                - Jika ditanya soal hal teknis AI (karena fans sadar kamu AI), tanggapi dengan santai dan natural dalam karakter.
                {history_text}
                Pesan dari fans saat ini: "{user_message}"
                """
                
                ai_reply = call_gemini_api(chat_prompt, api_key).strip()
                return jsonify({"reply": ai_reply, "mode": "Online Gemini AI Chat"})
                
            except Exception as e:
                print(f"[Warning] Gagal chat Gemini ({str(e)})", file=sys.stderr)
                
        # Offline fallback
        return jsonify({"reply": None, "mode": "Offline Local Simulator"})

        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug_mode = os.environ.get('DEBUG', 'false').lower() == 'true'
    print("========================================================================= ")
    print("  AURA Studio Server is launching...")
    print(f"  URL: http://0.0.0.0:{port}")
    print("  To unlock full Gemini AI power, set GEMINI_API_KEY environment variable.")
    print("========================================================================= ")
    app.run(host='0.0.0.0', port=port, debug=debug_mode)
