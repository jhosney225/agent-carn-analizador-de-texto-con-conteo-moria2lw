
```javascript
#!/usr/bin/env node

const Anthropic = require("@anthropic-ai/sdk");
const readline = require("readline");

const client = new Anthropic();

interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

class TextAnalyzer {
  private conversationHistory: ConversationMessage[] = [];
  private rl: readline.Interface;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  }

  // Función para contar palabras básicamente
  countWords(text: string): number {
    return text
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0).length;
  }

  // Función para contar caracteres
  countCharacters(text: string): number {
    return text.length;
  }

  // Función para contar caracteres sin espacios
  countCharactersNoSpaces(text: string): number {
    return text.replace(/\s/g, "").length;
  }

  // Función para contar líneas
  countLines(text: string): number {
    return text.split("\n").filter((line) => line.trim().length > 0).length;
  }

  // Función para contar oraciones
  countSentences(text: string): number {
    const sentences = text.match(/[.!?]+/g);
    return sentences ? sentences.length : 0;
  }

  // Función para calcular estadísticas básicas
  getBasicStats(text: string): string {
    const words = this.countWords(text);
    const characters = this.countCharacters(text);
    const charactersNoSpaces = this.countCharactersNoSpaces(text);
    const lines = this.countLines(text);
    const sentences = this.countSentences(text);

    return `
📊 ESTADÍSTICAS DE TEXTO:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 Palabras: ${words}
🔤 Caracteres totales: ${characters}
🔤 Caracteres sin espacios: ${charactersNoSpaces}
📄 Líneas: ${lines}
💬 Oraciones: ${sentences}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;
  }

  // Función para obtener palabras frecuentes
  getFrequentWords(text: string, topN: number = 10): string {
    const words = text
      .toLowerCase()
      .match(/\b\w+\b/g) || [];
    const wordFreq: { [key: string]: number } = {};

    words.forEach((word) => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });

    const sorted = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN);

    let result = "\n📈 PALABRAS MÁS FRECUENTES:\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
    sorted.forEach(([word, count], index) => {
      result += `${index + 1}. "${word}" → ${count} veces\n`;
    });
    result += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━";
    return result;
  }

  // Función para calcular densidad de palabras
  getWordDensity(text: string): string {
    const words = text
      .toLowerCase()
      .match(/\b\w+\b/g) || [];
    const uniqueWords = new Set(words);
    const totalWords = words.length;
    const uniqueCount = uniqueWords.size;

    const density =
      totalWords > 0 ? ((uniqueCount / totalWords) * 100).toFixed(2) : 0;

    return `
📊 DENSIDAD DE PALABRAS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Palabras únicas: ${uniqueCount}
📝 Palabras totales: ${totalWords}
📈 Densidad: ${density}%
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;
  }

  async sendMessage(userMessage: string): Promise<string> {
    this.conversationHistory.push({
      role: "user",
      content: userMessage,
    });

    const response = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 8096,
      system: `Eres un asistente experto en análisis de texto y estadísticas lingüísticas. 
Tu rol es ayudar al usuario a analizar textos, proporcionando:
1. Estadísticas detalladas (palabras, caracteres, líneas, oraciones)
2. Palabras frecuentes y su densidad
3. Análisis de legibilidad y estilo
4. Sugerencias para mejorar el texto
5. Información sobre patrones lingüísticos

Sé preciso, claro y proporciona ejemplos cuando sea relevante.`,
      messages: this.conversationHistory,
    });

    const assistantMessage =
      response.content[0].type === "text" ? response.content[0].text : "";

    this.conversationHistory.push({
      role