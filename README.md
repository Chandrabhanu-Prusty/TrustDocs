# TrustDocs 📄🔍

**Understand Documents. With Proof.**

TrustDocs is an AI-powered document understanding platform that explains legal, financial, and medical documents in simple language while showing exactly where each answer comes from.

---

## 🏗️ Tech Stack

![Tech Stack](frontend/src/components/pictures/techstack.png)

---

## 🏛️ System Architecture

![System Architecture](frontend/src/components/pictures/system%20architecture.png)

---

## ⚙️ Workflow

![Workflow](frontend/src/components/pictures/flow%20diagram.png)

---

## 🌍 Sustainable Development Goals (SDGs)

TrustDocs aligns with the following UN Sustainable Development Goals:

![SDGs Alignment](frontend/src/components/pictures/SDGs.jpeg)

---

## ✨ Features

- **📤 Document Upload** - Upload PDF or Word documents for intelligent processing
- **🤖 AI-Powered Q&A** - Ask questions about your documents and get accurate answers with source citations
- **🌐 Multi-Language Support** - Full support for Indian languages including Hindi, Tamil, Telugu, and more
- **💬 Mixed Language Support** - Understands Hinglish, Tanglish, and other mixed language queries
- **♿ Accessibility Mode** - Built-in accessibility features for inclusive user experience
- **🔒 User Authentication** - Secure login and registration system
- **📊 Document Summaries** - Get quick summaries of uploaded documents

---

## 🛠️ Tech Stack

### Frontend

- **React 19** - Modern UI library
- **Vite** - Fast build tool and dev server
- **React Router** - Client-side routing
- **Tailwind CSS 4** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library

### Backend

- **Node.js** with **Express 5** - Server framework
- **LlamaIndex** - AI document processing and RAG pipeline
- **Ollama** - Local LLM integration
- **Supabase** - Database and authentication
- **FAISS** - Vector similarity search
- **pdf-parse & mammoth** - Document parsing (PDF & Word)

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- [Ollama](https://ollama.ai/) installed and running locally

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/Fahadbhati182/HellFire-s-Club.git
   cd HellFire-s-Club
   ```

2. **Install Backend Dependencies**

   ```bash
   cd backend
   npm install
   ```

3. **Configure Backend Environment**

   Create a `.env` file in the `backend` directory with:

   ```env
   PORT=3000
   NODE_ENV=development
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Install Frontend Dependencies**

   ```bash
   cd ../frontend
   npm install
   ```

5. **Start Ollama** (make sure it's running locally)

   ```bash
   ollama serve
   ```

6. **Run the Backend**

   ```bash
   cd backend
   npm start
   ```

7. **Run the Frontend**
   ```bash
   cd frontend
   npm run dev
   ```

---

## 📡 API Endpoints

| Method | Endpoint       | Description                       |
| ------ | -------------- | --------------------------------- |
| POST   | `/api/upload`  | Upload a PDF or Word document     |
| POST   | `/api/ask`     | Ask a question about the document |
| GET    | `/api/summary` | Get the document summary          |
| GET    | `/api/health`  | Health check endpoint             |

---

## 🌍 Supported Languages

TrustDocs supports all major Indian languages:

- English
- Hindi (हिन्दी)
- Tamil (தமிழ்)
- Telugu (తెలుగు)
- Marathi (मराठी)
- Bengali (বাংলা)
- Gujarati (ગુજરાતી)
- Kannada (ಕನ್ನಡ)
- Malayalam (മലയാളം)
- Punjabi (ਪੰਜਾਬੀ)

Plus support for mixed language queries (Hinglish, Tanglish, etc.)

---

## 📁 Project Structure

```
HellFire-s-Club/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/       # UI components
│   │   ├── context/          # React context (Auth)
│   │   ├── pages/            # Page components
│   │   └── assets/           # Static assets
│   └── package.json
│
├── backend/                  # Node.js backend server
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   ├── controllers/      # Request handlers
│   │   ├── lib/              # Core services
│   │   ├── middleware/       # Express middleware
│   │   ├── routes/           # API routes
│   │   └── utils/            # Utility functions
│   └── package.json
│
└── README.md
```

---

## 👥 Team

**HellFire's Club** - Built for the Fr. Vashi Hackathon

---

## 🤝 Contributing.

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/Fahadbhati182/HellFire-s-Club/issues).

---

<p align="center">Made with ❤️ by HellFire's Club</p>

