# 🚗 ParkSense AI — License Plate Recognition Parking Management System

> Enterprise-grade Smart Parking Management for Malls & Shopping Complexes
> Powered by **YOLOv8** + **PaddleOCR** · Built with **Flask** + **React**

---

## ✨ Features

| Feature | Details |
|---|---|
| 🤖 AI Plate Detection | YOLOv8 (detect) + PaddleOCR (read) with fallback mock |
| 🖊️ Manual Correction | Editable plate input with confidence display |
| 🔐 Secure Login | SHA-256 hashed passwords, session-based auth |
| 🚗 Entry System | Image upload → detect → confirm → record |
| 🚪 Exit System | Detect plate → auto-find entry → calculate bill |
| 💰 Billing | ₹50 first hour, ₹20/hr after; rounded up |
| 📱 SMS | Mock console output, plug-in Twilio-ready |
| 📊 Dashboard | Live stats, bar chart (hourly), line chart (weekly) |
| 📋 Records | Search, pagination, delete |

---

## 📁 Project Structure

```
parking-lpr-system/
├── backend/
│   ├── app.py            ← Main Flask app (routes + DB + billing)
│   ├── lpr.py            ← AI pipeline (YOLOv8 + PaddleOCR)
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── styles.css
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── StatsCards.jsx
│       │   ├── Table.jsx
│       │   └── DetectWidget.jsx
│       └── pages/
│           ├── Login.jsx
│           ├── Dashboard.jsx
│           ├── Entry.jsx
│           ├── Exit.jsx
│           └── Records.jsx
└── README.md
```

---

## ⚙️ Setup & Run

### 1. Backend

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run server (port 5000)
python app.py
```

> **Note on AI models:** YOLOv8 downloads `yolov8n.pt` automatically on first run (~6MB).
> PaddleOCR downloads its models (~90MB) on first use.
> If models fail to install, the system **automatically falls back to mock plate generation** for demo purposes.

### 2. Frontend

```bash
cd frontend

npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🔐 Default Login

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `admin123` |

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/login` | Admin login |
| `POST` | `/logout` | Logout |
| `POST` | `/detect` | Upload image, detect plate |
| `POST` | `/entry` | Register vehicle entry |
| `POST` | `/exit` | Process exit + bill |
| `GET` | `/records` | List records (search, paginate) |
| `GET` | `/dashboard` | Stats + chart data |
| `DELETE` | `/record/<id>` | Delete a record |

---

## 💰 Billing Logic

```
Duration ≤ 1 hour  →  ₹50
Duration > 1 hour  →  ₹50 + (hours - 1) × ₹20

Time is always rounded UP to the nearest hour.

Examples:
  45 min  → 1 hr  → ₹50
  1h 10m  → 2 hr  → ₹70
  3h 05m  → 4 hr  → ₹110
```

---

## 🤖 AI Pipeline

```
Image Upload
     │
     ▼
YOLOv8 (yolov8n.pt)
  → Detect vehicle / plate region
  → Crop bounding box
     │
     ▼
PaddleOCR
  → Read text from cropped plate
  → Return plate string + confidence
     │
     ▼
Fallback (if models unavailable)
  → Mock plate generator (deterministic from filename hash)
  → Used for demo / development
```

### Using a dedicated LPR model (optional)

Replace `yolov8n.pt` in `lpr.py` with a fine-tuned license plate detection model:

```python
_yolo_model = YOLO("path/to/license_plate_detector.pt")
```

Popular options: [keremberke/yolov8-license-plate-detection](https://huggingface.co/keremberke/yolov8-license-plate-detection)

---

## 📱 SMS Integration (Twilio)

Currently prints to console. To enable real SMS:

1. Install Twilio: `pip install twilio`
2. Set environment variables:
   ```bash
   export TWILIO_SID=your_account_sid
   export TWILIO_TOKEN=your_auth_token
   export TWILIO_FROM=+1xxxxxxxxxx
   ```
3. Uncomment the Twilio block in `app.py → send_sms()`

---

## 🎨 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11+ · Flask 3 · SQLite |
| AI Detection | Ultralytics YOLOv8 |
| AI OCR | PaddleOCR 2.7 |
| Frontend | React 18 · Vite 5 |
| Charts | Recharts |
| Animations | Framer Motion |
| Icons | Lucide React |
| Fonts | Syne (display) · DM Sans (body) |

---

## 🛠 Development Notes

- The SQLite database (`parking.db`) is auto-created on first run
- Uploaded images are stored in `backend/uploads/`
- Sessions use a secret key — change `SECRET_KEY` env var in production
- CORS is configured for `localhost:5173` and `localhost:3000`

---

## 📸 Screenshots

| Page | Description |
|---|---|
| Login | Animated login with gradient logo |
| Dashboard | Live stats cards + bar + line charts |
| Entry | Image upload → AI detect → confirm |
| Exit | Detect → match → animated bill modal |
| Records | Searchable, paginated history table |

---

*Built for Mall / Shopping Complex parking automation.*
*Minimal files · Maximum visual impact · Enterprise-ready.*
