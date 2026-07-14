# Contributing to FinRecovery AI

We welcome contributions to the AI-Powered Debt Relief & Financial Recovery Platform! To ensure a productive environment, please review the following guidelines.

---

## 🚀 Development Setup

### Backend Setup
1. Clone the repository and navigate to `server/`.
2. Set up a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```
3. Copy `.env.example` to `.env` and fill in:
   - `GEMINI_API_KEY`
   - `JWT_SECRET`
4. Start the development server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup
1. Navigate to the `client/` folder.
2. Install packages:
   ```bash
   npm install
   ```
3. Run the development build:
   ```bash
   npm run dev
   ```

---

## 🎨 Coding Standards

### Python (Backend)
- Follow **PEP 8** style guidelines.
- Use explicit type hints for function arguments and return types.
- Ensure all database interactions leverage dependency injection with `get_db`.
- Return proper FastAPI `HTTPException` responses with descriptive status codes instead of generic `500` outputs.

### JavaScript/React (Frontend)
- Write modular, functional React components.
- Style using utility classes in Tailwind CSS, keeping the professional Glassmorphism theme consistent.
- Ensure all API calls handle load states, error triggers, and trigger toast alerts.
- Use clean semantic HTML elements.
- Verify responsiveness across mobile, tablet, and desktop layouts.

---

## 📦 Pull Request Process

1. Create a descriptive feature branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. Commit your changes using meaningful descriptions:
   - `feat: add PDF export for negotiation letters`
   - `fix: correct DTI calculation on zero income`
3. Push to your fork and submit a Pull Request.
4. Ensure the React project compiles (`npm run build`) and no console errors occur before merging.
