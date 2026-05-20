const GEMINI_API_KEY = 'AIzaSyBO2z9u7nLBsOYGAPj1MM1MqpsQbdKxoxA'
const PROJECT_ID = 'ai-service-hack';
const AGENT_ID = 'agent_1779201944796';
const LOCATION = 'us-central1';

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

export interface ParsedIntent {
  service_type: string;
  location: string;
  time: string;
  urgency: string;
  budget_sensitive: boolean;
  confidence: number;
  reasoning: string;
}

export interface RankedProvider {
  id: string;
  name: string;
  service: string;
  area: string;
  rating: number;
  distance: number;
  available: boolean;
  price: number;
  onTimeScore: number;
  cancellationRate: number;
  phone: string;
  matchScore: number;
  matchReason: string;
}

export const parseUserIntent = async (query: string): Promise<ParsedIntent> => {
  try {
    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are ServiceAI, an intelligent service matching agent for Pakistan.
You understand English, Urdu, and Roman Urdu.
Extract service request details and return ONLY valid JSON, nothing else.

User request: "${query}"

Return exactly this JSON structure:
{
  "service_type": "extracted service type in English",
  "location": "extracted location or Unknown",
  "time": "extracted time preference or Flexible",
  "urgency": "normal or high",
  "budget_sensitive": false,
  "confidence": 0.95,
  "reasoning": "brief explanation of extraction"
}

Examples:
- "Mujhe kal AC technician chahiye G-13 mein" → service_type: "AC Technician", location: "G-13"
- "urgent plumber F-7 abhi chahiye" → service_type: "Plumber", urgency: "high"
- "budget mein electrician chahiye" → budget_sensitive: true
- "I need a tutor tomorrow" → service_type: "Tutor", time: "tomorrow"`
          }]
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 300
        }
      })
    });

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);
    return parsed;

  } catch (error) {
    console.log('Intent parsing failed, using fallback:', error);
    return {
      service_type: 'General Service',
      location: 'Unknown',
      time: 'Flexible',
      urgency: 'normal',
      budget_sensitive: false,
      confidence: 0.5,
      reasoning: 'Fallback: Could not parse request'
    };
  }
};

export const matchProviders = (
  providers: any[],
  intent: ParsedIntent
): RankedProvider[] => {
  const serviceMap: { [key: string]: string[] } = {
    'ac': ['ac technician', 'ac', 'air condition', 'coolac', 'icecool'],
    'plumber': ['plumber', 'plumbing', 'pipe'],
    'electrician': ['electrician', 'electric', 'powerfix'],
    'tutor': ['tutor', 'teacher', 'home tutor'],
    'beautician': ['beautician', 'beauty', 'salon'],
  };

  const serviceQuery = intent.service_type.toLowerCase();
  
  // Find which category user wants
  let targetCategory = '';
  for (const [key, vals] of Object.entries(serviceMap)) {
    if (serviceQuery.includes(key) || vals.some(v => serviceQuery.includes(v))) {
      targetCategory = key;
      break;
    }
  }

  return providers
    .filter((p: any) => {
      // STRICT filter — only matching service
      if (!targetCategory) return true;
      const ps = p.service.toLowerCase();
      const keywords = serviceMap[targetCategory] || [];
      return ps.includes(targetCategory) || keywords.some(k => ps.includes(k));
    })
    .map((p: any) => {
      let score = 0;
      let reasons: string[] = [];

      if (p.available) { score += 20; reasons.push('Available'); }
      score += (p.rating / 5) * 25;
      if (p.rating >= 4.5) reasons.push('Top rated');
      score += Math.max(0, 15 - p.distance * 2);
      if (p.distance < 2) reasons.push('Nearby');
      score += (p.onTimeScore / 100) * 10;
      if (p.onTimeScore >= 90) reasons.push('Highly reliable');
      if (intent.budget_sensitive && p.price < 1500) {
        score += 10; reasons.push('Budget friendly');
      }
      if (p.cancellationRate < 3) { score += 5; reasons.push('Low cancellation'); }

      return { ...p, matchScore: Math.round(score), matchReason: reasons.join(' • ') };
    })
    .sort((a: any, b: any) => b.matchScore - a.matchScore);
};