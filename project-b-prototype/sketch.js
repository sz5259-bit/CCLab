

// the layout 

let w = 900;
let h = 700;

const paperWidth = 420;
const paperHeight = 340;
const paperX = (w-paperWidth)/2;
const paperY = h - paperHeight - 40;

const spiralX = w/2; // center of the spiral 
const spiralY = 330;

//spiral 

const startR = 30; // 1st distance from the center of the spiral
const maxR = 650; // max dist from center; words will be removed if they go beyond this distance
const travelFrames = 70; // number of frames it takes for a word to travel from the center to the max distance
//const golden = 2.4;

// variables 

let video;
let handPose;
let brush;
let hands = [];

let inkLayer; // seperate layer for the brush 
let words = [];
let nextAngle = 0;

let prompts = ['永','愛','美','善','真','和','平','喜','樂','福','義','仁','禮','智','信'];
let prompts2 = [ 'حُب', 'سلام', 'سعادة', 'حرية', 'أمل', 'إيمان', 'رحمة', 'تسامح', 'كرامة', 'سلامة', 'صدق', 'شجاعة', 'صبر', 'وفاء'];
let promptIndex = 0;
let promptAlpha = 0; // for fading in the prompt text

//let inkVisible = false; // whether anything has been drawn on the paper

//brush variables 
let brushSize = 25;
let spring = 0.4;
let friction = 0.45;

let x = 0;
let y = 0;

let v = 0.5; // movement speed of the brush
let r = 0; // radius of the brush
let vx = 0; // horizontal velocity of the brush
let vy = 0; // vertical velocity of the brush 

let oldR = 0;
let oldX = 0;
let oldY = 0;

let splitNum = 100;
let diff = 5; //

let isBrushActive = false; 
let lostFrames = 0; 

class Brush {
  constructor() {
    this.color = color(30, 25, 20);
  }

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

      stroke(
        red(this.color),
        green(this.color),
        blue(this.color),
        85
      );

      strokeWeight(oldR + diff);
      line(oldX, oldY, x, y);

       strokeWeight(oldR);
       line(
        x + diff * 1.5,
        y + diff * 2,
        oldX + diff * 2,
        oldY + diff * 2
       );

       line(
        x - diff,
        y - diff,
        oldX - diff,
        oldY - diff
       );

    }
  }
}

// class Background {
//   constructor() {
//     let words = []; // stores the word objects
//     let writtenStrokes = []; //collects the handwritting 

//     this.strokes = strokes;

//     this.position = 0
//     this.roation = 0
//     this.scale = 0
//     this.opacity = 0

//     this.version = //paper version 

//     //on "paper"

//     detach() {
//       //the words and strokes are detached from the background and can be manipulated independently
//     } //how exactly? Boolean variable? Function? this.version= detaching

//     move() { //word moves
//       if (this.version == "detached") { //vs suggestion
//         this.position.x +=2; 
//         this.position.y +=2;
//       }
// }


async function setup() {
  createCanvas(640, 480); //webcam

  console.log("ml5 version:", ml5.version);

  brush = new Brush();

  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  handPose = await ml5.handPose();

  handPose.detectStart(video, gotHands);
}

function draw() {
  let isDrawing = false;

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

      if (d < 20) {

        let targetX = width - kpIndexTip.x;
        let targetY = kpIndexTip.y;

        //

      if (!isBrushActive) {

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
}

// release the brush when the hand is not detected
if (!isDrawing && isBrushActive) { 

  vx = 0;
  vy = 0;

  isBrushActive = false;
  
}

  function gotHands(results) {
  hands = results;

}
