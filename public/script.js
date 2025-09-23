document.addEventListener("DOMContentLoaded", async () => {
  const formContainer = document.getElementById("formularios");
  const addBtn = document.getElementById("add-autorizacao");
  const gerarBtn = document.getElementById("gerar-pdf");
  const resetBtn = document.getElementById("reset-form");

  // 🔹 Adiciona um formulário vazio
  function adicionarFormulario() {
    const index = formContainer.children.length + 1;

    const div = document.createElement("div");
    div.classList.add("autorizacao-form");
    div.innerHTML = `
      <h3>Autorização ${index}</h3>
      <label>Vencimento:</label>
      <input type="date" name="vencimento" required>

      <label>Valor:</label>
      <input type="number" name="valor" required>

      <label>Documento Nº:</label>
      <input type="text" name="documento" required>

      <label>Nome do favorecido:</label>
      <input type="text" name="favorecido" required>

      <label>Centro de custo interno:</label>
      <input type="text" name="centroInterno" required>

      <label>Centro de custo externo:</label>
      <input type="text" name="centroExterno">

      <label>Observações:</label>
      <textarea name="observacoes" rows="3" required></textarea>
      <hr>
    `;
    formContainer.appendChild(div);
  }

  // 🔹 Formatações
  function formataDataBR(valor) {
    return new Date(valor).toLocaleDateString("pt-BR");
  }
  function formataBRL(valor) {
    return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  // 🔹 Switch para logos
  function getLogoPath(centroInterno) {
    switch (centroInterno) {
      case "57": return "logo57.png";
      case "99": return "logo99.png";
      case "123": return "logo123.png";
      default: return "logoPadrao.png";
    }
  }

  // 🔹 Carregar imagem como Promise
  function carregarImagem(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = src;
      img.onload = () => resolve(img);
      img.onerror = () => {
        console.warn("Erro ao carregar imagem: " + src);
        resolve(null);
      };
    });
  }

  // 🔹 Desenha uma autorização no PDF
  async function desenharAutorizacao(pdf, data, yOffset) {
    const logoPath = getLogoPath(data.centroInterno);
    const img = await carregarImagem(logoPath);

    if (img) {
      pdf.addImage(img, "PNG", 20, yOffset + 5, 25, 15);
    }

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text("AUTORIZAÇÃO PARA EMISSÃO DE CHEQUE", 200, yOffset + 15, { align: "right" });

    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");

    pdf.rect(15, yOffset + 25, 90, 10);
    pdf.text("VENCIMENTO:", 17, yOffset + 32);
    pdf.text(formataDataBR(data.vencimento), 55, yOffset + 32);

    pdf.rect(105, yOffset + 25, 90, 10);
    pdf.text("VALOR:", 107, yOffset + 32);
    pdf.text(formataBRL(data.valor), 140, yOffset + 32);

    pdf.rect(15, yOffset + 40, 90, 10);
    pdf.text("DESTINA-SE PARA PAGAMENTO DE:", 17, yOffset + 47);
    pdf.setFontSize(8);
    pdf.text("Nota Fiscal", 80, yOffset + 47);

    pdf.setFontSize(10);
    pdf.rect(105, yOffset + 40, 90, 10);
    pdf.text("DOCUMENTO Nº:", 107, yOffset + 47);
    pdf.text(String(data.documento), 160, yOffset + 47);

    pdf.rect(15, yOffset + 55, 180, 10);
    pdf.text("NOME DO FAVORECIDO:", 17, yOffset + 62);
    pdf.text(String(data.favorecido), 70, yOffset + 62);

    pdf.rect(15, yOffset + 70, 90, 10);
    pdf.text("CENTRO DE CUSTO EXTERNO:", 17, yOffset + 77);
    if (data.centroExterno) pdf.text(String(data.centroExterno), 70, yOffset + 77);

    pdf.rect(105, yOffset + 70, 90, 10);
    pdf.text("CENTRO DE CUSTO:", 107, yOffset + 77);
    pdf.text(String(data.centroInterno), 160, yOffset + 77);

    pdf.rect(15, yOffset + 85, 180, 20);
    pdf.text("OBSERVAÇÕES:", 17, yOffset + 92);
    pdf.setFontSize(9);
    const obs = pdf.splitTextToSize(String(data.observacoes), 170);
    pdf.text(obs, 17, yOffset + 100, { maxWidth: 170 });

    pdf.line(15, yOffset + 120, 100, yOffset + 120);
    pdf.text("ASSINATURA DO EMITENTE", 30, yOffset + 125);
  }

  // 🔹 Salvar registro no banco
  async function salvarRegistro(data) {
    try {
      const res = await fetch("/api/autorizacoes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Erro ao salvar autorização no banco");
      console.log("Autorização salva no banco!");
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar autorização no banco");
    }
  }

  // 🔹 Gerar PDF e salvar registros
  gerarBtn.addEventListener("click", async () => {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    const forms = document.querySelectorAll(".autorizacao-form");
    let count = 0;

    for (let i = 0; i < forms.length; i++) {
      const form = forms[i];
      const data = {
        vencimento: form.querySelector('[name="vencimento"]').value,
        valor: parseFloat(form.querySelector('[name="valor"]').value),
        documento: form.querySelector('[name="documento"]').value,
        favorecido: form.querySelector('[name="favorecido"]').value,
        centroInterno: form.querySelector('[name="centroInterno"]').value,
        centroExterno: form.querySelector('[name="centroExterno"]').value,
        observacoes: form.querySelector('[name="observacoes"]').value
      };

      // 🔹 salva no banco
      await salvarRegistro(data);

      const posY = count === 0 ? 10 : 150;
      await desenharAutorizacao(pdf, data, posY);

      count++;
      if (count === 2 && i < forms.length - 1) {
        pdf.addPage();
        count = 0;
      }
    }

    pdf.save("autorizacoes.pdf");
    alert("PDF gerado e registros salvos no banco!");
  });

  // 🔹 Resetar formulário
  resetBtn.addEventListener("click", () => {
    formContainer.innerHTML = "";
    adicionarFormulario();
  });

  // 🔹 Inicializa com 1 formulário
  adicionarFormulario();
  addBtn.addEventListener("click", adicionarFormulario);
});
