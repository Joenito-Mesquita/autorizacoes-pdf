const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

// Conexão com PostgreSQL do Render
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://autorizacoes_db_user:vhMcz7CYS1oXnHmhU3iWsJ0l5aFCGJXw@dpg-d2tkrumuk2gs73d02tf0-a.oregon-postgres.render.com/autorizacoes_db",
  ssl: { rejectUnauthorized: false },
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ==========================
// Rotas
// ==========================

// Salvar autorização
app.post("/api/autorizacoes", async (req, res) => {
  const { vencimento, valor, documento, favorecido, centroInterno, centroExterno, observacoes } = req.body;

  if (!vencimento || !valor || !documento || !favorecido || !centroInterno) {
    return res.status(400).json({ error: "Campos obrigatórios não preenchidos" });
  }

  try {
    await pool.query(
      `INSERT INTO autorizacoes (vencimento, valor, documento, favorecido, centro_interno, centro_externo, observacoes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [vencimento, valor, documento, favorecido, centroInterno, centroExterno || null, observacoes || ""]
    );
    res.status(201).json({ message: "Autorização salva no banco!" });
  } catch (err) {
    console.error("Erro ao salvar:", err);
    res.status(500).json({ error: "Erro ao salvar autorização" });
  }
});

// Listar autorizações
app.get("/api/autorizacoes", async (req, res) => {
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
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM autorizacoes WHERE id = $1", [id]);
    res.json({ message: "Autorização removida" });
  } catch (err) {
    console.error("Erro ao deletar:", err);
    res.status(500).json({ error: "Erro ao deletar autorização" });
  }
});

app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
