import os
import io
import pickle
import base64
from datetime import datetime, date
from typing import Optional, Tuple

import requests
from PIL import Image
import numpy as np
import face_recognition
import cv2
from flask import Flask, request, jsonify
from flask_cors import CORS

# ------------ Config & Setup ------------
EXPRESS_API_BASE = os.environ.get("EXPRESS_API_BASE", "http://192.168.2.115:5000/api") 
EXPRESS_API_TOKEN = os.environ.get("EXPRESS_API_TOKEN", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NCwibmlwIjoiMTIzNDU2NzgiLCJlbWFpbCI6ImNlbGxAYWRtaW4uY29tIiwibmFtYSI6IkNlbGwgVml6eiIsInJvbGVfaWQiOjIsInJvbGVfbmFtZSI6IkhSRCIsImlhdCI6MTc2MzU2OTk1NiwiZXhwIjoxNzYzNjU2MzU2fQ.zQ-qpu1ZmS5AzZH2rf9lezs9yolgkaM4HGIfNdq0ocg") # Jika Express memerlukan token S2S
SIMILARITY_THRESHOLD = float(os.environ.get("SIMILARITY_THRESHOLD", 0.6))
ENC_DIR = os.environ.get("ENC_DIR", "encodings") # Folder untuk cache encoding

os.makedirs(ENC_DIR, exist_ok=True)
app = Flask(__name__)
CORS(app)

# ------------ Utilities Data & Image Processing ------------

def express_headers():
    """Membuat header untuk panggilan Express API"""
    headers = {"Content-Type": "application/json"}
    if EXPRESS_API_TOKEN:
        headers["Authorization"] = f"Bearer {EXPRESS_API_TOKEN}"
    return headers

def decode_b64_image(b64: str) -> np.ndarray:
    """Mengubah string Base64 menjadi numpy array (RGB)"""
    if "," in b64:
        b64 = b64.split(",")[1]
    b = base64.b64decode(b64)
    img = Image.open(io.BytesIO(b)).convert("RGB")
    return np.array(img)

def read_image_from_file_storage(fs) -> np.ndarray:
    """Membaca file yang diupload Flask ke numpy array"""
    img = Image.open(fs.stream).convert("RGB")
    return np.array(img)

def encode_image_to_b64(img_np: np.ndarray) -> str:
    """Mengubah numpy array image (RGB) menjadi string Base64 JPG."""
    _, buffer = cv2.imencode('.jpg', cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR))
    return base64.b64encode(buffer).decode('utf-8')

def resize_for_speed(img_np: np.ndarray, max_side=800) -> np.ndarray:
    """Mengubah ukuran gambar untuk mempercepat komputasi"""
    h, w = img_np.shape[:2]
    if max(h, w) <= max_side:
        return img_np
    scale = max_side / max(h, w)
    new_w, new_h = int(w * scale), int(h * scale)
    return cv2.resize(img_np, (new_w, new_h), interpolation=cv2.INTER_AREA)

def align_face(image_np: np.ndarray) -> np.ndarray:
    """Melakukan rotasi gambar agar wajah sejajar"""
    try:
        landmarks_list = face_recognition.face_landmarks(image_np)
        if not landmarks_list: return image_np
        
        landmarks = landmarks_list[0]
        left_eye = np.mean(landmarks["left_eye"], axis=0)
        right_eye = np.mean(landmarks["right_eye"], axis=0)
        dx, dy = right_eye[0] - left_eye[0], right_eye[1] - left_eye[1]
        angle = np.degrees(np.arctan2(dy, dx))
        eyes_center = ((left_eye[0] + right_eye[0]) / 2, (left_eye[1] + right_eye[1]) / 2)
        M = cv2.getRotationMatrix2D(eyes_center, angle, 1)
        return cv2.warpAffine(image_np, M, (image_np.shape[1], image_np.shape[0]), flags=cv2.INTER_CUBIC)
    except Exception:
        return image_np

def process_and_encode(img_np: np.ndarray) -> Tuple[Optional[np.ndarray], Optional[str]]:
    """Menggabungkan resize, align, dan face encoding"""
    img = resize_for_speed(img_np)
    img = align_face(img)
    encs = face_recognition.face_encodings(img)
    if not encs:
        return None, "face not detected"
    return encs[0], None

def encoding_path(nip: str) -> str:
    """Mendapatkan path file cache encoding berdasarkan NIP"""
    return os.path.join(ENC_DIR, f"{nip}.pkl")

def load_encoding_from_cache(nip: str):
    """Memuat encoding dari cache"""
    p = encoding_path(nip)
    if os.path.exists(p):
        with open(p, "rb") as f:
            return pickle.load(f)
    return None

def save_encoding_to_cache(nip: str, enc):
    """Menyimpan encoding ke cache"""
    p = encoding_path(nip)
    with open(p, "wb") as f:
        pickle.dump(enc, f)

def compare_encodings(enc_profile, enc_selfie) -> Tuple[float, bool]:
    """Membandingkan dua encoding wajah"""
    distance = float(face_recognition.face_distance([enc_profile], enc_selfie)[0])
    similarity = 1 - distance
    match = similarity > SIMILARITY_THRESHOLD
    return similarity, match

# ------------ Endpoints Cache & Utility ------------

@app.route("/encode-profile", methods=["POST"])
def encode_profile():
    """Dipanggil Express saat Tambah/Edit Karyawan untuk precompute encoding"""
    data = request.get_json() or {}
    nip = data.get("nip") or data.get("karyawan_id")
    image_url = data.get("image_url")
    
    if not nip or not image_url:
        return jsonify({"error": "nip and image_url required"}), 400

    try:
        img = requests.get(image_url, timeout=10)
        img.raise_for_status()
        img_np = np.array(Image.open(io.BytesIO(img.content)).convert("RGB"))

        enc, err = process_and_encode(img_np)
        if err:
            return jsonify({"error": f"Encoding failed: {err}"}), 400

        save_encoding_to_cache(nip, enc)
        return jsonify({"success": True, "message": "Encoding saved"}), 201

    except requests.exceptions.HTTPError as e:
        return jsonify({"error": f"Failed to fetch profile image: {e}"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/compare", methods=["POST"])
def compare_faces():
    """Dipanggil Express untuk verifikasi (Model lama)"""
    return jsonify({"error": "Endpoint /compare memerlukan implementasi penuh logic verifikasi (disarankan menggunakan /absensi/clock-in sebagai gantinya)"}), 501

# ------------ Endpoints Absensi (Orchestrator Baru) ------------

def verify_and_get_enc(nip, image_data, is_b64=False):
    """Reusable logic untuk mendapatkan encoding profile dan selfie"""
    
    # 1. Load Profile Encoding (Prioritas: Cache)
    enc_profile = load_encoding_from_cache(nip)

    if enc_profile is None:
        raise Exception("Profile encoding unavailable. Please ensure profile is encoded first.")

    # 2. Compute Selfie Encoding
    if is_b64:
        img2 = decode_b64_image(image_data)
    else:
        img2 = read_image_from_file_storage(image_data)
        
    enc_selfie, err = process_and_encode(img2)
    if err:
        raise ValueError("Face not detected in selfie.")

    # 3. Compare
    similarity, match = compare_encodings(enc_profile, enc_selfie)
    return similarity, match, img2

@app.route("/absensi/clock-in", methods=["POST"])
def flask_clock_in():
    """ Mobile -> Flask -> Express (Submit) -> Mobile"""
    try:
        # Menerima data multipart/form-data dari Mobile
        nip = request.form.get("nip")
        image2_file = request.files.get("image2") 
        lokasi = request.form.get("lokasi_absensi")

        if not nip or not image2_file:
            return jsonify({"error": "NIP and image2 (selfie) required"}), 400

        # 1. Verifikasi Wajah
        try:
            similarity, match, img2 = verify_and_get_enc(nip, image2_file)
        except (ValueError, Exception) as e:
            return jsonify({"success": False, "error": str(e), "message": "Verifikasi wajah gagal"}), 400

        # 2. Jika tidak match, JANGAN POST ke Express
        if not match:
             return jsonify({"success": False, "match": False, "similarity": round(similarity, 3), "message": "Wajah tidak cocok. Absensi dibatalkan."}), 200

        # 3. Siapkan payload untuk Express
        foto_absensi_b64 = encode_image_to_b64(img2) 
        
        payload_to_express = {
            "nip": nip,
            "tanggal": date.today().isoformat(),
            "jam_masuk": datetime.now().isoformat(),
            "jam_keluar": None,
            "menit_terlambat": None, 
            "foto_absensi": foto_absensi_b64, 
            "status_absensi": "Wajah Cocok",
            "similarity_score": round(similarity, 3),
            "lokasi_absensi": lokasi,
        }

        express_url = f"{EXPRESS_API_BASE}/absensi/submit-ai-result" # Ganti sesuai route Express Anda
        try:
            resp = requests.post(express_url, json=payload_to_express, headers=express_headers(), timeout=15)
            resp.raise_for_status()
            express_response = resp.json()

        except requests.exceptions.RequestException as err:
            error_msg = f"Gagal simpan ke Express. Status: {getattr(err.response, 'status_code', 'N/A')}. Respon: {getattr(err.response, 'text', str(err))}"
            print(f"EXPRESS ERROR LOG: {error_msg}")
            return jsonify({"success": False, "match": True, "error": error_msg, "message": "Gagal menyimpan absensi"}), 500

        return jsonify({
            "success": True, 
            "match": True, 
            "similarity": round(similarity, 3), 
            "message": "Absensi Masuk berhasil dicatat!", 
            "express_data": express_response
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/absensi/clock-out", methods=["POST"])
def flask_clock_out():
    """ Mobile -> Flask -> Express (Find then Update) -> Mobile"""
    try:
        nip = request.form.get("nip")
        image2_file = request.files.get("image2") 

        if not nip or not image2_file:
            return jsonify({"error": "NIP and image2 (selfie) required"}), 400

        try:
            similarity, match, img2 = verify_and_get_enc(nip, image2_file)
        except (ValueError, Exception) as e:
            return jsonify({"success": False, "error": str(e), "message": "Verifikasi wajah gagal"}), 400

        if not match:
             return jsonify({"success": False, "match": False, "similarity": round(similarity, 3), "message": "Wajah tidak cocok. Absensi keluar dibatalkan."}), 200

        find_url = f"{EXPRESS_API_BASE}/absensi/find-today-clockin/{nip}" # Asumsi Express memiliki route ini
        try:
            resp_find = requests.get(find_url, headers=express_headers(), timeout=10)
            resp_find.raise_for_status()
            absen_record = resp_find.json()
            absen_id = absen_record.get("id")
            
            if not absen_id:
                return jsonify({"success": False, "message": "Absensi masuk hari ini belum ditemukan."}), 404

        except requests.exceptions.RequestException as err:
            error_msg = f"Gagal cari record absen hari ini. Status: {getattr(err.response, 'status_code', 'N/A')}. Respon: {getattr(err.response, 'text', str(err))}"
            return jsonify({"success": False, "error": error_msg, "message": "Gagal mencari absensi masuk"}), 500

        update_url = f"{EXPRESS_API_BASE}/absensi/{absen_id}"
        payload_update = {
            "jam_keluar": datetime.now().isoformat(),
        }
        
        try:
            resp_update = requests.put(update_url, json=payload_update, headers=express_headers(), timeout=15)
            resp_update.raise_for_status()
            express_response = resp_update.json()

        except requests.exceptions.RequestException as err:
            error_msg = f"Gagal update jam keluar. Status: {getattr(err.response, 'status_code', 'N/A')}. Respon: {getattr(err.response, 'text', str(err))}"
            print(f"EXPRESS ERROR LOG: {error_msg}")
            return jsonify({"success": False, "match": True, "error": error_msg, "message": "Gagal menyimpan jam keluar"}), 500

        return jsonify({
            "success": True, 
            "match": True, 
            "similarity": round(similarity, 3), 
            "message": "Absensi Keluar berhasil dicatat!", 
            "express_data": express_response
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=False, threaded=True)