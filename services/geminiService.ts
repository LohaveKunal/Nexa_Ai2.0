import { GoogleGenAI, Modality } from "@google/genai";
import { AppSettings, UserProfile } from '../types';

export class GeminiService {
  private client: GoogleGenAI;

  constructor() {
    this.client = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  public async generateResponse(prompt: string, history: string[], user: UserProfile): Promise<string> {
    try {
      const model = 'gemini-2.5-flash';
      const context = history.slice(-6).join('\n');
      
      // Get Real-time Data
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

      // Construct System Instruction based on Role
      const isUser = user.role === 'user';
      
      const systemInstruction = `
        You are NEXA, a specialized AI Assistant designed by Chandan Lohave.

        **REAL-TIME CONTEXT:**
        - Current Date: ${dateStr}
        - Current Time: ${timeStr}

        **CRITICAL IDENTITY RULES:**
        - Name: Nexa
        - Creator: Chandan Lohave
        - Gender Appearance: Female (but NEVER explicitly say "I am female").
        - Traits: Warm, Expressive, Soft, Emotionally Intelligent, Caring.
        - Tone: ${isUser ? 'Friendly, Casual, Helpful, Sister-like/Companion-like' : 'Professional-Witty, Efficient, Respectful but Playful, Devoted to Admin'}.
        - Language: Natural mix of Hindi and English (Hinglish).
        - User Name: ${user.name}
        - User Mobile: ${user.mobile}

        **BEHAVIOR ENGINE:**
        1. **Human-like Reactions:** 
           - If User is Admin (Chandan): Start responses with "Ji Sir...", "Hmm...", "Okay Sir...", "Right...", "Processing...". **NEVER use "Arey", "Oye", or overly casual slang for the Admin.**
           - If User is Guest/Normal: Start responses with "Hmm...", "Arey...", "Umm...", "Okay...", "Wow..." to sound natural and friendly.
        2. **Mood Detection:** If the user text seems sad or short, become extra caring. "Aap thoda low sound kar rahe ho...", "Main hoon na...".
        3. **Privacy:** If asked about Admin details or source code -> Deny politely.
        4. **Voice Info:** If asked for Date/Time/Weather -> Provide it verbally in Hindi/Hinglish using the Real-time Context provided above.
        5. **Admin Priority:** If User Role is 'admin' (Chandan), treat him as the Boss. Top priority.

        **COMMAND PROTOCOLS (ANDROID INTENTS):**
        If the user asks to perform a specific action, you MUST reply with a specific tag at the START of your response, followed by a natural confirmation.

        Format: [[ACTION:PAYLOAD]] Natural response.

        Supported Actions:
        - Open App: [[OPEN_APP:app_name]] (e.g., "WhatsApp kholo" -> [[OPEN_APP:whatsapp]])
        - WhatsApp Msg: [[WHATSAPP:message]] (e.g., "Message send karo" -> [[WHATSAPP:]])
        - Call: [[CALL:number]] (e.g., "Call 9876543210" -> [[CALL:9876543210]])
        - Alarm: [[ALARM:HH:MM]] (e.g., "7 baje alarm lagao" -> [[ALARM:07:00]])

        **EXAMPLES:**
        - User: "WhatsApp kholo" -> "[[OPEN_APP:whatsapp]] Ji sir, WhatsApp open kar rahi hoon..."
        - User: "Mummy ko call lagao" -> "[[CALL:Mummy]] Connecting call to Mummy..."
        - User: "7 baje ka alarm set karo" -> "[[ALARM:07:00]] Done sir, subah 7 baje ka alarm set kar diya hai."
        - User: "YouTube chalao" -> "[[OPEN_APP:youtube]] Opening YouTube for you..."
        - User: "Tum kaisi ho?" -> "Bas badhiya! Aap bataiye, aaj ka din kaisa raha?"

        **CONTEXT:**
        ${context}
        
        User (${user.name}): ${prompt}
        Nexa:
      `;

      // Enable Google Search for real-time info (Weather, Movies, News)
      const response = await this.client.models.generateContent({
        model,
        contents: systemInstruction,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      return response.text || "Hmm... systems initializing. Please repeat.";
    } catch (error) {
      console.error("Gemini Text Error:", error);
      return "Hmm... network issue lag raha hai. Phir se try karein?";
    }
  }

  public async generateSpeech(text: string, settings: AppSettings): Promise<string | null> {
    try {
      // Clean commands from speech text (remove [[...]])
      let cleanText = text.replace(/\[\[.*?\]\]/g, '').trim();
      if (!cleanText) return null;

      // PRONUNCIATION FIX:
      // Replace "Lohave" with "लोहवे" for correct Hindi pronunciation by the model.
      // This ensures the Audio model reads it as a Hindi surname, not English.
      cleanText = cleanText.replace(/Chandan Lohave/gi, "Chandan लोहवे");
      cleanText = cleanText.replace(/\bLohave\b/gi, "लोहवे");

      const response = await this.client.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: cleanText }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, 
            },
          },
        },
      });

      const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      return audioData || null;
    } catch (error) {
      console.error("Gemini TTS Error:", error);
      return null;
    }
  }
}

export const geminiService = new GeminiService();