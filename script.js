// Variáveis
let currentStep = 0;
let answers = {};
let companyName = "";
let companySize = "";

// Elementos
const formSection = document.getElementById("form-section");
const resultSection = document.getElementById("result-section");
const infoForm = document.getElementById("info-form");
const questionsPart = document.getElementById("questions-part");
const diagnosticForm = document.getElementById("diagnostic-form");
const nextBtn = document.getElementById("next-to-questions");
const prevBtn = document.getElementById("prev");
const finishBtn = document.getElementById("finish");
const newDiagnosticBtn = document.getElementById("new-diagnostic");

// Função para mostrar perguntas
function renderQuestions() {
  diagnosticForm.innerHTML = "";
  questionsData.forEach((dimension, dimIndex) => {
    const div = document.createElement("div");
    div.className = "dimension";
    div.innerHTML = `<h3>${dimension.name}</h3>`;

    dimension.questions.forEach((q, qIndex) => {
      const qId = `${dimension.id}_${qIndex}`;
      div.innerHTML += `
        <p>${q}</p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          ${[0,1,2,3,4,5].map(score => `
            <label style="cursor:pointer;">
              <input type="radio" name="${qId}" value="${score}" required>
              ${score}
            </label>
          `).join("")}
        </div>
      `;
    });

    diagnosticForm.appendChild(div);
  });
}

// Próximo após infos básicas
nextBtn.addEventListener("click", () => {
  companyName = document.getElementById("company-name").value.trim();
  companySize = document.getElementById("company-size").value;

  if (!companyName || !companySize) {
    alert("Preencha nome e tamanho da empresa!");
    return;
  }

  document.getElementById("info-form").style.display = "none";
  questionsPart.style.display = "block";
  renderQuestions();
});

// Voltar
prevBtn.addEventListener("click", () => {
  questionsPart.style.display = "none";
  document.getElementById("info-form").style.display = "block";
});

// Finalizar
finishBtn.addEventListener("click", () => {
  const formData = new FormData(diagnosticForm);
  answers = {};

  questionsData.forEach(dim => {
    let sum = 0;
    let count = 0;
    dim.questions.forEach((_, i) => {
      const qId = `${dim.id}_${i}`;
      const value = formData.get(qId);
      if (value !== null) {
        sum += Number(value);
        count++;
      }
    });
    const avg = count > 0 ? sum / count : 0;
    let level = "Iniciante";
    if (avg >= 4.5) level = "Avançado";
    else if (avg >= 3.5) level = "Moderado";
    else if (avg >= 2) level = "Desenvolvimento";

    answers[dim.id] = { avg: avg.toFixed(1), level };
  });

  showResult();
});

// Mostrar resultado
function showResult() {
  formSection.classList.remove("active");
  resultSection.classList.add("active");

  let html = `<p><strong>Empresa:</strong> ${companyName} (${companySize})</p>`;
  html += "<h3>Suas pontuações:</h3>";

  let total = 0;
  let countDims = 0;

  for (const [key, value] of Object.entries(answers)) {
    const name = questionsData.find(d => d.id === key)?.name || key;
    const colorClass = `level-${value.level.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`;
    html += `
      <div class="dimension">
        <strong>${name}</strong> - ${value.avg}/5 (${value.level})
        <div class="bar"><div class="bar-fill ${colorClass}" style="width: ${value.avg * 20}%"></div></div>
      </div>
    `;
    total += Number(value.avg);
    countDims++;
  }

  const mediaGeral = (total / countDims).toFixed(1);
  let nivelGeral = "Iniciante";
  if (mediaGeral >= 4.5) nivelGeral = "Avançado";
  else if (mediaGeral >= 3.5) nivelGeral = "Moderado";
  else if (mediaGeral >= 2) nivelGeral = "Desenvolvimento";

  html += `<hr><h3>Nível geral: ${nivelGeral} (${mediaGeral}/5)</h3>`;
  resultSection.querySelector("#result-content").innerHTML = html;
}

// Novo diagnóstico
newDiagnosticBtn.addEventListener("click", () => {
  resultSection.classList.remove("active");
  formSection.classList.add("active");
  document.getElementById("info-form").style.display = "block";
  questionsPart.style.display = "none";
  document.getElementById("diagnostic-form").innerHTML = "";
  document.getElementById("info-form").reset();
});