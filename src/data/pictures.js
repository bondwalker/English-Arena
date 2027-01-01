// Picture Vocabulary. Each room has levels, and each level is one photo with its words.
//
// To add a level: put the photo in public/art/scenes, then copy the level below.
//   size: the photo's width and height in pixels
//   box:  where the thing is in the photo, in pixels: [left, top, width, height]
//   alt:  other names to accept when students type the word (optional)
export const PICTURE_LEVELS = {
  pic_kitchen_1: {
    label: "Kitchen 1: Cooking Utensils",
    photo: "/art/scenes/kitchen-1-cooking-utensils.webp",
    size: [1672, 941],
    words: [
      { word: "spatula", box: [440, 55, 140, 390], def: "A flat tool used to lift or turn food.", eg: "Use the spatula to flip the pancake." },
      { word: "wooden spoon", box: [600, 55, 125, 395], def: "A spoon made of wood, used for stirring food.", eg: "Stir the soup with a wooden spoon." },
      { word: "ladle", box: [735, 55, 155, 385], def: "A deep spoon used to serve soup or sauce.", eg: "Pour the soup into a bowl with a ladle." },
      { word: "whisk", box: [905, 75, 145, 375], def: "A tool used to beat eggs or mix ingredients.", eg: "Beat the eggs with a whisk." },
      { word: "tongs", box: [1070, 75, 135, 375], def: "A tool used to grip and lift food.", eg: "Turn the sausages with the tongs." },
      { word: "slotted spoon", box: [1222, 55, 127, 395], def: "A spoon with holes that let liquid drain away.", eg: "Lift the vegetables with a slotted spoon." },
      { word: "potato masher", box: [88, 490, 222, 405], def: "A tool used to crush cooked potatoes.", eg: "Use a potato masher to mash the potatoes.", alt: ["masher"] },
      { word: "vegetable peeler", box: [350, 655, 195, 250], def: "A tool used to remove thin skin from vegetables.", eg: "Peel the carrot with a vegetable peeler.", alt: ["peeler", "potato peeler"] },
      { word: "grater", box: [553, 508, 256, 388], def: "A tool used to shred food into small pieces.", eg: "Grate the cheese with a grater.", alt: ["cheese grater"] },
      { word: "kitchen scissors", box: [835, 590, 265, 318], def: "Scissors used to cut food or food packaging.", eg: "Cut the herbs with kitchen scissors.", alt: ["scissors"] },
      { word: "pastry brush", box: [1110, 578, 192, 322], def: "A brush used to spread egg, oil or butter on food.", eg: "Brush the pastry with egg using a pastry brush." },
      { word: "garlic press", box: [1325, 677, 330, 202], def: "A tool used to crush garlic cloves.", eg: "Crush the garlic with a garlic press.", alt: ["garlic crusher"] },
    ],
  },
};
