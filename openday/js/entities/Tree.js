import { GAME_WIDTH, GAME_HEIGHT } from "../core/constants.js";
import { ITEM_TYPES } from "../core/items.js";

const TREE_DECORATIONS = ["star", "stars", "ornament", "light", "lights"];
const GROUND_ITEMS = ["presents", "milk", "cookie"];

export class Tree {
    constructor(requiredItems){
        this.x = GAME_WIDTH / 2;
        this.y = 350;
        this.requiredItems = requiredItems;
        this.decorations = {};
    }
    isNear(player){
        const dx = player.x + player.width / 2 - this.x;
        const dy = player.y + player.height / 2 - (GAME_HEIGHT / 2);
        return Math.hypot(dx, dy) <= 150;
    }
    addItems(items){
        for (const [type, count] of Object.entries(items)){
            this.decorations[type] = (this.decorations[type] ?? 0) + count;
        }
    }
    draw(ctx){
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "380px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
        ctx.fillText("🌲", this.x, this.y);

        const placements = {
            star: [[this.x, this.y - 225]],
            stars: [[this.x + 85, this.y - 65]],
            ornament: [
                [this.x - 55, this.y - 55],
                [this.x + 65, this.y - 5],
                [this.x - 30, this.y + 75],
            ],
            light: [
                [this.x - 75, this.y - 80],
                [this.x + 70, this.y + 65],
            ],
            lights: [
                [this.x, this.y - 120],
                [this.x - 95, this.y - 40],
                [this.x + 95, this.y + 15],
                [this.x - 60, this.y + 90],
            ],


            //
        };
        for (const type of TREE_DECORATIONS){
            const count = type === "ornament"
                ? (this.decorations[type] ? placements[type].length : 0)
                : Math.min(this.decorations[type] ?? 0, placements[type].length);
            if (!count) continue;
            ctx.font = type === "ornament"
                ? "40px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif"
                : type === "light" || type === "lights"
                    ? "45px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif"
                    : "56px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
            for (let index = 0; index < count; index++){
                const [x, y] = placements[type][index];
                ctx.fillText(ITEM_TYPES[type].icon, x, y);
            }
        }

        const groundPositions = {
            presents: [this.x, this.y + 205],
            milk: [this.x - 65, this.y + 205],
            cookie: [this.x + 65, this.y + 205],
        };
        for (const type of GROUND_ITEMS){
            if (!this.decorations[type]) continue;
            ctx.font = "52px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
            const [x, y] = groundPositions[type];
            ctx.fillText(ITEM_TYPES[type].icon, x, y);
        }
        ctx.restore();
    }
}
