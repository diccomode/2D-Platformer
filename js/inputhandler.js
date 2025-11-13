import { Vector } from "./vec_mat.js";

export class InputHandler {
    
    constructor() {
        //add 2D vector movement bindings
        //table that can be set with custom binds
        //inputhandler returns vectors, 8 possible directions
        this.binds = [ 
            { dir: new Vector(1,0) , key: 'd' },
            { dir: new Vector(-1,0) , key: 'a' },
            { dir: new Vector(0,1) , key: 's' },
            { dir: new Vector(0,0) , key: 'w' }
        ]
        this.keys = [];
        this.mouse;
        this.#addEventListeners();
    }

    #addEventListeners(){
        document.addEventListener('keydown', this.#onKeyDown.bind(this));
        document.addEventListener('keyup', this.#onKeyUp.bind(this));
        document.addEventListener('mousedown', this.#onMouseDown.bind(this));
        document.addEventListener('mousemove', this.#onMouseMove.bind(this));
    }
    #onKeyDown(evt){
        if(this.keys.indexOf(evt.key) === -1) {
            this.keys.push(evt.key);
        }
    }

    #onKeyUp(evt){
        this.keys.splice(this.keys.indexOf(evt.key), 1);
    }

    #onMouseDown(evt){
        
    }

    getVector() {
        let returnVector = new Vector(0,0);
        this.binds.forEach( b => { 
            if(this.keys.includes(b.key)) {
                returnVector = returnVector.add(b.dir);
            }
        })
        returnVector = returnVector.unit();
        return returnVector;
    }

    getInput() {
        return this.keys;
    }

    #onMouseMove(evt) {
        
    }
}