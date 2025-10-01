document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("canvasRuleta");
  const ctx = canvas.getContext("2d");
  
  // Cargar configuración JSON
  const config = JSON.parse(document.getElementById("configData").textContent);

  // Contenedor de focos
  const focosContainer = document.createElement("div");
  focosContainer.classList.add("focos-container");
  canvas.parentElement.appendChild(focosContainer);

  const textarea = document.getElementById("premio");
  const boton = document.querySelector(".boton");

  // Modales
  const modalPremios = document.getElementById("modalPremios");
  const abrirPremios = document.getElementById("abrirPremios");
  const cerrarPremios = document.getElementById("cerrarPremios");
  const modalGanador = document.getElementById("modalPremio");
  const textoPremio = document.getElementById("textoPremio");
  const cerrarModal = document.getElementById("cerrarModal");

  // Confeti
  const confettiCanvas = document.getElementById("confettiCanvas");
  const myConfetti = confetti.create(confettiCanvas, { resize: true, useWorker: true });

  let premios = ["Premio 1", "Premio 2", "Premio 3", "Premio 4"];
  let anguloActual = 0;
  let girando = false;

  abrirPremios.addEventListener("click", () => modalPremios.style.display = "flex");
  cerrarPremios.addEventListener("click", () => modalPremios.style.display = "none");

  // Ajustar resolución del canvas
  function ajustarResolucionCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
  }
  ajustarResolucionCanvas();

  // Crear focos
  function crearFocos(cantidad) {
    focosContainer.innerHTML = "";
    const rect = canvas.getBoundingClientRect();
    const centerX = rect.width / 2 - 2;
    const centerY = rect.height / 2 - 5;
    const radius = rect.width / 2 - 32;

    const angulo = (2 * Math.PI) / cantidad;
    for (let i = 0; i < cantidad; i++) {
      const x = centerX + Math.cos(i * angulo) * radius;
      const y = centerY + Math.sin(i * angulo) * radius;

      const foco = document.createElement("div");
      foco.classList.add("foco");
      foco.style.left = `${x - 12}px`;
      foco.style.top = `${y - 12}px`;
      focosContainer.appendChild(foco);
    }
  }

  // Imágenes
  const imgLogo = new Image();
  const imgBorde = new Image();
  const imgFlecha = document.getElementById("flecha");

  // Cargar imágenes desde configuración JSON
  if (config.logo) {
    imgLogo.src = config.logo;
  }
  
  if (config.borde) {
    imgBorde.src = config.borde;
  }
  
  if (config.flecha) {
    imgFlecha.src = config.flecha;
    imgFlecha.style.display = "block";
  }
  
  if (config.background) {
    const fondoImg = document.getElementById("fondo");
    fondoImg.src = config.background;
    fondoImg.style.display = "block";
  }

  imgLogo.onload = () => dibujarRuleta();
  imgBorde.onload = () => dibujarRuleta();

  // Radio fijo para la ruleta
  const radioRuleta = 335;

  function dibujarRuleta() {
    const total = premios.length;
    const angulo = (2 * Math.PI) / total;

    const rect = canvas.getBoundingClientRect();
    const x = rect.width / 2;
    const y = rect.height / 2;

    ctx.clearRect(0, 0, rect.width, rect.height);

    // === Ruleta ===
    premios.forEach((premio, i) => {
      const start = angulo * i + anguloActual;
      const end = start + angulo;

      const gradSeg = ctx.createRadialGradient(x, y, radioRuleta * 0.3, x, y, radioRuleta);
      if (i % 2 === 0) {
        gradSeg.addColorStop(0, "#ca6c00ff");
        gradSeg.addColorStop(0.5, "#f7982b");
        gradSeg.addColorStop(1, "#ffbe63ff");
      } else {
        gradSeg.addColorStop(0, "#26003b");
        gradSeg.addColorStop(1, "#a7259f");
      }

      const colorTexto = i % 2 === 0 ? "#fff" : "#E88808ff";

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, radioRuleta, start, end);
      ctx.closePath();
      ctx.fillStyle = gradSeg;
      ctx.fill();

      ctx.lineWidth = 7;
      ctx.strokeStyle = "#2a042d";
      ctx.stroke();

      // Texto
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(start + angulo / 2);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = colorTexto;
      ctx.font = "700 40px 'Lato', sans-serif";
      ctx.shadowColor = "rgba(0,0,0,0.9)";
      ctx.shadowBlur = 4;
      const radioTexto = radioRuleta * 0.75;
      ctx.rotate(Math.PI / 2);
      ctx.fillText(premio.toUpperCase(), 0, - radioTexto);

      ctx.restore();
    });

    // === Botón central ===
    ctx.beginPath();
    ctx.arc(x, y, 120, 0, Math.PI * 2);
    ctx.fillStyle = "#000";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#2a042d";
    ctx.stroke();

    // === Logo centrado ===
    if (imgLogo.complete && imgLogo.src) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 120, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(imgLogo, x - 120, y - 120, 240, 240);
      ctx.restore();
    }

    // === Borde externo ===
    if (imgBorde.complete && imgBorde.src) {
      const bordeSize = radioRuleta * 2 + 140;
      ctx.drawImage(imgBorde, x - bordeSize / 2, y - bordeSize / 2, bordeSize, bordeSize);
    }
  }

  // === Girar ruleta ===
  function girarRuleta() {
    if (girando) return;
    girando = true;

    let spinTime = 0;
    const spinTimeTotal = 4000 + Math.random() * 2000;
    const spinVelocidad = 0.3 + Math.random() * 0.3;

    function girar() {
      spinTime += 20;
      if (spinTime >= spinTimeTotal) return detener();
      anguloActual += spinVelocidad * (1 - spinTime / spinTimeTotal);
      dibujarRuleta();
      requestAnimationFrame(girar);
    }

    function detener() {
      girando = false;
      const total = premios.length;
      const anguloPorPremio = (2 * Math.PI) / total;
      const anguloPuntero = 1.5 * Math.PI;
      let anguloNormalizado = (anguloPuntero - anguloActual) % (2 * Math.PI);
      if (anguloNormalizado < 0) anguloNormalizado += 2 * Math.PI;
      const indice = Math.floor(anguloNormalizado / anguloPorPremio);
      textoPremio.textContent = premios[indice].toUpperCase();
      modalGanador.style.display = "flex";

      myConfetti({
        particleCount: 200,
        spread: 200,
        origin: { y: 0.5 }
      });
    }

    girar();
  }

  // === Eventos ===
  textarea.addEventListener("input", () => {
    premios = textarea.value.split("\n").map(p => p.trim()).filter(p => p.length > 0);
    if (premios.length === 0) premios = ["Premio 1"];
    dibujarRuleta();
  });

  boton.addEventListener("click", girarRuleta);
  cerrarModal.addEventListener("click", () => modalGanador.style.display = "none");

  window.addEventListener("resize", () => {
    ajustarResolucionCanvas();
    dibujarRuleta();
    crearFocos(16);
  });

  // Inicializar
  crearFocos(16);
  dibujarRuleta();
});