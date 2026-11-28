(() => {
  const $ = (id) => document.getElementById(id);
  const clampNumber = (value, min, max) => value !== "" && Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max;
  const fmt = (n) => Number(n).toFixed(2);

  // Calculator navigation
  document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === button));
    document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === `${button.dataset.tab}-panel`));
  }));

  // SGPA calculator
  const subjectBody = $("subject-rows");
  function addSubject(name = "", credits = "", points = "") {
    const row = document.createElement("tr");
    row.innerHTML = `<td><input aria-label="Subject name" placeholder="Subject name"></td>
      <td><input aria-label="Credits" type="number" min="0" step="0.5" placeholder="Credits"></td>
      <td><input aria-label="Grade point" type="number" min="0" max="10" step="0.1" placeholder="Grade point"></td>
      <td><button class="remove" aria-label="Remove subject" title="Remove subject">×</button></td>`;
    const inputs = row.querySelectorAll("input");
    inputs[0].value = name; inputs[1].value = credits; inputs[2].value = points;
    inputs.forEach(input => input.addEventListener("input", updateSGPA));
    row.querySelector(".remove").addEventListener("click", () => { row.remove(); updateSGPA(); });
    subjectBody.appendChild(row);
    updateSGPA();
  }
  function updateSGPA() {
    let credits = 0, weighted = 0, count = 0;
    [...subjectBody.rows].forEach(row => {
      const c = row.querySelectorAll("input")[1].value;
      const p = row.querySelectorAll("input")[2].value;
      if (clampNumber(c, 0.000001, 1000) && clampNumber(p, 0, 10)) {
        credits += Number(c); weighted += Number(c) * Number(p); count++;
      }
    });
    $("sgpa-credits").textContent = fmt(credits).replace(/\.00$/, "");
    $("sgpa-result").textContent = credits ? fmt(weighted / credits) : "—";
    $("sgpa-count").textContent = `${count} valid subject${count === 1 ? "" : "s"} entered`;
  }
  $("add-subject").addEventListener("click", () => addSubject());
  $("clear-sgpa").addEventListener("click", () => { subjectBody.innerHTML = ""; addSubject(); });
  for (let i = 0; i < 5; i++) addSubject();

  // CGPA calculator
  const semesterBody = $("semester-rows");
  let cgpaMethod = "weighted";
  function buildSemesters() {
    semesterBody.innerHTML = "";
    for (let i = 1; i <= 8; i++) {
      const row = document.createElement("tr");
      row.innerHTML = `<td>Semester ${i}</td><td><input type="number" min="0" max="10" step="0.01" placeholder="SGPA" aria-label="Semester ${i} SGPA"></td><td class="credit-col"><input type="number" min="0" step="0.5" placeholder="Credits" aria-label="Semester ${i} credits"></td>`;
      row.querySelectorAll("input").forEach(input => input.addEventListener("input", updateCGPA));
      semesterBody.appendChild(row);
    }
    updateCGPA();
    updateCGPAMode();
  }
  function updateCGPAMode() {
    document.querySelectorAll("[data-method]").forEach(b => b.classList.toggle("active", b.dataset.method === cgpaMethod));
    document.querySelectorAll(".credit-col").forEach(el => el.style.display = cgpaMethod === "weighted" ? "" : "none");
    $("cgpa-help").textContent = cgpaMethod === "weighted"
      ? "Enter each semester's SGPA and the total credits earned in that semester."
      : "Enter each semester's SGPA. Every semester will have equal weight.";
    $("cgpa-formula").textContent = cgpaMethod === "weighted"
      ? "CGPA = Σ(SGPA × Semester Credits) ÷ Σ(Semester Credits)"
      : "CGPA = Σ(Semester SGPAs) ÷ Number of Semesters";
    updateCGPA();
  }
  function updateCGPA() {
    let numerator = 0, denominator = 0, count = 0;
    [...semesterBody.rows].forEach(row => {
      const inputs = row.querySelectorAll("input");
      const sgpa = inputs[0].value, credits = inputs[1].value;
      if (clampNumber(sgpa, 0, 10) && (cgpaMethod === "simple" || clampNumber(credits, 0.000001, 10000))) {
        const weight = cgpaMethod === "simple" ? 1 : Number(credits);
        numerator += Number(sgpa) * weight; denominator += weight; count++;
      }
    });
    $("cgpa-count").textContent = count;
    $("cgpa-result").textContent = denominator ? fmt(numerator / denominator) : "—";
  }
  document.querySelectorAll("[data-method]").forEach(b => b.addEventListener("click", () => { cgpaMethod = b.dataset.method; updateCGPAMode(); }));
  $("clear-cgpa").addEventListener("click", buildSemesters);
  buildSemesters();

  // Mid marks calculator
  let midMode = "regular";
  function updateMidMode() {
    document.querySelectorAll("[data-mid-mode]").forEach(b => b.classList.toggle("active", b.dataset.midMode === midMode));
    const regular = midMode === "regular";
    $("assignment-wrap").style.display = regular ? "" : "none";
    $("assignment-breakdown").style.display = regular ? "" : "none";
    $("mid-outof").textContent = regular ? "/ 30" : "/ 20";
    $("mid-hint").textContent = regular
      ? "Regular subject: assignment marks are converted from 30 to 10."
      : "Integrated subject: no assignment component; internal marks are out of 20.";
    $("mid-formula").textContent = regular
      ? "(0.8 × Better Mid + 0.2 × Other Mid) ÷ 2 + Assignment ÷ 3"
      : "(0.8 × Better Mid + 0.2 × Other Mid) ÷ 2";
    updateMid();
  }
  function updateMid() {
    const a = $("mid1").value, b = $("mid2").value, assignment = $("assignment").value;
    const validMids = clampNumber(a, 0, 40) && clampNumber(b, 0, 40);
    const validAssignment = midMode === "integrated" || clampNumber(assignment, 0, 30);
    if (!validMids || !validAssignment) {
      $("mid-result").textContent = "—";
      $("mid-progress").style.width = "0%";
      $("better-mid").textContent = $("other-mid").textContent = "—";
      $("assignment-contribution").textContent = "—";
      return;
    }
    const better = Math.max(Number(a), Number(b)), other = Math.min(Number(a), Number(b));
    const assignmentContribution = midMode === "regular" ? Number(assignment) / 3 : 0;
    const result = (0.8 * better + 0.2 * other) / 2 + assignmentContribution;
    const max = midMode === "regular" ? 30 : 20;
    $("mid-result").textContent = fmt(result);
    $("mid-progress").style.width = `${Math.max(0, Math.min(100, result / max * 100))}%`;
    $("better-mid").textContent = `${fmt(better)} / 40`;
    $("other-mid").textContent = `${fmt(other)} / 40`;
    $("assignment-contribution").textContent = `${fmt(assignmentContribution)} / 10`;
  }
  document.querySelectorAll("[data-mid-mode]").forEach(b => b.addEventListener("click", () => { midMode = b.dataset.midMode; updateMidMode(); }));
  ["mid1", "mid2", "assignment"].forEach(id => $(id).addEventListener("input", updateMid));
  $("clear-mid").addEventListener("click", () => { $("mid1").value = ""; $("mid2").value = ""; $("assignment").value = "0"; updateMid(); });
  updateMidMode();
})();
