from flask import Flask, render_template, jsonify, request
import requests
import os
from dotenv import load_dotenv

# Cargar .env
load_dotenv()

app = Flask(__name__)

# ============================
#  CLAVES DE MAPBOX
# ============================
MAPBOX_TOKEN = os.getenv("MAPBOX_TOKEN")

# ============================
#  RUTA PRINCIPAL → index.html
# ============================
@app.route("/")
def index():
    return render_template("index.html", mapbox_token=MAPBOX_TOKEN)


# ===================================================================
#  ENDPOINT: OBTENER RUTA (direcciones predefinidas para tus 3 rutas)
# ===================================================================
@app.route("/ruta/<id>")
def obtener_ruta(id):
    rutas = {
        "1": {
            "start": [-70.0199, -15.8402],  # UP
            "end":   [-70.0280, -15.8385]   # Coliseo
        },
        "2": {
            "start": [-70.0268, -15.8395],  # Jr Lima inicio
            "end":   [-70.0245, -15.8400],
        },
        "3": {
            "start": [-70.0275, -15.8400],  # Puno
            "end":   [-70.0360, -15.8545]   # Salcedo
        }
    }

    if id not in rutas:
        return jsonify({"error": "Ruta no encontrada"}), 404

    start = rutas[id]["start"]
    end = rutas[id]["end"]

    url = f"https://api.mapbox.com/directions/v5/mapbox/driving/{start[0]},{start[1]};{end[0]},{end[1]}?geometries=geojson&alternatives=false&overview=full&access_token={MAPBOX_TOKEN}"

    response = requests.get(url)
    return jsonify(response.json())


# ===================================================================
#   ENDPOINT: TRÁFICO (retorna solo la URL de tiles)
# ===================================================================
@app.route("/trafico")
def trafico():
    return jsonify({
        "tiles": f"https://api.mapbox.com/v4/mapbox.mapbox-traffic-v1/{{z}}/{{x}}/{{y}}.png?access_token={MAPBOX_TOKEN}"
    })


# ======================
#  INICIO DE FLASK
# ======================
if __name__ == "__main__":
    app.run(debug=True)
