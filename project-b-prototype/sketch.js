

// layout settings 

let paperWidth; 
let paperHeight; 
let paperX;
let paperY; 

let spiralX;// center of the spiral 
let spiralY;

//spiral settings
let startR = 30; // 1st distance from the center of the spiral
let maxR = 900; // max dist from center; words will be removed if they go beyond this distance
let spin = 0; 
let twist = 0.03;

let step = 10; //how far a word moves out when a new one's added
let copies = 6;

//
let video;
let handPose;
let brush;
let hands = [];

let inkLayer; // seperate,transparent, layer for the brush strokes so that they can be manipulated independently of the background and the words
let words = [];

let prompts = [
  //chinese 
  '永','愛','美','善','真','和','平','喜','樂','福','義','仁','禮','智','信',
  //arabic 
  'حُب', 'سلام', 'سعادة', 'حرية', 'أمل', 'إيمان', 'رحمة', 'تسامح', 'كرامة', 'سلامة', 'صدق', 'شجاعة', 'صبر', 'وفاء'
];

let currentPrompt;

//brush settings 
let brushSize = 10;
let spring = 0.5;
let friction = 0.4;

let x = 0;
let y = 0;

let v = 0.5; // movement speed of the brush
let r = 0; // radius of the brush
let vx = 0; // horizontal velocity of the brush
let vy = 0; // vertical velocity of the brush 

let oldR = 0;
let oldX = 0;
let oldY = 0;

let splitNum = 20;
let diff = 5; 

let isBrushActive = false; 
let lostFrames = 0; 

let bgImg; //background image 

class Brush {
  constructor() {
    this.color = color(30, 25, 20);
  }

  //draws on inkLayer instead of the main canvas
  display() {
    v += sqrt(vx * vx + vy * vy) - v;
    v *= 0.6;

    oldR = r;
    r = brushSize - v;

    for (let i = 0; i<splitNum; i++) {

      oldX = x;
      oldY = y; 

      x += vx / splitNum;
      y += vy / splitNum;

      oldR += (r - oldR) / splitNum;

      if (oldR < 1) {
        oldR = 1;
      }

       inkLayer.stroke(30, 25, 20, 85);
       inkLayer.strokeWeight(oldR + diff); //draws on the transparent layer instead of the main canvas
       inkLayer.line(oldX, oldY, x, y);

       inkLayer.strokeWeight(oldR);
       inkLayer.line(
        x + diff * 1.5,
        y + diff * 2,
        oldX + diff * 2,
        oldY + diff * 2
       );

       inkLayer.line(
        x - diff,
        y - diff,
        oldX - diff,
        oldY - diff
       );

    }
  }
}

class FloatingWord {
  constructor(img) { //vs code recomendation
    
    this.img = img; //pic of the ink
    this.radius = startR; //distance from the center of the spiral
    this.targetRadius = startR; //where the word is heading  
  }

   update() {
    this.targetRadius += 0.1;
    this.radius = lerp (this.radius, this.targetRadius, 0.04);
   }

      isGone() {
      return this.radius > maxR; //completely leaves the screen
       }
  

    display() {

      let angle = this.radius * twist + spin; 

      let px = spiralX + cos(angle) * this.radius;
      let py = spiralY + sin(angle) * this.radius;

      // words grow outward
      let s = map(this.radius, startR, maxR, 0.15, 0.6);
      
      push();
      translate(px, py);
      rotate(angle + HALF_PI); 
      imageMode(CENTER);
      image(this.img, 0, 0, paperWidth*s, paperHeight*s);
      pop();
    } 
}


async function setup() {

  createCanvas(windowWidth, windowHeight); //main canvas 

paperWidth = width/2;
paperHeight = height/2;
paperX = (width - paperWidth) / 2;
paperY = (height - paperHeight)/2;

spiralX = width/2; // center of the spiral 
spiralY = height/2;

  inkLayer = createGraphics(paperWidth, paperHeight); //!! vs code recommendation
  // createGraphics creates a blank, transparent second canvas inside my code so that 
  currentPrompt = random(prompts);

  brush = new Brush();

  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  bgImg = await loadImage('background.jpg/background1.jpeg');

  handPose = await ml5.handPose();

  handPose.detectStart(video, gotHands);
}

function draw() {

  image(bgImg, 0, 0, windowWidth, windowHeight);
  //background(245); 
  noStroke();

  spin += 0.004;

  // the spiral of words goes in the background 
  for (let i = 0; i < words.length; i++) {
    words[i].update();
    words[i].display();

    if (words[i].isGone()) {
      words.splice(i, 1);
  }
} // ! had this bracket after drawPrompt(); 

  drawPaper();
  image(inkLayer, paperX, paperY);
  showHands();
  drawPrompt();
}

function drawPaper() {
  fill(247, 242, 230);
  rect(paperX, paperY, paperWidth, paperHeight, 4);
}

function drawPrompt() {
  textAlign(CENTER, CENTER);
  textFont('serif');
  textSize(150);
  fill(30,25,20);

  text(currentPrompt, width/2, height * 0.1); //! misspelled word 

  textSize(12);
  text('pinch to write  |  SPACE to release', width/2, paperY-14);
}

function showHands() { 
  let isDrawing = false

  for (let i = 0; i < hands.length; i++) {
    let hand = hands[i];
    if (hand.keypoints) {
      let kpThumbTip = hand.keypoints[4];
      let kpIndexTip = hand.keypoints[8];
      
      let d = dist (
       kpThumbTip.x, 
       kpThumbTip.y,
       kpIndexTip.x,
       kpIndexTip.y
      );

      //shadow circles 
      let shadowIndexX = paperX + map(kpIndexTip.x, 0, 640, paperWidth, 0);
      let shadowIndexY = paperY + map(kpIndexTip.y, 0, 480, 0, paperHeight);
      let shadowThumbX = paperX + map(kpThumbTip.x, 0, 640, paperWidth, 0);
      let shadowThumbY = paperY + map(kpThumbTip.y, 0, 480, 0, paperHeight);

      push();
      noStroke();
      fill(30,25, 20, 50);
      circle(shadowIndexX, shadowIndexY, 20);
      circle(shadowThumbX, shadowThumbY, 20);
      pop();

      if (d < 15) {

        let targetX = map(kpIndexTip.x, 0, 640, paperWidth, 0);
        let targetY = map(kpIndexTip.y, 0, 480, 0, paperHeight);


      if (isBrushActive ===  false) {
         isBrushActive = true;

        x = targetX;
        y = targetY;

        vx = 0;
        vy = 0;

        v = 0;
        r = brushSize;
        
      }

      // this gives the "spring" effect
      vx += (targetX - x) * spring;
      vy += (targetY - y) * spring;
      
      vx *= friction;
      vy *= friction;

      // draw the brush 
        brush.display();

        isDrawing = true;
      }
    }
  }
  

if (isDrawing) { 
  lostFrames = 0;
} else if (isBrushActive) {
  lostFrames++;
  if (lostFrames > 6) {
  isBrushActive = false;
} 
}
} //! 

function detachWord() {
  //pushes the old words outward
  for (let i=0; i<words.length; i++) {
    words[i].targetRadius += step*copies;
  }

  let img = inkLayer.get();

  for (let i = 0; i < copies; i++) {
    let word = new FloatingWord(img); //it makes one new floating word using the same ink pic
    word.radius = startR + i * step;
    word.targetRadius = word.radius;
    words.push(word);
  }
  inkLayer.clear(); //empties the paper
  isBrushActive = false;
  currentPrompt = random(prompts);
}

 function keyPressed() {
  //works for the SPACE button
   if (key === ' ') { // ! didn't add space inside the '' 
    detachWord();
    return false; 
   }

    if (key === 'c') {
      inkLayer.clear();
    }
   
 }

  function gotHands(results) {
  hands = results;

} 
