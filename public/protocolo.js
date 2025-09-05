document.addEventListener("DOMContentLoaded", () => {
  const lista = document.getElementById("lista-registros");

  function carregarRegistros() {
    lista.innerHTML = "";
    let registros = JSON.parse(localStorage.getItem("registros")) || [];

    registros.forEach((reg, index) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${new Date(reg.vencimento).toLocaleDateString("pt-BR")}</td>
        <td>${Number(reg.valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
        <td>${reg.documento}</td>
        <td>${reg.favorecido}</td>
        <td>${reg.centroInterno}</td>
        <td>${reg.centroExterno || ""}</td>
        <td>${reg.observacoes}</td>
        <td><button class="deletar" data-index="${index}">Excluir</button></td>
      `;

      lista.appendChild(tr);
    });

    document.querySelectorAll(".deletar").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const i = e.target.getAttribute("data-index");
        deletarRegistro(i);
      });
    });
  }

  function deletarRegistro(index) {
    let registros = JSON.parse(localStorage.getItem("registros")) || [];
    registros.splice(index, 1);
    localStorage.setItem("registros", JSON.stringify(registros));
    carregarRegistros();
  }

  carregarRegistros();
});
