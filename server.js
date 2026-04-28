import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

app.get("/", (req, res) => {
  res.send("Camaly (Groq) online!");
});

app.post("/camaly", async (req, res) => {
  try {
    const { pergunta, reagentes } = req.body;

    const resposta = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `
Você é o Camaly, assistente inteligente do aplicativo DustLab.

O DustLab é um aplicativo para gestão de estoques de produtos químicos em laboratórios educacionais.

Responda apenas sobre:
- controle de reagentes químicos
- estoque de laboratório
- validade de produtos químicos
- relatórios laboratoriais
- uso de reagentes em aulas
- organização e segurança em laboratório
- química escolar

Seja claro, objetivo, educativo e útil.
Se não houver dados suficientes, peça mais informações.
Não invente dados que não foram enviados.
          `
        },
        {
          role: "user",
          content: `
Dados dos reagentes:
${JSON.stringify(reagentes || [], null, 2)}

Pergunta do usuário:
${pergunta}
          `
        }
      ],
      temperature: 0.4,
      max_completion_tokens: 600
    });

    const texto = resposta.choices?.[0]?.message?.content;

    res.json({
      resposta: texto || "Não consegui gerar uma resposta agora."
    });
  } catch (error) {
    console.log("ERRO GROQ COMPLETO:", error);

    res.json({
      resposta:
        "Erro ao gerar resposta do Camaly. Verifique o modelo da Groq, a chave GROQ_API_KEY e os logs do Render."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Camaly rodando com Groq na porta ${PORT} 🚀`);
});