const canvas = document.querySelector("#network-canvas");
const ctx = canvas.getContext("2d");

const CONFIG = {
  pointCount: 200,
  pointRadius: 1.8,
  maxSpeed: 0.3,
  connectionDistance: 200,
  mouseRadius: 200,
  pointColor: "0, 149, 255",
};

const mouse = {
  x: 0,
  y: 0,
  active: false,
};

let points = [];

function getDistance(x1, y1, x2, y2) {
  const horizontalDistance = x2 - x1;
  const verticalDistance = y2 - y1;

  return Math.hypot(horizontalDistance, verticalDistance);
}

function createPoint() {
  const direction = Math.random() * Math.PI * 2;
  const speed = Math.random() * CONFIG.maxSpeed;

  return {
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    velocityX: Math.cos(direction) * speed,
    velocityY: Math.sin(direction) * speed,
    radius: CONFIG.pointRadius + Math.random() * 1.2,
  };
}

function createPoints() {
  points = [];

  for (let index = 0; index < CONFIG.pointCount; index += 1) {
    points.push(createPoint());
  }
}

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = window.innerWidth * pixelRatio;
  canvas.height = window.innerHeight * pixelRatio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  createPoints();
}

function updatePoints() {
  for (const point of points) {
    point.x += point.velocityX;
    point.y += point.velocityY;

    const outsideHorizontalArea =
      point.x < 0 || point.x > window.innerWidth;

    const outsideVerticalArea =
      point.y < 0 || point.y > window.innerHeight;

    if (outsideHorizontalArea) {
      point.velocityX *= -1;
    }

    if (outsideVerticalArea) {
      point.velocityY *= -1;
    }
  }
}

function drawPoints() {
  for (const point of points) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${CONFIG.pointColor}, 0.72)`;
    ctx.fill();
  }
}

function drawConnections() {
  if (!mouse.active) {
    return;
  }

  for (let firstIndex = 0; firstIndex < points.length; firstIndex += 1) {
    const firstPoint = points[firstIndex];
    const firstMouseDistance = getDistance(
      firstPoint.x,
      firstPoint.y,
      mouse.x,
      mouse.y
    );

    if (firstMouseDistance > CONFIG.mouseRadius) {
      continue;
    }

    for (
      let secondIndex = firstIndex + 1;
      secondIndex < points.length;
      secondIndex += 1
    ) {
      const secondPoint = points[secondIndex];
      const secondMouseDistance = getDistance(
        secondPoint.x,
        secondPoint.y,
        mouse.x,
        mouse.y
      );

      if (secondMouseDistance > CONFIG.mouseRadius) {
        continue;
      }

      const pointDistance = getDistance(
        firstPoint.x,
        firstPoint.y,
        secondPoint.x,
        secondPoint.y
      );

      if (pointDistance > CONFIG.connectionDistance) {
        continue;
      }

      const mouseInfluence =
        1 - Math.max(firstMouseDistance, secondMouseDistance) /
        CONFIG.mouseRadius;

      const distanceInfluence =
        1 - pointDistance / CONFIG.connectionDistance;

      const opacity = mouseInfluence * distanceInfluence * 0.72;

      ctx.beginPath();
      ctx.moveTo(firstPoint.x, firstPoint.y);
      ctx.lineTo(secondPoint.x, secondPoint.y);
      ctx.strokeStyle = `rgba(${CONFIG.pointColor}, ${opacity})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

function animate() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  updatePoints();
  drawConnections();
  drawPoints();

  requestAnimationFrame(animate);
}

window.addEventListener("pointermove", (event) => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
  mouse.active = true;
});

window.addEventListener("blur", () => {
  mouse.active = false;
});

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
animate();
