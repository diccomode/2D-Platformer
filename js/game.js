import { GameObj, Segment } from "./shape.js";
import { InputHandler } from "./inputhandler.js";
import { Vector } from "./vec_mat.js";
/* 
-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=
I built this to get the project started, it's just a base object that handles the session. 
I want it to be able to load levels, suspend the game, save the game 
-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=
*/
export class Game {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.width = canvas.width;
        this.height = canvas.height;
        this.bg = bg;
        this.ground = [
            new Segment( new Vector(80, this.height - 100), new Vector(this.width-80, this.height - 100)),
            new Segment( new Vector(480, this.height - 200), new Vector(this.width-140, this.height - 200)),
            new Segment( new Vector(720, this.height - 350), new Vector(this.width-30, this.height - 350))
        ];
        this.shapes = [];
        this.particles=[];
        this.inputHandler = new InputHandler();
        this.player = null;
    }

    update(deltaTime) {
        this.shapes.forEach( shape => {
            shape.setDir(this.inputHandler.getVector());
            shape.handleInput(this.inputHandler.getInput());
            shape.update(deltaTime);
        });
        
        //particles
        /*this.particles.forEach( (p) => { 
            p.update();
        });
        this.particles = this.particles.filter(p => !p.markedForDeletion);*/
    }

    draw() {
        this.ctx.clearRect(0,0,this.canvas.width, this.canvas.height);

        this.ctx.beginPath();
        this.ctx.fillStyle='#FFFFFF';
        this.ctx.lineWidth=2;
        this.ctx.strokeStyle="black";
        this.ctx.rect(0,0,this.canvas.width, this.canvas.height);
        this.ctx.fill();
        this.ctx.stroke();
        //this.ctx.drawImage(this.bg, 0, 0);
        
        this.ground.forEach( (g) => { 
            this.ctx.beginPath();
            this.ctx.arc(g.b.x, g.b.y, 5, 0, 2*Math.PI);
            this.ctx.stroke();
            this.ctx.beginPath();
            this.ctx.arc(g.a.x, g.a.y, 5, 0, 2*Math.PI);
            this.ctx.stroke();
            this.ctx.beginPath();   
            this.ctx.moveTo(g.a.x, g.a.y);
            this.ctx.lineTo(g.b.x, g.b.y);
            this.ctx.stroke();
            
        });

        this.shapes.forEach( shape => {
            shape.draw(this.ctx);
        });

        /*this.particles.forEach( p => {
            p.draw(this.ctx);
        });*/

    }

    addShape(shape) {
        this.shapes.push(shape);
    }
}