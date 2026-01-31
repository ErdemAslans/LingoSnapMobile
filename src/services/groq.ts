// LingoSnap Mobile - Groq API Service

import { TranslationResult } from '../types';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

export async function translateText(
  text: string,
  apiKey: string
): Promise<TranslationResult> {
  if (!apiKey) {
    throw new Error('API anahtarı gerekli');
  }

  const systemPrompt = `Sen bir çeviri asistanısın. İngilizce metinleri Türkçe'ye çevir.

KURALLAR:
1. Sadece çeviriyi döndür, açıklama ekleme
2. Doğal ve akıcı Türkçe kullan
3. Bağlama uygun çeviri yap
4. Teknik terimleri uygun şekilde çevir

YANIT FORMATI (JSON):
{
  "translation": "Ana çeviri",
  "alternatives": ["Alternatif 1", "Alternatif 2"],
  "pronunciation": "Telaffuz ipucu (varsa)",
  "examples": ["Örnek cümle 1", "Örnek cümle 2"]
}

Sadece JSON döndür, başka bir şey yazma.`;

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: text },
        ],
        temperature: 0.3,
        max_tokens: 1024,
      }),
    });

    if (response.status === 401) {
      throw new Error("API anahtarı geçersiz. Lütfen Groq Console'dan yeni bir anahtar alın.");
    }

    if (response.status === 429) {
      throw new Error('Çok fazla istek gönderildi. Lütfen biraz bekleyin.');
    }

    if (response.status >= 500) {
      throw new Error('Groq sunucusunda bir sorun var. Lütfen daha sonra tekrar deneyin.');
    }

    if (!response.ok) {
      throw new Error(`API hatası: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('Boş yanıt alındı');
    }

    // Parse JSON response
    try {
      const parsed = JSON.parse(content);
      return {
        translation: parsed.translation || content,
        alternatives: parsed.alternatives || [],
        pronunciation: parsed.pronunciation || '',
        examples: parsed.examples || [],
      };
    } catch {
      // If not valid JSON, use raw content as translation
      return {
        translation: content.trim(),
        alternatives: [],
        pronunciation: '',
        examples: [],
      };
    }
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('İnternet bağlantısı yok. Lütfen bağlantınızı kontrol edin.');
    }
    throw error;
  }
}
