const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

// Conexão com o banco
const pool = new Pool({
  connectionString: process.env.DATABASE_URL, // Render fornece isso
  ssl: {
    rejectUnauthorized: false, // obrigatório no Render
  },
});

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Rotas

// Salvar autorização
app.post("/api/autorizacoes", async (req, res) => {
  console.log("Recebido POST:", req.body); // 🔹 log
  const { vencimento, valor, documento, favorecido, centroInterno, centroExterno, observacoes } = req.body;

  try {
    await pool.query(
      `INSERT INTO autorizacoes (vencimento, valor, documento, favorecido, centro_interno, centro_externo, observacoes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [vencimento, valor, documento, favorecido, centroInterno, centroExterno, observacoes]
    );
    console.log("Autorização inserida com sucesso!");
    res.status(201).json({ message: "Autorização salva no banco!" });
  } catch (err) {
    console.error("Erro ao salvar:", err);
    res.status(500).json({ error: "Erro ao salvar autorização" });
  }
});

// Listar autorizações
app.get("/api/autorizacoes", async (req, res) => {
  console.log("Recebido GET /api/autorizacoes"); // 🔹 log
  try {
    const result = await pool.query("SELECT * FROM autorizacoes ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar:", err);
    res.status(500).json({ error: "Erro ao buscar autorizações" });
  }
});

// Deletar autorização
app.delete("/api/autorizacoes/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM autorizacoes WHERE id = $1", [req.params.id]);
    res.json({ message: "Autorização removida" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao deletar autorização" });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
