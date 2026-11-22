let video;
let handPose;
let brush;
let hands = [];

class Brush {
  constructor() {
    this.color = color(30, 25, 20);
    this.opacity = 120;
    this.size = 20;
  }

  display(x, y) {
    noStroke();

    let transparency = random(0, this.opacity);
    fill( red(this.color), green(this.color), blue(this.color), transparency);

  circle (x,y,random(15,30));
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
  for (let i = 0; i < hands.length; i++) {
    let hand = hands[i];
    if (hand.keypoints) {
      let kpThumbTip = hand.keypoints[4];
      let kpIndexTip = hand.keypoints[8];
      // let kpMiddleTip = hand.keypoints[12]
      let d = dist(kpThumbTip.x, kpThumbTip.y, kpIndexTip.x, kpIndexTip.y);
      if (d < 20) {
        brush.display(width - kpIndexTip.x, kpIndexTip.y);
      }
    }
  }
}

function gotHands(results) {
  hands = results;
}
