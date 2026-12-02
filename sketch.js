// import { updateGame, drawGame } from "./gameManager.js";
let command = []; //here to stop errors wooo (delete if you figure out how to move voiceManager)
const width = 600;
const aTenth = width/10;
function setup() {
  createCanvas(width, width-aTenth);
  // Help blind or low-vision users understand your sketch
  describe("it goes in the square hole");
  initGame();
}

function draw() {
  background(120);
  drawDropBox();
  updateGame();
  drawGame();
}

let dropSpots =
{
    arch: [1,4],
    square: [4,4],
    orange: [3,1],
    rect: [2,8]
}

function drawDropBox(){
    drawArch(dropSpots.arch[0]*aTenth, dropSpots.arch[1]*aTenth, 0, 0, 0 , true);
    drawArch(width-dropSpots.arch[0]*aTenth, width-dropSpots.arch[1]*aTenth, 0, 0, 0 , true);
    drawOrangeSlice(dropSpots.orange[0]*aTenth, dropSpots.orange[1]*aTenth, 0, 0, 0, true);
    drawOrangeSlice(width-dropSpots.orange[0]*aTenth, width-dropSpots.orange[1]*aTenth, 0, 0, 0, true);
    drawSquare(dropSpots.square[0]*aTenth, dropSpots.square[1]*aTenth, 0,0,0, true);
    drawSquare(width-dropSpots.square[0]*aTenth, width-dropSpots.square[1]*aTenth, 0,0,0, true);
    drawRect(dropSpots.rect[0]*aTenth,dropSpots.rect[1]*aTenth, 0,0,0,true)
    drawRect(width-dropSpots.rect[0]*aTenth,width-dropSpots.rect[1]*aTenth, 0,0,0,true)
}

function drawPlayShape(shape, x, y, colorR, colorG, colorB) {
  if (shape === "square")      drawSquare(x, y, colorR, colorG, colorB);
  else if (shape === "rect")   drawRect(x, y, colorR, colorG, colorB);
  else if (shape === "arch")   drawArch(x, y, colorR, colorG, colorB);
  else if (shape === "orange") drawOrangeSlice(x, y, colorR, colorG, colorB);
}

function drawSquare(x,y,colorR, colorG, colorB, drop = false){
    fill(colorR,colorG,colorB);
    stroke(colorR+20, colorG+20, colorB+20);
    strokeWeight(3);
    if(drop)
        strokeWeight(20);
    square(x, y, 1*aTenth);
}

function drawRect(x,y,colorR, colorG, colorB, drop = false){

    fill(colorR,colorG,colorB);
    stroke(colorR+20, colorG+20, colorB+20);
    strokeWeight(3);
    if(drop)
        strokeWeight(20);
    rect(x, y, 2*aTenth, 1*aTenth);
}

// x, y = bottom center of the arch
function drawArch(x, y, colorR,colorG,colorB, drop = false) {
//   drawArch(110, 250, 120, 80); //ARCH DEFAULT SIZE
  let r = 2*aTenth / 2;          // outer radius
  let ir = r * 0.5;       // inner (doorway) radius
  let cy = y - 1*aTenth + r;     // center of the curved top

  fill(colorR,colorG,colorB);
  stroke(colorR+20, colorG+20, colorB+20);
  strokeWeight(3);
  if(drop)
    strokeWeight(20);

  beginShape();
  vertex(x - r, y);
  vertex(x - r, cy);
  for (let a = PI; a <= TWO_PI; a += 0.05) {   // outer curve
    vertex(x + cos(a) * r, cy + sin(a) * r);
  }
  vertex(x + r, y);
  vertex(x + ir, y);
  vertex(x + ir, cy);
  for (let a = TWO_PI; a >= PI; a -= 0.05) {   // inner curve
    vertex(x + cos(a) * ir, cy + sin(a) * ir);
  }
  vertex(x - ir, y);
  endShape(CLOSE);
}

// x, y = center of the flat edge
function drawOrangeSlice(x, y, colorR,colorG,colorB, drop = false) {
        strokeWeight(3);
    if(drop)
        strokeWeight(20);
  stroke(colorR+20, colorG+20, colorB+20);

  fill(colorR,colorG,colorB);
  arc(x, y, 2*aTenth, 2*aTenth, PI, TWO_PI, CHORD);

}






//I REALLY WANTED THIS IN ANOTHER FILE 
// gameManager.js


const GRID_MIN = 0;
const GRID_MAX = 9;

// Colors for each preset [r, g, b]
const shapeColors = {
  arch:   [200, 90, 60],
  square: [60, 120, 200],
  orange: [240, 150, 30],
  rect:   [80, 170, 100],
};

// The 2D array gameboard (rows x columns, positions 0 to 9).
// Holds the play shape's type at its current cell, null elsewhere.
let board = [];

// Play shape state
let playShape = {
  type: "square",   // the originally made shape (one of the dropSpots keys)
  x: 5,
  y: 5,
};
let spun = false;
let score = 0;

function makeEmptyBoard() {
  board = [];
  for (let row = 0; row <= GRID_MAX; row++) {
    board.push(new Array(GRID_MAX + 1).fill(null));
  }
}

// Pick a random preset from dropSpots and start it in the middle of the board
function spawnShape() {
  const types = Object.keys(dropSpots);
  playShape.type = random(types);
  playShape.x = 5;
  playShape.y = 5;
  spun = false;
  updateBoard();
}

// The shape currently being displayed (spun turns everything into a square)
function currentShapeType() {
  return spun ? "square" : playShape.type;
}

function updateBoard() {
  makeEmptyBoard();
  board[playShape.y][playShape.x] = currentShapeType();
}

function clamp(value) {
  return Math.min(GRID_MAX, Math.max(GRID_MIN, value));
}

// Each preset has a drop spot, plus a mirrored one on the opposite side of the board
// (drawDropBox draws the mirror at width - x*aTenth, i.e. grid cell 10 - x).
function isOnDropSpot() {
  const spot = dropSpots[currentShapeType()];
  const mirrored = [10 - spot[0], 10 - spot[1]];
  const atSpot = playShape.x === spot[0] && playShape.y === spot[1];
  const atMirror = playShape.x === mirrored[0] && playShape.y === mirrored[1];
  return atSpot || atMirror;
}

function handleCommand(cmd) {
  switch (cmd) {
    case "left":  
        if(playShape.x - 1 > 0) playShape.x -= 1; 
        break;
    case "right": 
        if(playShape.x + 1 < 10) playShape.x += 1; 
        break;
    case "up":    
        if(playShape.y - 1 > 0)playShape.y -= 1; 
        break;
    case "down":  
        if(playShape.y + 1 < 10) playShape.y += 1;
        break;
    case "rotate":  spun = !spun; break;
    case "complete":
      if (isOnDropSpot()) {
        score += 1;
        spawnShape()
      }
      playShape.x = 5; // if you miss set position to 0,0
      playShape.y = 5; // if you miss set position to 0,0
      return;
    default:
      return; // unknown or empty command, do nothing
  }
  updateBoard();
}

// Call once from setup()
function initGame() {
  makeEmptyBoard();
  spawnShape();
}

// Call every frame from draw()
function updateGame() {
  if (command.length > 0) {
    handleCommand(command.shift());
  }
}

// Call every frame from draw(), after drawDropBox()
function drawGame() {
  drawPlayShape(
    currentShapeType(),
    playShape.x * aTenth,
    playShape.y * aTenth,
    ...shapeColors[currentShapeType()]
  );

  noStroke();
  fill(0);
  textSize(20);
  textAlign(LEFT, TOP);
  text("Score: " + score, 10, 10);
}

// export {updateGame, drawGame}





// AGAIN SHOULD BE IN ITS OWN FILE 
//voiceManager.js


const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

recognition.processLocally = true;
recognition.continuous = true;
recognition.lang = "en-US";
recognition.interimResults = true;
recognition.maxAlternatives = 1;

const diagnostic = document.querySelector(".output"); // id, not class
const hints = document.querySelector(".hints");
const startBtn = document.querySelector("#startBtn");
const stopBtn = document.querySelector("#stopBtn");

startBtn.onclick = () => {
  recognition.start();
  console.log("Ready to receive command.");
};
stopBtn.onclick = () => {
  recognition.stop();
  console.log("Done receiving");
};

const validCommands = ["left", "right", "up", "down", "complete", "rotate"];

let word = " ";
// let command = [];       // queue of commands waiting to be played
let lastKey = "";       // remembers which word we already queued

recognition.onresult = (event) => {
  const last = event.results.length - 1;
  const result = event.results[last][0].transcript.trim().split(" ");
  const finalResult = result[result.length - 1].toLowerCase();

  // only queue real commands, and only once per spoken word
  const key = `${last}:${result.length}`;
  if (validCommands.includes(finalResult) && key !== lastKey) {
    lastKey = key;
    command.push(finalResult);
    word += finalResult + " ";
    console.log(finalResult);
  }

  diagnostic.textContent = `Result received: ${word}.`;
};

// const SpeechRecognition =
//   window.SpeechRecognition || window.webkitSpeechRecognition;
// const recognition = new SpeechRecognition();

// recognition.processLocally = true;
// recognition.continuous = true;
// recognition.lang = "en-US";
// recognition.interimResults = true;
// recognition.maxAlternatives = 1;

// const diagnostic = document.querySelector(".output");
// const startBtn = document.querySelector("#startBtn");
// const stopBtn = document.querySelector("#stopBtn");

// const validCommands = ["left", "right", "up", "down", "drop", "rotate"];

// const handled = new Set(); // "resultIndex:wordPosition" keys already fired

// startBtn.onclick = () => {
//   recognition.start();
//   console.log("Ready to receive command.");
// };
// stopBtn.onclick = () => {
//   recognition.stop();
//   console.log("Done receiving");
// };

// // result indexes restart from 0 each time a session starts
// recognition.onstart = () => handled.clear();

// recognition.onresult = (event) => {
//   let live = "";

//   // only the results that changed in this event
//   for (let i = event.resultIndex; i < event.results.length; i++) {
//     const transcript = event.results[i][0].transcript;
//     live += transcript;

//     transcript
//       .trim()
//       .toLowerCase()
//       .split(/\s+/)
//       .forEach((w, pos) => {
//         w = w.replace(/[^a-z]/g, ""); // strip punctuation
//         const key = `${i}:${pos}`;
//         if (validCommands.includes(w) && !handled.has(key)) {
//           handled.add(key);
//           command = w;
//           console.log("Command:", w);
//         }
//       });
//   }

//   diagnostic.textContent = `Heard: ${live}`;
// };