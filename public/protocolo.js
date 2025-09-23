document.addEventListener("DOMContentLoaded", () => {
  const lista = document.getElementById("lista-registros");

  // 🔹 Carregar registros do banco
  async function carregarRegistros() {
    lista.innerHTML = "";

    try {
      const res = await fetch("/api/autorizacoes");
      if (!res.ok) throw new Error("Erro ao buscar autorizações");
      const registros = await res.json();

      registros.forEach((reg) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${new Date(reg.vencimento).toLocaleDateString("pt-BR")}</td>
          <td>${Number(reg.valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
          <td>${reg.documento}</td>
          <td>${reg.favorecido}</td>
          <td>${reg.centro_interno}</td>
          <td>${reg.centro_externo || ""}</td>
          <td>${reg.observacoes}</td>
          <td><button class="deletar" data-id="${reg.id}">Excluir</button></td>
        `;
        lista.appendChild(tr);
      });

      // Adiciona eventos de delete
      document.querySelectorAll(".deletar").forEach(btn => {
        btn.addEventListener("click", async (e) => {
          const id = e.target.getAttribute("data-id");
          await deletarRegistro(id);
        });
      });

    } catch (err) {
      console.error(err);
      alert("Erro ao carregar registros do banco");
    }
  }

  // 🔹 Deletar registro do banco
  async function deletarRegistro(id) {
    try {
      const res = await fetch(`/api/autorizacoes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erro ao deletar autorização");
      carregarRegistros(); // atualiza a tabela
    } catch (err) {
      console.error(err);
      alert("Erro ao deletar autorização");
    }
  }

  carregarRegistros();
});
