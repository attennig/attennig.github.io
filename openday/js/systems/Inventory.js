// Tracks collected items and those already placed on the Christmas tree.
export class Inventory {
    constructor(world){
        const boxes = Object.values(world.boxes).flat();
        this.totalBoxes = boxes.length;
        this.totalItems = boxes.reduce((sum, box) => sum + box.items.length, 0);
        this.requiredItems = world.treeItems;
        this.openedBoxes = 0;
        this.counts = {};
        this.placed = {};
        this.collected = 0;
        this.placedCount = 0;
        this.lastType = null;
        this.messageTime = 0;
    }

    remove(type){
        const count = this.counts[type] ?? 0;
        if (count === 0) return false;
        if (count === 1) delete this.counts[type];
        else this.counts[type] = count - 1;
        this.placed[type] = (this.placed[type] ?? 0) + 1;
        this.placedCount++;
        this.lastType = type;
        this.messageTime = 0.5;
        return true;
    }

    add(type){
        this.counts[type] = (this.counts[type] ?? 0) + 1;
        this.collected++;
        this.lastType = type;
        this.messageTime = 1.5;
    }
    placeAvailable(){
        const placedNow = {};
        for (const type of this.requiredItems){
            if (!this.remove(type)) continue;
            placedNow[type] = (placedNow[type] ?? 0) + 1;
        }
        return placedNow;
    }
    update(dt){
        this.messageTime = Math.max(0, this.messageTime - dt);
    }
    get isComplete(){
        return this.placedCount === this.totalItems;
    }
}
