// The snowy 3 x 3 world contains tree supplies at its corners and side cells.
export const WORLDS = [
    {
        id: "3",
        rows: 3,
        cols: 3,
        start: { row: 1, col: 1 },
        hue: 205,
        hueStep: 5,
        saturation: 4,
        lightness: 75,
        snowy: true,
        treeCell: { row: 1, col: 1 },
        treeItems: [
            "star", "ornament", "lights", "presents", "milk", "cookie",
            "stars", "lights", "lights", "light", "light",
        ],
        boxes: {
            "0,0": [{ x: 220, y: 180, color: "#dfd008", items: ["star"] }],
            "0,2": [{ x: 940, y: 180, color: "#c859d6", items: ["ornament", "lights"] }],
            "2,0": [{ x: 220, y: 430, color: "#176b45", items: ["cookie", "milk"] }],
            "2,2": [{ x: 940, y: 430, color: "#b42335", items: ["presents"] }],
            "2,1": [{ x: 580, y: 430, color: "#59b959", items: ["stars"] }],
            "0,1": [{ x: 450, y: 290, color: "#6e0a96", items: ["light"] }],
            "1,2": [{ x: 850, y: 390, color: "#A5F3de", items: ["light"] }],
            "1,0": [{ x: 850, y: 390, color: "#17dba7", items: ["lights", "lights"] }],
        },
    },
];

// Background color of canvas (row, col) in the given world.
export function canvasColor(world, row, col){
    const hue = world.hue + (row * world.cols + col) * world.hueStep;
    return `hsl(${hue}, ${world.saturation}%, ${world.lightness}%)`;
}
