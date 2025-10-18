// ดึงองค์ประกอบพื้นฐานจาก HTML
const canvas = document.getElementById("game-board"); // แคนวาสเกม
const ctx = canvas.getContext("2d"); // context 2D สำหรับวาดกราฟิก
const scoreDisplay = document.getElementById("score"); // อ้างอิงส่วนแสดงคะแนน
const restartBtn = document.getElementById("restart-btn"); // ปุ่มเริ่มใหม่

// กำหนดขนาดของตารางและช่อง
const box = 10; // ขนาดแต่ละช่องเป็นพิกเซล (10px)
const boardSize = 50; // จำนวนช่องต่อแนว = 50 (50x50)

// ประกาศรายการผลไม้และสี (ต้องประกาศก่อนเรียกใช้ randomFood)
const fruits = [
  { type: "ส้ม", color: "orange" }, // ส้ม = สีส้ม
  { type: "องุ่น", color: "violet" }, // องุ่น = สีม่วง (violet)
  { type: "แอปเปิ้ล", color: "red" } // แอปเปิ้ล = สีแดง
];

// ตัวแปรสถานะของเกม
let snake = [{ x: 25, y: 25 }]; // เริ่มที่กลางกระดาน (ตำแหน่งกึ่งกลาง)
let direction = "RIGHT"; // ทิศเริ่มต้น
let score = 0; // คะแนนเริ่มต้น
let game = null; // เก็บ interval ของเกม
let fireballs = []; // อาเรย์เก็บลูกไฟ
let speed = 100; // ระยะเวลา delay ระหว่างเฟรม (ms)
let food = randomFood(); // สุ่มตำแหน่งอาหาร (เรียกหลังประกาศ fruits)

// ฟังก์ชันสุ่มตำแหน่งอาหารโดยไม่ให้ไปทับงูหรือทับอาหารเดิม
function randomFood() {
  // ทำลูปจนกว่าจะได้ตำแหน่งที่ไม่ชนงู
  while (true) {
    const candidate = {
      x: Math.floor(Math.random() * boardSize), // สุ่มแกน X
      y: Math.floor(Math.random() * boardSize) // สุ่มแกน Y
    };

    // ตรวจไม่ให้ไปทับตำแหน่งของงู
    const onSnake = snake.some((part) => part.x === candidate.x && part.y === candidate.y);

    // ถ้าตำแหน่งนั้นว่าง ให้คืนค่า (เลือกชนิดผลไม้แบบสุ่ม)
    if (!onSnake) {
      const fruit = fruits[Math.floor(Math.random() * fruits.length)]; // สุ่มประเภทผลไม้
      return { x: candidate.x, y: candidate.y, color: fruit.color, type: fruit.type }; // คืนข้อมูลอาหาร
    }

    // ถ้าทับงู จะวนสุ่มใหม่
  }
}

// ฟังก์ชันวาดงู (ใช้ arc เพื่อรองรับทุกเบราว์เซอร์)
function drawSnake() {
  snake.forEach((part) => {
    ctx.fillStyle = "cyan"; // สีงูฟ้า
    ctx.beginPath(); // เริ่ม path ใหม่
    ctx.arc(
      part.x * box + box / 2, // ตำแหน่ง X กึ่งกลางช่อง
      part.y * box + box / 2, // ตำแหน่ง Y กึ่งกลางช่อง
      box / 2.5, // รัศมี (ทำให้เป็นวงรี/กลมเล็ก)
      0,
      Math.PI * 2 // วาดเป็นวงกลมเต็ม
    );
    ctx.fill(); // เติมสี
  });
}

// ฟังก์ชันวาดอาหาร
function drawFood() {
  ctx.fillStyle = food.color; // เลือกสีตามชนิดผลไม้
  ctx.beginPath(); // เริ่ม path
  ctx.arc(
    food.x * box + box / 2, // X กึ่งกลางช่อง
    food.y * box + box / 2, // Y กึ่งกลางช่อง
    box / 2.5, // รัศมีขนาดผลไม้
    0,
    Math.PI * 2
  );
  ctx.fill(); // เติมสี
}

// ฟังก์ชันวาดลูกไฟทุกอัน
function drawFireballs() {
  fireballs.forEach((f) => {
    ctx.fillStyle = "yellow"; // สีลูกไฟ
    ctx.beginPath(); // เริ่ม path
    ctx.arc(
      f.x * box + box / 2, // X กึ่งกลางช่องของลูกไฟ
      f.y * box + box / 2, // Y กึ่งกลางช่องของลูกไฟ
      box / 4, // ขนาดลูกไฟ
      0,
      Math.PI * 2
    );
    ctx.fill(); // เติมสี
  });
}

// ฟังก์ชันวาดทุกอย่างในแต่ละเฟรม (เรียกทุก loop)
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height); // ล้าง canvas ก่อนวาดใหม่
  drawFood(); // วาดอาหารก่อน (เพื่อให้อยู่ใต้ส่วนต่าง ๆ)
  drawSnake(); // วาดงู
  drawFireballs(); // วาดลูกไฟ
}

// ฟังก์ชันให้งูขยับทีละช่อง
function moveSnake() {
  const head = { ...snake[0] }; // คัดลอกตำแหน่งหัวปัจจุบัน

  // ปรับพิกัดหัวตามทิศทาง
  if (direction === "LEFT") head.x -= 1;
  if (direction === "RIGHT") head.x += 1;
  if (direction === "UP") head.y -= 1;
  if (direction === "DOWN") head.y += 1;

  // ตรวจการชนขอบ (ถ้าชนจบเกม)
  if (head.x < 0 || head.y < 0 || head.x >= boardSize || head.y >= boardSize) {
    gameOver(); // เรียกฟังก์ชันจบเกม
    return; // หยุดการเคลื่อน
  }

  // ตรวจการชนตัวเอง (หัวชนส่วนอื่น)
  for (let i = 0; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) {
      gameOver(); // ถ้าชนตัวเองจบเกม
      return;
    }
  }

  snake.unshift(head); // ใส่หัวใหม่เข้าไปที่ตำแหน่งหน้าอาเรย์ (งูขยับไปข้างหน้า)

  // ถ้ากินอาหาร (ตำแหน่งหัวตรงกับอาหาร)
  if (head.x === food.x && head.y === food.y) {
    score += 1; // เพิ่มคะแนน
    scoreDisplay.textContent = score; // แสดงคะแนนบนหน้า
    food = randomFood(); // สุ่มอาหารใหม่
    // ถ้าอยากให้งูยาวขึ้น: ไม่ต้อง pop() หางออก ==> งูยาวขึ้น 1 ส่วนโดยธรรมชาติ
  } else {
    snake.pop(); // ถ้าไม่ได้กินอาหาร ให้ลบหางออก (เพื่อให้ความยาวเท่าเดิม)
  }
}

// ฟังก์ชันให้ลูกไฟเคลื่อนที่ในทิศทางที่ถูกยิง
function moveFireballs() {
  // เคลื่อนลูกไฟแต่ละอัน
  fireballs.forEach((f) => {
    if (f.direction === "LEFT") f.x -= 1;
    if (f.direction === "RIGHT") f.x += 1;
    if (f.direction === "UP") f.y -= 1;
    if (f.direction === "DOWN") f.y += 1;
  });

  // ตรวจการชนอาหาร: ถ้าลูกไฟโดนอาหาร -> ให้คะแนนเพิ่ม และให้งูยาวขึ้น 1
  // และลบลูกไฟอันนั้นออก
  for (let i = fireballs.length - 1; i >= 0; i--) {
    const f = fireballs[i];
    if (f.x === food.x && f.y === food.y) {
      score += 1; // เพิ่มคะแนน
      scoreDisplay.textContent = score; // อัปเดตคะแนน
      // ทำให้งูยาวขึ้น 1 โดยการจำลองการเพิ่มส่วนหาง (คัดลอกหางเดิมไปต่อ)
      const tail = snake[snake.length - 1]; // หาส่วนหางปัจจุบัน
      snake.push({ x: tail.x, y: tail.y }); // เพิ่มส่วนหางซ้ำ -> งูยาวขึ้น 1
      // สุ่มอาหารใหม่ (ไม่ให้ไปทับงู)
      food = randomFood();
      // ลบลูกไฟที่ชนอาหารออก
      fireballs.splice(i, 1);
    }
  }

  // ลบลูกไฟที่หลุดออกนอกขอบ
  fireballs = fireballs.filter((f) => f.x >= 0 && f.y >= 0 && f.x < boardSize && f.y < boardSize);
}

// ฟังก์ชันยิงลูกไฟจากตำแหน่งหัวงู (เรียกเมื่อกดปุ่ม)
function shootFire() {
  const head = snake[0]; // จุดเริ่มต้นลูกไฟคือหัวงู
  // เพิ่มลูกไฟใหม่เก็บตำแหน่งและทิศทาง
  fireballs.push({ x: head.x, y: head.y, direction: direction });
}

// ฟังก์ชันลูปหลักของเกม (เรียกโดย setInterval)
function gameLoop() {
  moveSnake(); // เคลื่อนงู
  moveFireballs(); // เคลื่อนลูกไฟและตรวจชน
  draw(); // วาดเฟรมใหม่
}

// ฟังก์ชันเริ่มเกม (รีเซ็ตสถานะต่าง ๆ)
function startGame() {
  // รีเซ็ตค่าเริ่มต้น
  snake = [{ x: Math.floor(boardSize / 2), y: Math.floor(boardSize / 2) }]; // วางงูตรงกลาง
  direction = "RIGHT"; // ทิศเริ่มต้น
  score = 0; // รีเซ็ตคะแนน
  scoreDisplay.textContent = score; // แสดงคะแนนใหม่
  fireballs = []; // เคลียร์ลูกไฟเดิม
  food = randomFood(); // สุ่มอาหารใหม่
  // ซ่อนปุ่ม restart เมื่อเกมเริ่ม
  restartBtn.style.display = "none";
  // เคลียร์ interval เก่า (ถ้ามี) ก่อนเริ่มใหม่
  if (game) clearInterval(game);
  // เริ่ม interval ใหม่ด้วยความเร็วที่กำหนด
  game = setInterval(gameLoop, speed);
  // วาดเฟรมเริ่มต้นทันที (เพื่อไม่ต้องรอ interval ครั้งแรก)
  draw();
}

// ฟังก์ชันเมื่อเกมจบ
function gameOver() {
  // หยุด loop
  if (game) clearInterval(game);
  game = null; // รีเซ็ตตัวแปร
  // แสดงปุ่มเริ่มใหม่เมื่อเกมจบ
  restartBtn.style.display = "inline-block";
  // แจ้งผู้เล่นคะแนน (ใช้ alert แต่คุณสามารถเปลี่ยนเป็น modal ได้)
  setTimeout(() => {
    alert("เกมจบ! คะแนนของคุณคือ " + score); // แจ้งคะแนน
  }, 50); // ดีเลย์สั้น ๆ เพื่อให้ UI ปรับสถานะก่อน alert
}

// อีเวนต์โหมดคีย์บอร์ดสำหรับเปลี่ยนทิศและยิงลูกไฟ
document.addEventListener("keydown", (e) => {
  // ป้องกันการกดซ้ำกลับทิศตรงกันข้ามทันที
  if (e.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  if (e.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
  if (e.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  if (e.key === "ArrowDown" && direction !== "UP") direction = "DOWN";

  // ถ้ากด Spacebar ให้ยิงลูกไฟ (ป้องกัน scroll หน้า)
  if (e.code === "Space") {
    e.preventDefault(); // ป้องกันพฤติกรรมปุ่ม space (เช่น scroll)
    shootFire(); // ยิงลูกไฟ
  }
});

// ปุ่มเริ่มใหม่ (event listener)
restartBtn.addEventListener("click", () => {
  startGame(); // เริ่มเกมใหม่เมื่อกดปุ่ม
});

// เริ่มเกมโดยอัตโนมัติเมื่อโหลดสคริปต์เสร็จ
startGame();
