import { GAME_WIDTH, GAME_HEIGHT } from "./constants.js";
import { Canvas } from "./Canvas.js";
import { WORLDS, canvasColor } from "./worlds.js";
import { RenderSystem } from "../systems/RenderSystem.js";
import { Inventory } from "../systems/Inventory.js";
import { Player } from "../entities/Player.js";
import { Box } from "../entities/Box.js";
import { Tree } from "../entities/Tree.js";
import { CHARACTERS } from "./characters.js";
import { toggleLang } from "../i18n/i18n.js";

export class Game {
    constructor(){
        this.container = document.getElementById("gameContainer");
        this.state = "character";
        this.characterIndex = 0;
        this.menuIndex = 0;
        this.world = null;
        this.menuCanvas = new Canvas(-1, -1, "#1876867e");
        this.canvases = [];
        this.canvas = this.menuCanvas;
        this.renderSystem = new RenderSystem();
        this.nearbyBox = null;
        this.nearbyTree = null;
        this.player = null;
        this.inventory = null;
        this.keys = {};
        this.lastTime = 0;
        this.init();
    }
    createCanvasMatrix(world){
        const matrix = [];
        for (let row = 0; row < world.rows; row++){
            matrix[row] = [];
            for (let col = 0; col < world.cols; col++){
                const canvas = new Canvas(row, col, canvasColor(world, row, col), world.snowy);
                for (const data of world.boxes[`${row},${col}`] ?? []){
                    canvas.addBox(new Box(data));
                }
                if (row === world.treeCell.row && col === world.treeCell.col){
                    canvas.addTree(new Tree(world.treeItems));
                }
                matrix[row][col] = canvas;
            }
        }
        return matrix;
    }
    startWorld(index){
        this.world = WORLDS[index];
        this.canvases = this.createCanvasMatrix(this.world);
        this.player = new Player(CHARACTERS[this.characterIndex]);
        this.inventory = new Inventory(this.world);
        this.nearbyBox = null;
        this.nearbyTree = null;
        this.keys = {};
        this.resizeCanvas();
        this.state = "playing";
        const { row, col } = this.world.start;
        this.switchCanvas(this.canvases[row][col]);
    }
    returnToMenu(){
        this.state = "menu";
        this.nearbyBox = null;
        this.nearbyTree = null;
        this.keys = {};
        this.switchCanvas(this.menuCanvas);
    }
    init(){
        this.container.appendChild(this.canvas.element);
        this.resizeCanvas();
        window.addEventListener("resize", () => this.resizeCanvas());
        this.setupInput();
        this.lastTime = performance.now();
        requestAnimationFrame((timestamp) => this.gameLoop(timestamp));
    }
    gameLoop(timestamp){
        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;
        this.update(dt);
        if (this.state === "character"){
            this.renderSystem.renderCharacterSelect(this.canvas, CHARACTERS, this.characterIndex);
        } else if (this.state === "menu"){
            this.renderSystem.renderMenu(this.canvas, WORLDS, this.menuIndex, CHARACTERS[this.characterIndex]);
        } else {
            this.renderSystem.render(
                this.canvas, this.player, this.nearbyBox, this.nearbyTree,
                this.inventory, this.getRemainingMap(), dt
            );
        }
        requestAnimationFrame((nextTimestamp) => this.gameLoop(nextTimestamp));
    }
    update(dt){
        if (this.state !== "playing") return;
        this.player.update(dt, this.keys, this.getExits());
        this.checkCanvasTransition();
        this.updateItems(dt);
        this.inventory.update(dt);
        this.nearbyBox = this.findNearbyBox();
        this.nearbyTree = this.findNearbyTree();
    }
    updateItems(dt){
        const items = this.canvas.items;
        for (let index = items.length - 1; index >= 0; index--){
            const item = items[index];
            item.update(dt);
            if (item.isTouching(this.player)){
                this.inventory.add(item.type);
                items.splice(index, 1);
            }
        }
    }
    findNearbyBox(){
        let closest = null;
        for (const box of this.canvas.boxes){
            if (box.isOpen || !box.isNear(this.player)) continue;
            if (!closest || box.distanceTo(this.player) < closest.distanceTo(this.player)){
                closest = box;
            }
        }
        return closest;
    }
    findNearbyTree(){
        return this.canvas.trees.find((tree) => tree.isNear(this.player)) ?? null;
    }
    handleInteract(){
        if (this.nearbyBox){
            this.canvas.items.push(...this.nearbyBox.open());
            this.inventory.openedBoxes++;
            this.nearbyBox = null;
            return;
        }
        if (!this.nearbyTree) return;
        this.nearbyTree.addItems(this.inventory.placeAvailable());
        if (this.inventory.isComplete) this.state = "complete";
    }
    getRemainingMap(){
        return this.canvases.map((row) => row.map((canvas) =>
            canvas.items.length > 0 || canvas.boxes.some((box) => !box.isOpen)));
    }
    getCanvasAt(row, col){
        return this.canvases[row]?.[col] ?? null;
    }
    getExits(){
        const { row, col } = this.canvas;
        return {
            up: !!this.getCanvasAt(row - 1, col),
            down: !!this.getCanvasAt(row + 1, col),
            left: !!this.getCanvasAt(row, col - 1),
            right: !!this.getCanvasAt(row, col + 1),
        };
    }
    checkCanvasTransition(){
        const player = this.player;
        const centerX = player.x + player.width / 2;
        const centerY = player.y + player.height / 2;
        let dRow = 0, dCol = 0;
        if (centerX < 0) { dCol = -1; player.x += GAME_WIDTH; }
        else if (centerX > GAME_WIDTH) { dCol = 1; player.x -= GAME_WIDTH; }
        else if (centerY < 0) { dRow = -1; player.y += GAME_HEIGHT; }
        else if (centerY > GAME_HEIGHT) { dRow = 1; player.y -= GAME_HEIGHT; }
        else return;
        const next = this.getCanvasAt(this.canvas.row + dRow, this.canvas.col + dCol);
        if (next) this.switchCanvas(next);
    }
    switchCanvas(next){
        this.container.replaceChild(next.element, this.canvas.element);
        this.canvas = next;
    }
    handleCharacterKey(key){
        if (key === "l"){
            toggleLang();
        } else if (key === "e" || key === " " || key === "enter" || key === "1"){
            this.state = "menu";
        }
    }
    handleMenuKey(key){
        if (key === "l"){
            toggleLang();
        } else if (key === "backspace"){
            this.state = "character";
        } else if (key === "e" || key === " " || key === "enter" || key === "1"){
            this.startWorld(0);
        }
    }
    setupInput(){
        window.addEventListener("keydown", (event) => {
            const key = event.key.toLowerCase();
            this.keys[key] = true;
            if (event.repeat) return;
            if (this.state === "character"){
                this.handleCharacterKey(key);
                return;
            }
            if (this.state === "menu"){
                this.handleMenuKey(key);
                return;
            }
            if (key === "backspace"){
                this.returnToMenu();
            } else if (this.state === "playing" &&
                (key === "e" || key === " " || key === "enter")){
                this.handleInteract();
            }
        });
        window.addEventListener("keyup", (event) => {
            this.keys[event.key.toLowerCase()] = false;
        });
        window.addEventListener("contextmenu", () => { this.keys = {}; });
        window.addEventListener("blur", () => { this.keys = {}; });
    }
    getAllCanvases(){
        return [this.menuCanvas, ...this.canvases.flat()];
    }
    resizeCanvas(){
        const ratio = 16 / 9;
        const margin = 15;
        const availableWidth = Math.max(1, window.innerWidth - margin * 2);
        const availableHeight = Math.max(1, window.innerHeight - margin * 2);
        let width, height;
        if (availableWidth / availableHeight > ratio){
            height = availableHeight;
            width = height * ratio;
        } else {
            width = availableWidth;
            height = width / ratio;
        }
        for (const canvas of this.getAllCanvases()){
            canvas.resize(width, height, margin);
        }
    }
}
