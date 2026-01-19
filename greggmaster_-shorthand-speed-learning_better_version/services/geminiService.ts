
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { MnemonicResponse, ShorthandStroke } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;
  private audioContext: AudioContext | null = null;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  private getAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    return this.audioContext;
  }

  async generateMnemonic(stroke: ShorthandStroke): Promise<MnemonicResponse> {
    const prompt = `Create a short, catchy mnemonic and a visual anchor for learning the Gregg Shorthand stroke for the sound "${stroke.letter}". 
    Description of the stroke: "${stroke.description}".
    
    A mnemonic should be a sentence that links the letter/sound to the shape.
    A visual anchor should describe what real-world object the stroke looks like.`;

    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strokeId: { type: Type.STRING },
            mnemonic: { type: Type.STRING },
            visualAnchor: { type: Type.STRING }
          },
          required: ["strokeId", "mnemonic", "visualAnchor"]
        }
      }
    });

    try {
      const data = JSON.parse(response.text);
      return { ...data, strokeId: stroke.id };
    } catch (e) {
      return {
        strokeId: stroke.id,
        mnemonic: `The letter ${stroke.letter} looks like a ${stroke.description}.`,
        visualAnchor: "Simple stroke shape"
      };
    }
  }

  async getFeedback(stroke: ShorthandStroke, canvasDataUrl: string): Promise<string> {
    const prompt = `Compare this user's drawing of the Gregg Shorthand stroke for "${stroke.letter}" against the correct stroke which is: "${stroke.description}". Provide short, encouraging feedback in 15 words or less.`;
    
    const imagePart = {
      inlineData: {
        mimeType: 'image/png',
        data: canvasDataUrl.split(',')[1],
      },
    };

    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [imagePart, { text: prompt }] },
    });

    return response.text || "Good attempt! Keep practicing.";
  }

  async evaluateParagraph(text: string, canvasDataUrl: string): Promise<string> {
    const prompt = `The user is attempting to write the following paragraph in Gregg Shorthand: "${text}". 
    Examine their drawing. Provide a concise evaluation of their shorthand flow, proportions, and accuracy. Point out 1-2 specific improvements. Be encouraging. Limit to 40 words.`;
    
    const imagePart = {
      inlineData: {
        mimeType: 'image/png',
        data: canvasDataUrl.split(',')[1],
      },
    };

    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [imagePart, { text: prompt }] },
    });

    return response.text || "Impressive work on this long-form transcription!";
  }

  async evaluateCapstone(phrase: string, canvasDataUrl: string): Promise<{ passed: boolean; feedback: string }> {
    const prompt = `The user is attempting to write the phrase "${phrase}" in Gregg Shorthand.
    Strictly evaluate if the drawing is legible and represents the correct strokes. 
    Return a JSON object with 'passed' (boolean) and 'feedback' (string). 
    If they missed a major word or proportion is very wrong, fail them. If it's readable, pass them.`;

    const imagePart = {
      inlineData: {
        mimeType: 'image/png',
        data: canvasDataUrl.split(',')[1],
      },
    };

    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                passed: { type: Type.BOOLEAN },
                feedback: { type: Type.STRING }
            },
            required: ["passed", "feedback"]
        }
      }
    });

    try {
        return JSON.parse(response.text);
    } catch (e) {
        return { passed: false, feedback: "Analysis failed. Please try again." };
    }
  }

  async speak(text: string): Promise<void> {
    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly and concisely: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const ctx = this.getAudioContext();
      const audioBuffer = await this.decodeAudioData(
        this.decodeBase64(base64Audio),
        ctx,
        24000,
        1
      );
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.start();
    }
  }

  private decodeBase64(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  private async decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }
}

export const geminiService = new GeminiService();
