let mic;
let fft;
let isStarted = false;
let time = 0;

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.id('chromaWeave-canvas');
  
  colorMode(HSB, 360, 100, 100, 1);
  rectMode(CENTER); 
  noFill();
  
  mic = new p5.AudioIn();
  fft = new p5.FFT(0.8, 64); 
  fft.setInput(mic);
}

function draw() {
  clear(); 

  drawNavigation();

  if (!isStarted) {
    drawSyncPrompt(); 
    return;
  }

  fft.analyze();
  let vol = mic.getLevel();
  let bass = fft.getEnergy("bass");
  let mid = fft.getEnergy("mid"); 
  let treble = fft.getEnergy("treble"); 

  let baseHue = (time * 12 + map(mid, 0, 255, 0, 180)) % 360; 
  let reactiveSat = map(bass, 0, 255, 60, 100); 

  let maxRadius = dist(0, 0, width/2, height/2);
  let rings = 12;      
  let segments = 32;   

  push();
  translate(width / 2, height / 2); 

  for (let r = 1; r <= rings; r++) {
    let radius = (r / rings) * maxRadius;
    let ringOffset = (r % 2 === 0) ? (TWO_PI / segments / 2) : 0;

    for (let s = 0; s < segments; s++) {
      let angle = map(s, 0, segments, 0, TWO_PI) + ringOffset;
      
      let x = radius * cos(angle);
      let y = radius * sin(angle);
      
      push();
      translate(x, y);
      
      // PERLIN NOISE: Large-scale flow
      let noiseVal = noise(r * 0.05, s * 0.05, time);
      let angleOffset = map(noiseVal, 0, 1, -PI/10, PI/10);
      let isWarp = (r + s) % 2 === 0;
      
      let cellHue;
      
      // THE HYBRID LOGIC: 
      // We use the Polar position (x,y) but ORTHOGONAL rotation (0/90)
      if (isWarp) {
        // Warp threads: Horizontal focus + torque
        rotate(angleOffset + (treble * 0.04));
        cellHue = (baseHue + map(treble, 0, 255, 0, 60)) % 360;
      } else {
        // Weft threads: Vertical focus (90 degrees) + torque
        rotate(HALF_PI + angleOffset + (bass * 0.04));
        cellHue = (baseHue + 180 + map(bass, 0, 255, 0, 60)) % 360;
      }

      // OVERLAP GEOMETRY: Making them long enough to interlock
      let wBase = (maxRadius / rings) * 1.8; 
      let cellSize = map(bass, 0, 255, wBase, wBase * 3.5);
      let morph = map(treble, 0, 255, cellSize * 0.4, cellSize * 0.7);
      
      let currentWeight = max(4.0, vol * 20);
      
      // Glitch and Stroke
      if (treble > 220 && random() > 0.98) {
        currentWeight = 0;
      } else {
        stroke(cellHue, reactiveSat, 100, 0.65); 
      }

      strokeWeight(currentWeight);
      if (currentWeight > 0) {
        rect(0, 0, cellSize, morph, 10); 
      }
      
      pop();
    }
  }
  pop();
  
  time += 0.007; 
}

// --- STANDARD NAVIGATION & PROMPT ---
function drawSyncPrompt() {
  push();
  stroke(255, 0.6); 
  strokeWeight(1);
  noFill();
  translate(width/2, height/2);
  circle(0, 0, 80 + sin(frameCount * 0.1) * 15);
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(11);
  textStyle(BOLD);
  textFont('Inter');
  text("TOUCH TO START WEAVE", 0, 0);
  pop();
}

function drawNavigation() {
  push();
  textFont('Inter');
  noStroke();
  textAlign(RIGHT, TOP);
  let isOverHome = (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55);
  textSize(14);
  textStyle(BOLD);
  fill(255, isOverHome ? 255 : 180); 
  text("HOME", width - 40, 40);
  textSize(11);
  textStyle(NORMAL);
  fill(255, 100); 
  text("VARIATION 16", width - 40, 62);
  if (isOverHome) cursor(HAND); 
  pop();
}

function mousePressed() {
  if (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55) {
    window.location.href = 'https://riannaphillips152-crypto.github.io/CHROMAWEAVE/';
    return;
  }
  if (!isStarted) initAudio();
}

function touchStarted() {
  if (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55) {
    window.location.href = 'https://riannaphillips152-crypto.github.io/CHROMAWEAVE/';
    return false;
  }
  if (!isStarted) initAudio();
  return false; 
}

function initAudio() {
  userStartAudio().then(() => {
    mic.start(); 
    isStarted = true;
  });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}