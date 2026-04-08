"""
app.py — Parking LPR System · Main Backend
Routes: /login /logout /detect /entry /exit /records /dashboard /record/<id>
"""

import os
import json
import sqlite3
import hashlib
from datetime import datetime, timedelta
from functools import wraps
from pathlib import Path
from flask import Flask, request, jsonify, session
from flask_cors import CORS

from lpr import detect_plate

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------
app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "lpr-secret-2024-mall-parking")
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
CORS(app, supports_credentials=True, origins=["http://localhost:5173", "http://localhost:3000"])

DB_PATH = Path("parking.db")

# ---------------------------------------------------------------------------
# DB helpers
# ---------------------------------------------------------------------------

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS admins (
                id       INTEGER PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS vehicles (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                plate      TEXT NOT NULL,
                entry_time TEXT NOT NULL,
                exit_time  TEXT,
                duration   REAL,
                cost       REAL,
                status     TEXT DEFAULT 'IN',
                phone      TEXT
            );
        """)

        # Seed default admin  (password = admin123, sha256-hashed)
        pw_hash = hashlib.sha256("admin123".encode()).hexdigest()
        try:
            db.execute(
                "INSERT INTO admins (username, password) VALUES (?, ?)",
                ("admin", pw_hash)
            )
        except sqlite3.IntegrityError:
            pass   # already exists


init_db()

# ---------------------------------------------------------------------------
# Auth decorator
# ---------------------------------------------------------------------------

def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if not session.get("logged_in"):
            return jsonify({"error": "Unauthorized"}), 401
        return f(*args, **kwargs)
    return decorated

# ---------------------------------------------------------------------------
# Billing helper
# ---------------------------------------------------------------------------

def calculate_bill(entry_time_str: str, exit_time_str: str) -> tuple[float, float]:
    """Return (duration_hours_rounded, cost_rupees)."""
    fmt = "%Y-%m-%d %H:%M:%S"
    entry = datetime.strptime(entry_time_str, fmt)
    exit_ = datetime.strptime(exit_time_str, fmt)
    delta  = exit_ - entry
    total_minutes = max(1, delta.total_seconds() / 60)

    # Round up to nearest hour
    import math
    hours = math.ceil(total_minutes / 60)

    if hours <= 1:
        cost = 50.0
    else:
        cost = 50.0 + (hours - 1) * 20.0

    return round(total_minutes / 60, 2), cost

# ---------------------------------------------------------------------------
# SMS (mock → real Twilio later)
# ---------------------------------------------------------------------------

def send_sms(phone: str, message: str):
    print(f"\n📱 SMS to {phone or 'N/A'}:\n{message}\n{'─'*40}")
    # To enable Twilio, uncomment:
    # from twilio.rest import Client
    # client = Client(os.environ["TWILIO_SID"], os.environ["TWILIO_TOKEN"])
    # client.messages.create(body=message, from_=os.environ["TWILIO_FROM"], to=phone)

# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    username = data.get("username", "").strip()
    password = data.get("password", "")
    pw_hash  = hashlib.sha256(password.encode()).hexdigest()

    with get_db() as db:
        row = db.execute(
            "SELECT * FROM admins WHERE username=? AND password=?",
            (username, pw_hash)
        ).fetchone()

    if row:
        session["logged_in"] = True
        session["username"]  = username
        return jsonify({"message": "Login successful", "username": username})
    return jsonify({"error": "Invalid credentials"}), 401


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out"})


@app.route("/detect", methods=["POST"])
@login_required
def detect():
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    f = request.files["image"]
    result = detect_plate(f.read(), f.filename or "upload.jpg")

    if not result["plate"]:
        return jsonify({"error": "No plate detected"}), 422

    return jsonify(result)


@app.route("/entry", methods=["POST"])
@login_required
def entry():
    data  = request.get_json() or {}
    plate = data.get("plate", "").strip().upper()
    phone = data.get("phone", "")

    if not plate:
        return jsonify({"error": "Plate required"}), 400

    # Check if already IN
    with get_db() as db:
        existing = db.execute(
            "SELECT id FROM vehicles WHERE plate=? AND status='IN'", (plate,)
        ).fetchone()
        if existing:
            return jsonify({"error": f"Vehicle {plate} already in parking"}), 409

        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cur = db.execute(
            "INSERT INTO vehicles (plate, entry_time, status, phone) VALUES (?,?,?,?)",
            (plate, now, "IN", phone)
        )
        vid = cur.lastrowid

    return jsonify({
        "id":         vid,
        "plate":      plate,
        "entry_time": now,
        "message":    f"Vehicle {plate} entered successfully"
    })


@app.route("/exit", methods=["POST"])
@login_required
def exit_vehicle():
    data  = request.get_json() or {}
    plate = data.get("plate", "").strip().upper()

    if not plate:
        return jsonify({"error": "Plate required"}), 400

    with get_db() as db:
        row = db.execute(
            "SELECT * FROM vehicles WHERE plate=? AND status='IN' ORDER BY id DESC LIMIT 1",
            (plate,)
        ).fetchone()

        if not row:
            return jsonify({"error": f"No active entry found for {plate}"}), 404

        now            = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        duration, cost = calculate_bill(row["entry_time"], now)

        db.execute(
            """UPDATE vehicles
               SET exit_time=?, duration=?, cost=?, status='OUT'
               WHERE id=?""",
            (now, duration, cost, row["id"])
        )

    sms_msg = (
        f"🚗 Vehicle {plate} exited.\n"
        f"Duration: {duration:.1f} hrs\n"
        f"Fee: ₹{cost:.0f}\n"
        f"Thank you for visiting!"
    )
    send_sms(row["phone"] or "", sms_msg)

    return jsonify({
        "plate":      plate,
        "entry_time": row["entry_time"],
        "exit_time":  now,
        "duration":   duration,
        "cost":       cost,
        "message":    f"Vehicle {plate} exited. Fee: ₹{cost:.0f}"
    })


@app.route("/records", methods=["GET"])
@login_required
def records():
    search = request.args.get("search", "")
    page   = int(request.args.get("page", 1))
    limit  = int(request.args.get("limit", 20))
    offset = (page - 1) * limit

    with get_db() as db:
        if search:
            rows = db.execute(
                """SELECT * FROM vehicles
                   WHERE plate LIKE ?
                   ORDER BY id DESC LIMIT ? OFFSET ?""",
                (f"%{search.upper()}%", limit, offset)
            ).fetchall()
            total = db.execute(
                "SELECT COUNT(*) FROM vehicles WHERE plate LIKE ?",
                (f"%{search.upper()}%",)
            ).fetchone()[0]
        else:
            rows = db.execute(
                "SELECT * FROM vehicles ORDER BY id DESC LIMIT ? OFFSET ?",
                (limit, offset)
            ).fetchall()
            total = db.execute("SELECT COUNT(*) FROM vehicles").fetchone()[0]

    return jsonify({
        "records": [dict(r) for r in rows],
        "total":   total,
        "page":    page,
        "limit":   limit
    })


@app.route("/dashboard", methods=["GET"])
@login_required
def dashboard():
    today = datetime.now().strftime("%Y-%m-%d")

    with get_db() as db:
        # Today's stats
        today_rows = db.execute(
            "SELECT * FROM vehicles WHERE entry_time LIKE ?",
            (f"{today}%",)
        ).fetchall()

        total_today    = len(today_rows)
        active         = sum(1 for r in today_rows if r["status"] == "IN")
        completed      = sum(1 for r in today_rows if r["status"] == "OUT")
        revenue_today  = sum((r["cost"] or 0) for r in today_rows if r["status"] == "OUT")

        # All-time revenue
        all_time_rev = db.execute(
            "SELECT COALESCE(SUM(cost),0) FROM vehicles WHERE status='OUT'"
        ).fetchone()[0]

        # Hourly breakdown for today (for bar chart)
        hourly = {}
        for r in today_rows:
            hour = r["entry_time"][11:13]   # "HH"
            hourly[hour] = hourly.get(hour, 0) + 1

        # Last 7 days revenue (for line chart)
        weekly = []
        for i in range(6, -1, -1):
            d = (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")
            rev = db.execute(
                "SELECT COALESCE(SUM(cost),0) FROM vehicles WHERE exit_time LIKE ? AND status='OUT'",
                (f"{d}%",)
            ).fetchone()[0]
            label = (datetime.now() - timedelta(days=i)).strftime("%a")
            weekly.append({"day": label, "revenue": rev})

    return jsonify({
        "total_today":   total_today,
        "active":        active,
        "completed":     completed,
        "revenue_today": revenue_today,
        "all_time_rev":  all_time_rev,
        "hourly":        [{"hour": k, "count": v} for k, v in sorted(hourly.items())],
        "weekly":        weekly
    })


@app.route("/record/<int:vid>", methods=["DELETE"])
@login_required
def delete_record(vid):
    with get_db() as db:
        db.execute("DELETE FROM vehicles WHERE id=?", (vid,))
    return jsonify({"message": "Record deleted"})


# ---------------------------------------------------------------------------
if __name__ == "__main__":
    app.run(debug=True, port=5000)
