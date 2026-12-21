/** Data for scripts/starter-products.ts: your first 6 products (see that file for how to load them). Prices in paise. */
export type Starter = {
  slug: string; sku: string; name: string; cat: string; price: number; mrp: number; featured?: boolean;
  ageMinMonths: number; ageMaxMonths: number | null; skills: string[];
  shortDescription: string; description: string; specs: string; benefits: string; howToPlay: string; playIdeas: string;
  inTheBox: string; safetyInfo: string; materials: string; faqs: string; imageAlt: string; seoTitle: string; seoDescription: string;
};

export const STARTER_PRODUCTS: Starter[] = [
  {
    slug: "wooden-rainbow-stacker", sku: "LL-001", name: "Wooden Rainbow Stacker", cat: "montessori",
    price: 79900, mrp: 99900, featured: true,
    ageMinMonths: 12, ageMaxMonths: 72, skills: ["fine-motor", "creativity", "problem-solving"],
    shortDescription: "Nesting wooden arches that become tunnels, bridges and towers. A first-birthday favourite that grows with your child.",
    description:
      "A rainbow of smooth wooden arches that nest neatly inside each other. Toddlers start by taking them apart and putting them back, which is a real puzzle about size and order.\n\n" +
      "As they grow, the arches turn into tunnels for cars, bridges, cradles for dolls, balancing towers and whatever else they imagine. Open-ended toys like this get played with for years, not weeks.",
    specs: "Pieces: Graduated wooden arches (see In the box)\nAge: 12 months and up\nPlay type: Open-ended, Montessori-inspired",
    benefits:
      "Fine motor & hand-eye coordination: Lifting, turning and fitting each arch trains small hands to work with the eyes.\n" +
      "Problem solving: Putting the rainbow back together means comparing sizes and trying again.\n" +
      "Creativity & imagination: With no single right way to play, the arches become anything a child invents.",
    howToPlay:
      "Start with the rainbow assembled and let your child lift the arches out one by one.\n" +
      "Show how the smallest arch fits inside the next one.\n" +
      "Let them try to rebuild it on their own, without correcting every step.\n" +
      "Once they have the idea, stand the arches up as tunnels, bridges or a wobbly tower.",
    playIdeas:
      "Beginner: Take the arches apart and name each colour together.\n" +
      "Advanced: Rebuild the rainbow from smallest to biggest without help.\n" +
      "With a parent: Build a tunnel and roll a ball or toy car through it.\n" +
      "Challenge: How tall a tower can you balance before it falls?",
    inTheBox: "Graduated wooden rainbow arches (count as per your supplier)",
    safetyInfo:
      "For children 12 months and up. Adult supervision recommended. Check regularly for splinters, cracks or loose paint and stop using the toy if you find any. Do not leave a young child alone with stacked pieces they could pull down.",
    materials: "Wood with non-toxic, child-safe paint",
    faqs:
      "Is it safe for a one-year-old? | Yes, it is made for ages 12 months and up. The pieces are large and smooth, but always supervise play.\n" +
      "How do I clean it? | Wipe with a slightly damp cloth and let it dry. Do not soak or wash it in water.\n" +
      "Will my child outgrow it quickly? | No. Toddlers stack and sort; older children use it for building, pretend play and balancing games.",
    imageAlt: "Wooden rainbow stacker made of nesting colourful arches",
    seoTitle: "Wooden Rainbow Stacker | Montessori Toy for 1 Year Olds",
    seoDescription: "Montessori wooden rainbow stacker for babies and toddlers. Builds fine motor skills, problem solving and imagination. A classic first birthday gift.",
  },
  {
    slug: "wooden-geometric-shape-sorter", sku: "LL-002", name: "Wooden Geometric Shape Sorter", cat: "montessori",
    price: 54900, mrp: 74900,
    ageMinMonths: 12, ageMaxMonths: 48, skills: ["problem-solving", "logical-thinking", "fine-motor"],
    shortDescription: "Chunky wooden shapes to sort onto pegs by shape and colour. Teaches shapes, colours and counting in one simple toy.",
    description:
      "Each column takes only one shape, so a child has to look closely, turn the piece and find where it fits. That small 'aha' when a piece slides on is exactly how early problem solving grows.\n\n" +
      "The same toy later teaches colour names, counting and simple patterns, so it stays useful well into preschool.",
    specs: "Shapes: Several geometric shapes on matching pegs\nAge: 12 months and up\nPlay type: Sorting and stacking",
    benefits:
      "Problem solving: Matching each piece to the right peg means testing, turning and trying again.\n" +
      "Logical thinking: Sorting by shape, then by colour, is a first step towards grouping and classifying.\n" +
      "Fine motor & hand-eye coordination: Guiding a hole onto a peg builds a steady, precise grip.",
    howToPlay:
      "Take all the pieces off and mix them up.\n" +
      "Hold up one piece and say its shape and colour out loud.\n" +
      "Let your child find the peg it fits on.\n" +
      "Keep going until every peg is full, then count the pieces together.",
    playIdeas:
      "Beginner: Put any piece on any peg it fits; just enjoy stacking.\n" +
      "Advanced: Sort by shape first, then make each column one colour.\n" +
      "With a parent: Hide one piece behind your back and describe it; your child guesses which.\n" +
      "Challenge: Copy a colour pattern you build on one peg.",
    inTheBox: "Wooden base with pegs\nWooden shape pieces (count as per your supplier)",
    safetyInfo:
      "For children 12 months and up. Adult supervision recommended. Check pieces regularly for damage and remove any broken part straight away.",
    materials: "Wood with non-toxic, child-safe paint",
    faqs:
      "What age is it best for? | Most children start enjoying it around 12 to 18 months and keep using it until about 4.\n" +
      "Are the pieces too small for a baby? | The pieces are made for ages 12 months and up. Supervise play and check for damage.\n" +
      "How do I clean it? | Wipe with a slightly damp cloth and let it dry.",
    imageAlt: "Wooden shape sorter with colourful geometric shapes on pegs",
    seoTitle: "Wooden Shape Sorter Toy | Shapes & Colours for Toddlers",
    seoDescription: "Montessori wooden geometric shape sorter for toddlers. Learn shapes, colours and counting while building fine motor and problem-solving skills.",
  },
  {
    slug: "wooden-number-counting-board", sku: "LL-003", name: "Wooden Number & Counting Board", cat: "learning-games",
    price: 49900, mrp: 69900,
    ageMinMonths: 24, ageMaxMonths: 72, skills: ["numeracy", "fine-motor", "memory-focus"],
    shortDescription: "Lift-out number pieces from 0 to 9 that kids count, match and place. Makes numbers something they can hold.",
    description:
      "Children learn what '5' means by holding five things, not by seeing the symbol. This board pairs each number with a matching set of objects, so counting and the written number connect naturally.\n\n" +
      "Lift-out pieces turn practice into a puzzle, and the board quietly shows the order of numbers every time it is put back together.",
    specs: "Numbers: 0 to 9\nAge: 2 years and up\nPlay type: Puzzle and counting",
    benefits:
      "Numbers & early maths: Matching each number to the right quantity builds real number sense.\n" +
      "Fine motor & hand-eye coordination: Picking up and placing pieces strengthens the pincer grip used for writing later.\n" +
      "Memory & concentration: Remembering where each number goes builds focus and recall.",
    howToPlay:
      "Take out all the number pieces.\n" +
      "Pick one, say the number and count the matching pictures together.\n" +
      "Let your child find its place on the board.\n" +
      "When the board is full, point and count from 0 to 9 out loud.",
    playIdeas:
      "Beginner: Place pieces with help and name each number.\n" +
      "Advanced: Fill the board in order, 0 to 9, with no help.\n" +
      "With a parent: Hide one piece; your child works out which number is missing.\n" +
      "Challenge: Pick two pieces and count which number is bigger.",
    inTheBox: "Wooden number board\nNumber pieces 0 to 9",
    safetyInfo:
      "For children 2 years and up. Contains small parts that may be a choking hazard for children under 3; supervise play. Check pieces regularly and remove any that are damaged.",
    materials: "Wood with non-toxic, child-safe paint",
    faqs:
      "My child cannot count yet. Is it too early? | No. Start by naming numbers and counting the pictures together; the board does the teaching.\n" +
      "Does it go with the alphabet board? | Yes. Many parents buy both, and together they qualify for free shipping.\n" +
      "How do I clean it? | Wipe with a slightly damp cloth and let it dry.",
    imageAlt: "Wooden number board with lift-out pieces from 0 to 9",
    seoTitle: "Wooden Number Puzzle Board | Counting Toy for Kids 2+",
    seoDescription: "Wooden number and counting board for preschoolers. Numbers 0 to 9 with matching quantities to build early maths, focus and fine motor skills.",
  },
  {
    slug: "wooden-alphabet-puzzle-board", sku: "LL-004", name: "Wooden Alphabet Puzzle Board (A–Z)", cat: "puzzles",
    price: 54900, mrp: 74900,
    ageMinMonths: 24, ageMaxMonths: 72, skills: ["language-literacy", "fine-motor", "memory-focus"],
    shortDescription: "A–Z lift-out letters with a picture under each one. Children learn letter shapes, sounds and new words as they play.",
    description:
      "Every letter lifts out to reveal a picture underneath, so 'A' becomes 'A for apple' in a child's hands. Fitting each letter back in teaches its exact shape, which helps later when they start writing.\n\n" +
      "Use it as a puzzle, a sound game or a word game. It grows from first letters to early reading.",
    specs: "Letters: A to Z (capital letters)\nAge: 2 years and up\nPlay type: Puzzle, letters and sounds",
    benefits:
      "Language & early literacy: Matching letters, sounds and pictures builds the base for reading.\n" +
      "Fine motor & hand-eye coordination: Fitting each letter into its exact space trains precise movements.\n" +
      "Memory & concentration: Remembering where all 26 letters go is a satisfying focus challenge.",
    howToPlay:
      "Start with just a few letters out, not all 26.\n" +
      "Say each letter's name and sound, and name the picture under it.\n" +
      "Let your child fit the letter back into its place.\n" +
      "Add more letters as they get confident.",
    playIdeas:
      "Beginner: Work with the letters in your child's name first.\n" +
      "Advanced: Complete the whole board from A to Z.\n" +
      "With a parent: Say a sound; your child finds the letter that makes it.\n" +
      "Challenge: Pull out three letters and think of a word starting with each.",
    inTheBox: "Wooden alphabet board\n26 lift-out letter pieces",
    safetyInfo:
      "For children 2 years and up. Contains small parts that may be a choking hazard for children under 3; supervise play. Check pieces regularly and remove any that are damaged.",
    materials: "Wood with non-toxic, child-safe paint",
    faqs:
      "Should my child learn all 26 letters at once? | No. Start with 3 to 5 letters, such as the ones in their name, and add more over time.\n" +
      "Does it teach phonics? | It helps with letter shapes and sounds when you say the sound as you play.\n" +
      "How do I clean it? | Wipe with a slightly damp cloth and let it dry.",
    imageAlt: "Wooden A to Z alphabet puzzle board with lift-out letters",
    seoTitle: "Wooden Alphabet Puzzle Board A–Z | Learning Toy for Kids",
    seoDescription: "Wooden A–Z alphabet puzzle with pictures under each letter. Builds early reading, letter recognition and fine motor skills for kids 2 and up.",
  },
  {
    slug: "magnetic-building-tiles-60", sku: "LL-005", name: "Magnetic Building Tiles (60 pieces)", cat: "building-blocks",
    price: 199900, mrp: 299900, featured: true,
    ageMinMonths: 36, ageMaxMonths: null, skills: ["stem", "creativity", "problem-solving"],
    shortDescription: "60 colourful tiles that click together with magnets to build houses, rockets and 3D shapes. Hours of screen-free building.",
    description:
      "Tiles snap together on any edge, so even young builders get a result quickly: flat pictures first, then walls, cubes, towers and whole cities. When a tower falls, they learn why and build it better.\n\n" +
      "Older children use the same tiles to explore 3D shapes, symmetry and balance. It is the kind of toy brothers, sisters and parents end up playing with together.",
    specs: "Pieces: 60 magnetic tiles in mixed shapes\nAge: 3 years and up\nPlay type: Open-ended construction, STEM",
    benefits:
      "STEM & science: Building cubes, pyramids and towers teaches 3D shapes, balance and how magnets work.\n" +
      "Creativity & imagination: Open-ended pieces mean every build is a child's own idea.\n" +
      "Problem solving: Making a tall tower stand up means planning, testing and fixing what does not work.",
    howToPlay:
      "Start flat: lay tiles on the floor to make a picture or pattern.\n" +
      "Show how two tiles click together on their edges.\n" +
      "Lift four squares into a box, then add a roof of triangles.\n" +
      "Let your child take over and build their own ideas.",
    playIdeas:
      "Beginner: Make flat shapes and patterns on the floor.\n" +
      "Advanced: Build a cube, a pyramid and a house with a door.\n" +
      "With a parent: Each person builds half of a castle; join them in the middle.\n" +
      "Challenge: Build the tallest tower you can that stands on its own.",
    inTheBox: "60 magnetic tiles in assorted shapes and colours",
    safetyInfo:
      "For children 3 years and up. Not suitable for children under 3. WARNING: this toy contains magnets. Swallowed magnets can stick together inside the body and cause serious injury; seek medical help immediately if a magnet is swallowed. Check tiles regularly and stop using any tile that is cracked or has a loose or exposed magnet. Adult supervision recommended.",
    materials: "Non-toxic plastic tiles with fully enclosed magnets",
    faqs:
      "Is it safe for a 3-year-old? | Yes, it is made for ages 3 and up, with magnets sealed inside each tile. Check tiles regularly and stop using any that crack.\n" +
      "Is 60 pieces enough? | Yes, 60 tiles is enough for houses, towers and 3D shapes. Many families add a second set later for bigger builds.\n" +
      "Can older children use it? | Yes. Children up to 10 and beyond use it for complex 3D builds and geometry.",
    imageAlt: "Colourful magnetic building tiles built into a house and tower",
    seoTitle: "Magnetic Building Tiles 60 Pcs | STEM Toy for Kids 3+",
    seoDescription: "60-piece magnetic building tiles for kids 3 and up. Screen-free STEM play that builds creativity, problem solving and understanding of 3D shapes.",
  },
  {
    slug: "wooden-tangram-puzzle", sku: "LL-006", name: "Wooden Tangram Puzzle with Challenge Cards", cat: "puzzles",
    price: 44900, mrp: 59900,
    ageMinMonths: 48, ageMaxMonths: null, skills: ["logical-thinking", "problem-solving", "memory-focus"],
    shortDescription: "The classic 7-piece shape puzzle with picture cards to copy, from easy animals to brain-bending challenges.",
    description:
      "Seven simple shapes can make a cat, a boat, a running man and hundreds of other pictures. Children look at a card, work out which pieces go where, and turn and flip them until the outline fits.\n\n" +
      "It is quiet, travels well and gets harder as they get better, which makes it a great add-on for older siblings or for a calm evening without screens.",
    specs: "Pieces: 7 wooden tangram shapes\nAge: 4 years and up\nPlay type: Logic puzzle, single player or family",
    benefits:
      "Logical thinking: Working out which shape fills which gap is pure spatial reasoning.\n" +
      "Problem solving: When a piece does not fit, children learn to rotate, flip and rethink.\n" +
      "Memory & concentration: Holding a target shape in mind while placing pieces builds focus.",
    howToPlay:
      "Lay out all seven pieces.\n" +
      "Pick an easy picture card and place it in front of your child.\n" +
      "Use all seven pieces to copy the picture; pieces may be turned or flipped.\n" +
      "When it is done, choose a harder card next time.",
    playIdeas:
      "Beginner: Copy easy cards that show where each piece goes.\n" +
      "Advanced: Solve cards that show only the outline.\n" +
      "With a parent: Race each other to finish the same card.\n" +
      "Challenge: Invent a new picture and challenge someone else to copy it.",
    inTheBox: "7 wooden tangram pieces\nTray or box\nPicture challenge cards (count as per your supplier)",
    safetyInfo:
      "For children 4 years and up. Contains small parts; not suitable for children under 3. Keep pieces away from younger siblings.",
    materials: "Wood with non-toxic, child-safe paint",
    faqs:
      "Is it too hard for a 4-year-old? | Start with the easiest cards, which show where each piece goes. Most children get hooked quickly.\n" +
      "Can adults play too? | Yes. The outline-only cards are a real challenge for grown-ups.\n" +
      "Is it good for travel? | Yes. It is small, quiet and needs no batteries or screens.",
    imageAlt: "Wooden tangram puzzle pieces arranged into a picture next to challenge cards",
    seoTitle: "Wooden Tangram Puzzle with Cards | Logic Game for Kids 4+",
    seoDescription: "Classic 7-piece wooden tangram puzzle with challenge cards. Builds logical thinking, spatial reasoning and focus. Great screen-free gift for kids 4+.",
  },
];
