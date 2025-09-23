document.addEventListener("DOMContentLoaded", async () => {
  const lista = document.getElementById("lista-registros");

  // Carregar registros do banco
  async function carregarRegistros() {
    try {
      const res = await fetch("/api/autorizacoes");
      const registros = await res.json();

      lista.innerHTML = "";
      registros.forEach(reg => {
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

      // Adicionar evento de delete
      document.querySelectorAll(".deletar").forEach(btn => {
        btn.addEventListener("click", async (e) => {
          const id = e.target.getAttribute("data-id");
          try {
            await fetch(`/api/autorizacoes/${id}`, { method: "DELETE" });
            carregarRegistros();
          } catch (err) {
            console.error("Erro ao deletar registro:", err);
          }
        });
      });

    } catch (err) {
      console.error("Erro ao buscar autorizações:", err);
    }
  }

  carregarRegistros();
});
