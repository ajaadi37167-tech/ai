
import os
import json
import urllib.request
import urllib.error

from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

API_KEY = os.environ.get("GEMINI_API_KEY")
MODEL = "gemini-3.5-flash-lite"

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/chat", methods=["POST"])
def chat():
    if not API_KEY:
        return jsonify({
            "error": "GEMINI_API_KEY belum diatur."
        }), 500

    data = request.get_json(silent=True) or {}
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"error": "Pesan kosong."}), 400

    url = (
        "https://generativelanguage.googleapis.com/v1beta/"
        f"models/{MODEL}:generateContent"
    )

    payload = {
        "systemInstruction": {
            "parts": [{
                "text": (
                    "Nama kamu ADIES AI. Kamu adalah asisten "
                    "AI pribadi yang ramah, cerdas, dan membantu. "
                    "Jawab menggunakan Bahasa Indonesia."
                )
            }]
        },
        "contents": [{
            "role": "user",
            "parts": [{"text": message}]
        }]
    }

    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": API_KEY
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(req, timeout=60) as response:
            result = json.loads(response.read().decode("utf-8"))

        reply = result["candidates"][0]["content"]["parts"][0]["text"]
        return jsonify({"reply": reply})

    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")
        return jsonify({"error": detail[:500]}), 502

    except Exception:
        app.logger.exception("Kesalahan saat menghubungi Gemini")
        return jsonify({"error": "Terjadi kesalahan server."}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
