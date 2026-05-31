# Digital Signature System (DSA)

This is a full-stack production-ready MERN application demonstrating the Digital Signature Algorithm (DSA) for Information and Network Security (INS).

## Tech Stack
- **Frontend**: React.js (Vite + Tailwind CSS + Recharts)
- **Backend**: Node.js (Express + MongoDB)
- **Security**: DSA (Crypto module), JWT, bcrypt, AES-256 for private key protection.

## Setup Instructions

### 1. Database Setup
Make sure you have MongoDB running locally on `mongodb://127.0.0.1:27017` or update the `MONGO_URI` in `backend/.env`.

### 2. Run Backend
```bash
cd backend
npm install
node server.js
```
(Or use `npm run dev` if you have nodemon installed globally or configured in package.json)

### 3. Run Frontend
Open a new terminal.
```bash
cd frontend
npm install
npm run dev
```

## Features
1. **User Authentication**: Secure JWT-based login and registration.
2. **Key Management**: Generates 2048-bit DSA keys per user. Private keys are encrypted using AES-256 before storage in MongoDB.
3. **Document Signing**: Uses SHA-256 to hash the uploaded file (text, pdf, image, etc.) and signs it with the user's private key.
4. **Signature Verification**: Verifies the signature of an uploaded file using the public key.
5. **Attack Simulation**: Demonstrates a message tampering attack. Modifying a file will cause the signature verification to fail because the SHA-256 hash changes, thus protecting message integrity.
6. **Performance Analytics**: Visualizes the execution time difference between signing and verifying documents using charts.

## Deployment Notes
- For Vercel (Frontend): Just point it to the `frontend` directory and use the Vite preset.
- For Render (Backend): Point it to the `backend` directory, set the start command to `node server.js`, and add the environment variables (`PORT`, `MONGO_URI`, `JWT_SECRET`, `ENCRYPTION_KEY`).
