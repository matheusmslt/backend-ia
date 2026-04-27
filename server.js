import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/camaly", async (req, res) => {
  try {
    const { pergunta, reagentes } = req.body;

    const resposta = await client.responses.create({
      model: "gpt-4o-mini",
      input: `
Você é a Camaly, assistente do aplicativo DustLab.
Responda apenas sobre controle de reagentes, estoque, validade, relatórios laboratoriais e química escolar.
Não invente dados. Se não houver informação suficiente, peça mais detalhes.

Dados dos reagentes:
${JSON.stringify(reagentes || [], null, 2)}

Pergunta do usuário:
${pergunta}
`
    });

    res.json({
      resposta: resposta.output_text
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ erro: "Erro ao gerar resposta da IA." });
  }
});

app.listen(3000, () => {
  console.log("Camaly rodando na porta 3000");
});