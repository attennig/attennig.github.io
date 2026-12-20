import { GAME_WIDTH, GAME_HEIGHT } from "./constants.js";

// One room in the world matrix; only the current room is attached to the page.
export class Canvas {
    constructor(row, col, color, snowy = false){
        this.row = row;
        this.col = col;
        this.color = color;
        this.snowy = snowy;
        this.boxes = [];
        this.trees = [];
        this.items = [];
        this.element = document.createElement("canvas");
        this.element.className = "gameCanvas";
        this.element.width = GAME_WIDTH;
        this.element.height = GAME_HEIGHT;
        this.ctx = this.element.getContext("2d");
        if (!this.ctx) throw new Error("Unable to create the game canvas context");
        this.ctx.imageSmoothingEnabled = false;
    }
    addBox(box){
        this.boxes.push(box);
    }
    addTree(tree){
        this.trees.push(tree);
    }
    resize(w, h, margin){
        this.element.width = GAME_WIDTH;
        this.element.height = GAME_HEIGHT;
        this.ctx.imageSmoothingEnabled = false;
        this.element.style.width = w + "px";
        this.element.style.height = h + "px";
        this.element.style.margin = `${margin}px`;
    }
}
