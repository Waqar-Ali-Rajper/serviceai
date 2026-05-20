# 🔧 ServiceAI
### AI-Powered Service Orchestrator for Pakistan's Informal Economy
Built for Google Antigravity Hackathon 2026

---

## 🎯 Problem
Informal service economy (plumbers, electricians, AC technicians, tutors) 
operates through WhatsApp and phone calls — causing missed bookings, 
poor matching, and no automation.

## 💡 Solution
ServiceAI automates the complete service lifecycle using Google Antigravity:
- Natural language understanding (English, Urdu, Roman Urdu)
- AI-powered provider matching
- Automated booking & confirmation
- Email notifications

## 🤖 Google Antigravity Usage
- **Agent:** ServiceAI-Agent (Vertex AI Agent Builder)
- **Model:** Gemini 2.5 Flash
- **Role:** Intent parsing, provider ranking, booking orchestration
- **Traces:** Full reasoning logs available

## 🏗️ Architecture
User Input → Flutter App → Cloud Run → Vertex AI Agent
→ Intent Parser → Provider Matcher → Booking Agent
→ Firestore → Email Confirmation

## 📱 Features
- Splash, Login, Signup screens
- AI intent extraction with confidence score
- Multi-factor provider ranking (6 factors)
- Strict service filtering
- Real-time agent reasoning trace
- Booking confirmation + email
- Edge case handling

## 🛠️ Tech Stack
| Layer | Technology |
|-------|-----------|
| Mobile App | React Native (Expo) |
| AI/Agents | Google Antigravity (Vertex AI) |
| LLM | Gemini 2.5 Flash |
| Database | Firebase Firestore |
| Email | EmailJS |
| Backend | Cloud Run |

## 👥 Team
- Team Lead: Waqar Ali
- Challenge: Challenge 2 — AI Service Orchestrator

## 🚀 Setup
```bash
npm install
npx expo start
```

## 📋 Matching Factors
1. Service category match (strict)
2. Availability
3. Rating (out of 5)
4. Distance
5. On-time score
6. Budget sensitivity
