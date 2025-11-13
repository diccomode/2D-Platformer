import { Vector } from "./vec_mat.js";

class Particle {
    constructor(game){
        this.game = game;
        this.markedforDeletion = false;
    }
    update(){
        this.pos = this.pos.add(new Vector(0,-1));
        this.size *= 0.95;
        if (this.size < 0.5) this.markedForDeletion = true;
    }
}

export class Dust extends Particle{ 
    constructor(game, x, y) {
        super(game);
        this.size = Math.random() * 10;
        this.pos = new Vector(x,y);
        this.vel = new Vector(Math.random()*4, Math.random()*3);
        this.speedModifier = 0.2;
        this.color = 'rgba(80,30,0,0.2)';
    };
    draw(ctx){
        ctx.beginPath();
        ctx.arc(this.pos.x, this.pos.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}