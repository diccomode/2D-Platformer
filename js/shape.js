import { Vector, Matrix } from "./vec_mat.js";
import { Idle, Falling, Jumping, Rising } from "./states.js";

export class GameObj {

    constructor(game,
        {speed = 0.2, 
        color = "red", 
        vertices = [ new Vector(0,0), 
            new Vector(20,0), 
            new Vector(20,20), 
            new Vector(0,20)],
        translateVertices = true
        } = {}
        ) {

        //properties
        this.game = game;
        this.pos = new Vector(0,0);
        this.acc = new Vector(0,0);
        this.vel = new Vector(0,0);
        this.color = color;
        this.speed = speed;
        this.vertices_ref=vertices;
        this.vertices = [];
        this.dir = new Vector(0,0);
        this.mx = new Matrix(2,2);
        this.ang_acc=0;
        this.ang_vel=0;
        this.angle=0;
        this.gravity = GRAVITY;
        this.states = [new Idle(this.game), new Falling(this.game), new Jumping(this.game)];

        this.size = this.getSize();
        
        //breaking shape into line segments, since I didn't make an object for points
        //I will have to use a for loop to keep this updated. Should refactor later
        this.segments = [];
        this.midpoint = new Vector(this.size.x/2.0, this.size.y/2.0);
        if (translateVertices) this.translateToCenter();
        this.getSegments();
        this.groundray = new Segment(this.pos , this.pos.add(new Vector(0, this.size.y/2)));

    }

    draw(ctx) {
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.lineWidth = 1;
        ctx.strokeStyle = "black";
        ctx.moveTo(this.pos.x + this.segments[0].a.x, this.pos.y + this.segments[0].a.y);
        for (let i=0; i < this.segments.length; i++) {
            ctx.lineTo(this.pos.x + this.segments[i].b.x, this.pos.y + this.segments[i].b.y);
        }
        ctx.fill();
        ctx.stroke();
    }

    update(deltaTime) {
        
        this.pos = this.pos.add(new Vector(this.speed,this.speed).mult(deltaTime));
        this.groundray = new Segment(this.pos , this.pos.add(new Vector(0, this.size.y/2)));
        this.angle+=0.005*deltaTime;
        if (this.angle > 2 * Math.PI) this.angle-=2*Math.PI;
        if (this.angle < 0) this.angle+=2*Math.PI;
        this.mx.rotMx(this.angle);
        for (let i=0; i<this.vertices_ref.length; i++) {
            this.vertices[i] = this.mx.multiplyVec(this.vertices_ref[i]);
        }
        this.getSegments();
    }

    translateToCenter() { //I drew the shapes centered around the top left corner, this will translate to the center of the bounding box
        for (let i=0; i < this.vertices_ref.length; i++) {
            this.vertices[i] = this.vertices_ref[i].subtract(this.midpoint);
        }
        for (let i=0; i < this.vertices_ref.length; i++) {
            this.vertices_ref[i] = this.vertices[i];
        }
    }

    getSegments() {
        this.segments.length=0;
        for(let i = 0; i < this.vertices_ref.length; i++) {
            if (i==this.vertices_ref.length-1) {
                this.segments.push(new Segment(this.vertices[i], this.vertices[0]));
                continue;
            }
            this.segments.push(new Segment(this.vertices[i], this.vertices[i+1]));
        }
    }

    scale(x){
        for(let i = 0; i < this.vertices_ref.length; i++) {
            this.vertices_ref[i] = this.vertices_ref[i].mult(x);
        }
        this.size = this.getSize();
    }

    getSize() {
        //finding bounding box, theres probably a better way to do it
        let maxX = 0;
        let minX = 0;
        let maxY = 0;
        let minY = 0;
        for (let i=0; i < this.vertices_ref.length; i++) {
            if(this.vertices_ref[i].x > maxX) maxX = this.vertices_ref[i].x;
            if(this.vertices_ref[i].x < minX) minX = this.vertices_ref[i].x;
            if(this.vertices_ref[i].y > maxY) maxY = this.vertices_ref[i].y;
            if(this.vertices_ref[i].y < minY) minY = this.vertices_ref[i].y;
        }
        return new Vector(maxX-minX, maxY-minY);
    }

    setPlayer() {
        return new Player(this);
    }

    setDir(v) {
        this.dir = v;
    }

    handleInput(keys) {
       
    }

}



export class Player extends GameObj{

    constructor(gameobj){

        super(gameobj.game, { speed: gameobj.speed, color: gameobj.color, vertices: gameobj.vertices_ref, translateVertices: false });
        
        this.states = [new Idle(this.game), new Falling(this.game), new Jumping(this.game), new Rising(this.game)];
        this.pos = new Vector(this.game.width/2, this.game.height/4);
        this.g_acc= new Vector(0,0);
        this.setCurrentState(this.states[1]);
        this.game.player = this;
        this.frameTimer = 0;
        this.frameInterval = 1000/(FPS*0.5);
        this.framesJumped = 0;
        this.scale(1.3); //making my character bit bigger
    }

    update(deltaTime) {

        //movement code
        this.g_acc = this.g_acc.add(new Vector(0, this.gravity));
        this.acc = this.dir.mult(this.speed).mult(deltaTime);
        this.acc = this.acc.add(this.g_acc); //gravity
        this.vel = this.vel.add(this.dir.mult(this.speed).mult(deltaTime));
        this.vel = this.vel.add(this.acc).mult(0.7); //friction

        this.pos = this.pos.add(this.vel);

        //ground collision check
        this.groundray = new Segment(this.pos , this.pos.add(new Vector(0, this.size.y/2)));
        this.currentState.update();

        //calculating rotation
        this.ang_vel += this.ang_acc*deltaTime;
        this.ang_vel *= 0.7;
        this.angle += this.ang_vel;
        if (this.angle > 2 * Math.PI) this.angle-=2*Math.PI;
        if (this.angle < 0) this.angle+=2*Math.PI;
        this.mx.rotMx(this.angle);
        for (let i=0; i<this.vertices_ref.length; i++) {
            this.vertices[i] = this.mx.multiplyVec(this.vertices_ref[i]);
        }

        this.getSegments();
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.lineWidth = 1;
        ctx.strokeStyle = "black";

        ctx.moveTo(this.pos.x + this.segments[0].a.x, this.pos.y + this.segments[0].a.y);
        for (let i=0; i < this.segments.length; i++) {
            ctx.lineTo(this.pos.x + this.segments[i].b.x, this.pos.y + this.segments[i].b.y);
        }
        
        ctx.stroke();
        ctx.fill();

        ctx.beginPath();
        ctx.strokeStyle = "red";
        ctx.moveTo(this.groundray.a.x,this.groundray.a.y);
        ctx.lineTo(this.groundray.b.x, this.groundray.b.y);
        ctx.stroke();
    }

    setCurrentState(state) {
        this.currentState=state;
        this.currentState.onEnter();
    }
    handleInput(keys) {
        this.currentState.handleInput(keys);
    }
    ground_coll_res(I){
        if(I.offset< 1 - Number.EPSILON) {
            this.pos = this.pos.add(new Vector(0,-(1-I.offset)*this.groundray.b.subtract(this.groundray.a).mag()));
        }
    }
}

export class Segment {
    constructor(a, b) {
        this.a = a;
        this.b = b;
    }
    draw(ctx) {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
    }
}