const upload = document.getElementById("upload");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let logo = new Image();
let img = new Image();

let logoX = 50;
let logoY = 120;
let logoSize = 80;

let textX = 50;
let textY = 80;

let activeDrag = null;

// ================= IMAGE =================
upload.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  img.src = URL.createObjectURL(file);
});

img.onload = () => {
  canvas.width = img.width;
  canvas.height = img.height;
  draw();
};

// ================= LOGO =================
document.getElementById("logoUpload").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  logo.src = URL.createObjectURL(file);
  logo.onload = draw;
});

// ================= DRAW =================
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (img.src) {
    ctx.drawImage(img, 0, 0);
  }

  const opacity = document.getElementById("opacity").value;
  const font = document.getElementById("font").value;
  const color = document.getElementById("color").value;
  const text = document.getElementById("text").value;
  const size = document.getElementById("size").value;

  ctx.globalAlpha = opacity;

  // Logo
  if (logo.src) {
    ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
  }

  // Text style
  ctx.font = "bold " + size + "px " + font;
  ctx.fillStyle = color;

  // Outline
  ctx.strokeStyle = "black";
  ctx.lineWidth = 2;

  ctx.strokeText(text, textX, textY);
  ctx.fillText(text, textX, textY);

  ctx.globalAlpha = 1;
}

// ================= CONTROLS =================
["opacity","font","color","text","size"].forEach(id => {
  document.getElementById(id).addEventListener("input", draw);
});

document.getElementById("logoSize").addEventListener("input", (e) => {
  logoSize = e.target.value;
  draw();
});

// ================= HELPERS =================
function getPos(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: clientX - rect.left,
    y: clientY - rect.top
  };
}

function startDrag(x, y) {
  const text = document.getElementById("text").value;
  const size = document.getElementById("size").value;
  const font = document.getElementById("font").value;

  ctx.font = "bold " + size + "px " + font;
  const textWidth = ctx.measureText(text).width;

  if (
    x >= logoX &&
    x <= logoX + logoSize &&
    y >= logoY &&
    y <= logoY + logoSize
  ) {
    activeDrag = "logo";
  } else if (
    x >= textX &&
    x <= textX + textWidth &&
    y >= textY - size &&
    y <= textY
  ) {
    activeDrag = "text";
  } else {
    activeDrag = null;
  }
}

function handleDrag(x, y) {
  if (activeDrag === "logo") {
    logoX = x - logoSize / 2;
    logoY = y - logoSize / 2;
  }

  if (activeDrag === "text") {
    textX = x;
    textY = y;
  }

  draw();
}

// ================= MOUSE =================
canvas.addEventListener("mousedown", (e) => {
  const { x, y } = getPos(e.clientX, e.clientY);
  startDrag(x, y);
});

canvas.addEventListener("mousemove", (e) => {
  if (!activeDrag) return;
  const { x, y } = getPos(e.clientX, e.clientY);
  handleDrag(x, y);
});

canvas.addEventListener("mouseup", () => {
  activeDrag = null;
});

// ================= TOUCH =================
canvas.addEventListener("touchstart", (e) => {
  e.preventDefault();
  const touch = e.touches[0];
  const { x, y } = getPos(touch.clientX, touch.clientY);
  startDrag(x, y);
});

canvas.addEventListener("touchmove", (e) => {
  e.preventDefault();
  if (!activeDrag) return;

  const touch = e.touches[0];
  const { x, y } = getPos(touch.clientX, touch.clientY);
  handleDrag(x, y);
});

canvas.addEventListener("touchend", () => {
  activeDrag = null;
});

// ================= DOWNLOAD =================
function downloadImage() {
  const link = document.createElement("a");
  link.download = "labeled-image.png";
  link.href = canvas.toDataURL("image/png", 1.0);
  link.click();
}

// ================= REMOVE =================
function removeImage() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  canvas.width = 0;
  canvas.height = 0;

  img.src = "";
  logo.src = "";

  document.getElementById("upload").value = "";
  document.getElementById("logoUpload").value = "";

  textX = 50;
  textY = 80;
  logoX = 50;
  logoY = 120;
}