document.addEventListener("DOMContentLoaded", () => {
  const formContainer = document.getElementById("formularios");
  const addBtn = document.getElementById("add-autorizacao");
  const gerarBtn = document.getElementById("gerar-pdf");
  const resetBtn = document.getElementById("reset-form");

  function adicionarFormulario() {
    const index = formContainer.children.length + 1;
    const div = document.createElement("div");
    div.classList.add("autorizacao-form");
    div.innerHTML = `
      <h3>Autorização ${index}</h3>
      <label>Vencimento:</label><input type="date" name="vencimento" required>
      <label>Valor:</label><input type="number" name="valor" required>
      <label>Documento Nº:</label><input type="number" name="documento" required>
      <label>Nome do favorecido:</label><input type="text" name="favorecido" required>
      <label>Centro de custo interno:</label><input type="text" name="centroInterno" required>
      <label>Centro de custo externo:</label><input type="text" name="centroExterno">
      <label>Observações:</label><textarea name="observacoes" rows="3" required></textarea>
      <hr>
    `;
    formContainer.appendChild(div);
  }

  // Enviar para banco
  async function salvarAutorizacao(data) {
    const res = await fetch("/api/autorizacoes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  }

  gerarBtn.addEventListener("click", async () => {
    const forms = document.querySelectorAll(".autorizacao-form");
    for (let form of forms) {
      const data = {
        vencimento: form.querySelector('[name="vencimento"]').value,
        valor: Number(form.querySelector('[name="valor"]').value),
        documento: form.querySelector('[name="documento"]').value,
        favorecido: form.querySelector('[name="favorecido"]').value,
        centroInterno: form.querySelector('[name="centroInterno"]').value,
        centroExterno: form.querySelector('[name="centroExterno"]').value,
        observacoes: form.querySelector('[name="observacoes"]').value,
      };
      try {
        await salvarAutorizacao(data);
      } catch (err) {
        console.error("Erro ao salvar:", err);
      }
    }
    alert("Autorizações salvas no banco!");
  });

  resetBtn.addEventListener("click", () => {
    formContainer.innerHTML = "";
    adicionarFormulario();
  });

  adicionarFormulario();
  addBtn.addEventListener("click", adicionarFormulario);
});

