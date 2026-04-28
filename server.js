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
      messages: [
        {
          role: "system",
          content: `
Você é a Camaly, assistente do aplicativo DustLab.
Responda apenas sobre:
- controle de reagentes
- estoque
- validade
- relatórios laboratoriais
- química escolar

Seja clara, objetiva e útil.
          `
        },
        {
          role: "user",
          content: `
Dados dos reagentes:
${JSON.stringify(reagentes || [], null, 2)}

Pergunta:
${pergunta}
          `
        }
      ],
      model: "llama3-70b-8192"
    });

    const texto = resposta.choices[0].message.content;

    res.json({
      resposta: texto
    });

  } catch (error) {
    console.log("ERRO GROQ:", error);

    res.json({
      resposta: "Erro ao gerar resposta da Camaly."
    });
  }
});

app.listen(3000, () => {
  console.log("Camaly rodando com Groq 🚀");
});