import { Vector } from "./vec_mat.js";
import { Dust } from "./particle.js";

const states = {
    IDLE: 0,
    FALLING: 1,
    JUMPING: 2,
    RISING: 3
};

class State{
    constructor(state, game){
        this.state = state;
        this.game = game;
    }
}

export class Idle extends State{
    constructor(game){
        super('IDLE', game);
    }

    onEnter(){
        if(this.game.player) {
            this.game.player.gravity=0;
        }
    }

    update(){
        
        let collision = false;
        for(let i = 0; i < this.game.ground.length; i++) {
            let I = checkIntersection(this.game.player.groundray.a, this.game.player.groundray.b, this.game.ground[i].a, this.game.ground[i].b);
            if(I) {
                this.game.player.ground_coll_res(I);
                collision = true;
            }
        }
        if(!collision) this.game.player.setCurrentState(this.game.player.states[PLAYER_STATES.FALLING]);
    }

    handleInput(keys){ 
        if(keys.includes('q') && !keys.includes('e')) this.game.player.ang_acc = -0.005;
        if(keys.includes('e') && !keys.includes('q')) this.game.player.ang_acc = 0.005;
        if(!keys.includes('q') && !keys.includes('e')) this.game.player.ang_acc = 0;
        if(keys.includes(' ')) { 
            this.game.player.setCurrentState(this.game.player.states[PLAYER_STATES.JUMPING]);
        }
    }
    
}

export class Falling extends State{
    constructor(game){
        super('FALLING', game);
    }

    onEnter(){
        if(this.game.player) {
            this.game.player.gravity=GRAVITY;
        }
    }

    handleInput(keys){ 
        if(keys.includes('q') && !keys.includes('e')) this.game.player.ang_acc = -0.005;
        if(keys.includes('e') && !keys.includes('q')) this.game.player.ang_acc = 0.005;
        if(!keys.includes('q') && !keys.includes('e')) this.game.player.ang_acc = 0;
    }

    update() {
        this.game.ground.forEach( (g) => { 
            let I = checkIntersection(this.game.player.groundray.a, this.game.player.groundray.b, g.a, g.b);
            if(I) {
                this.game.player.vel = this.game.player.vel.mult(0); //tend to fall through the floor without this
                this.game.player.g_acc=this.game.player.g_acc.mult(0);
                this.game.player.setCurrentState(this.game.player.states[PLAYER_STATES.IDLE]);
            }
        });
    }

}

export class Rising extends State{
    constructor(game){
        super('RISING', game);
    }

    onEnter(){
        if(this.game.player) {
            this.game.player.gravity=GRAVITY;
        }
    }

    handleInput(keys){ 
        if(keys.includes('q') && !keys.includes('e')) this.game.player.ang_acc = -0.005;
        if(keys.includes('e') && !keys.includes('q')) this.game.player.ang_acc = 0.005;
        if(!keys.includes('q') && !keys.includes('e')) this.game.player.ang_acc = 0;
    }

    update(){
        if(this.game.player.vel.y > 0) this.game.player.setCurrentState(this.game.player.states[PLAYER_STATES.FALLING]);
    }

}

export class Jumping extends State{
    constructor(game){
        super('JUMPING', game);
    }

    onEnter(){
        if(this.game.player) {
            this.game.player.gravity=GRAVITY;
            this.game.player.framesJumped=0;
        }
    }

    handleInput(keys){ 
        if(keys.includes('q') && !keys.includes('e')) this.game.player.ang_acc = -0.005;
        if(keys.includes('e') && !keys.includes('q')) this.game.player.ang_acc = 0.005;
        if(!keys.includes('q') && !keys.includes('e')) this.game.player.ang_acc = 0;
    }

    update(){
        if(this.game.player.framesJumped < ACTIVE_JUMP_FRAMES) {
            this.game.player.framesJumped++;
            this.game.player.g_acc = this.game.player.g_acc.add(new Vector(0, JUMP_HEIGHT).mult(1/this.game.player.framesJumped));
        } else {
            this.game.player.setCurrentState(this.game.player.states[PLAYER_STATES.RISING]);
        }
    }

}