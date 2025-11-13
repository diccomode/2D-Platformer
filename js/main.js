import { Game } from "./game.js";
import { GameObj, Player } from "./shape.js";
import { Vector } from "./vec_mat.js";

const Canvas = document.getElementById("canvas1");
Canvas.width=900;
Canvas.height=600;
const ctx = Canvas.getContext("2d");

let lastFrameTime = 0;
let lastTickTime = 0;
const fps = 1000/FPS;
const tickrate = 1000/TICK;

const game = new Game(Canvas, ctx);
game.addShape(new GameObj(game));
let triangle =  [new Vector(0,0), new Vector(20,0), new Vector(10,20)];
game.addShape(new GameObj(game, {speed: 0.05, color: "blue", vertices: triangle}));
let star =  [new Vector(3,20), new Vector(10,0), new Vector(17,20), new Vector(0,7), new Vector(20,7)];
game.addShape(new GameObj(game, {speed: 0.1, color: "yellow", vertices: star}));

game.shapes[2]= game.shapes[2].setPlayer();
game.shapes[2].scale(1.4);

function animate(timestamp) {
    const deltaTime = timestamp - lastFrameTime;
    const tickDelta = timestamp - lastTickTime;
    
    /*if (tickDelta > tickrate) {
        game.update(tickDelta);
        lastTickTime = timestamp;
    }*/
    
    if (deltaTime > fps) {
        game.update(deltaTime);
        game.draw();
        lastFrameTime = timestamp;
    }
    requestAnimationFrame(animate);
}

animate(0);