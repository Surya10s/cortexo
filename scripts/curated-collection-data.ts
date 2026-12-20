/**
 * The curated 20: educational toys chosen from the Sri NeeVee Enterprises catalogue (09 Dec 2026).
 * Loaded by scripts/curated-collection.ts. Prices in paise (219900 = ₹2,199), GST-inclusive.
 *
 * What is verified and what is not:
 *  - Product names, supplier codes and wholesale prices come from the supplier catalogue.
 *  - "In the box" lists only what is visible in the supplier's photo. Piece counts are given only where the
 *    supplier's name or box states them (e.g. "8 in 1", "39 PCS").
 *  - Ages follow the age mark printed on the box where one is visible in the photo; otherwise they are our
 *    recommendation (see `ageSource`). Check every box before switching a product on.
 *  - No dimensions, weights, paint/finish or certification claims are made: the catalogue gives none.
 *  - mrp is left empty on purpose. Only set it to the MRP printed on the pack (Legal Metrology rules).
 *
 * `supplierCode`, `wholesale`, `ageSource` and `checkBeforeLive` are internal: they are never shown to customers.
 */
export type Curated = {
  supplierCode: string; wholesale: number; imageFile: string; ageSource: "box" | "ours"; checkBeforeLive: string[];
  slug: string; sku: string; name: string; cat: string; price: number; featured?: boolean;
  ageMinMonths: number; ageMaxMonths: number | null; skills: string[];
  shortDescription: string; description: string; specs: string; benefits: string; howToPlay: string; playIdeas: string;
  inTheBox: string; safetyInfo: string; materials: string | null; faqs: string; imageAlt: string; seoTitle: string; seoDescription: string;
};

const SMALL_PARTS = "Contains small parts that could be a choking hazard. Not suitable for children under 3 years.";
const CHECK = "Check the toy regularly and stop using any piece that is cracked, splintered or loose.";
const CLEAN = "How do I clean it? | Wipe with a slightly damp cloth and let it air-dry. Do not soak wooden pieces in water.";

export const CURATED: Curated[] = [
  // ------------------------------------------------------------------ 0–2 years and toddlers
  {
    supplierCode: "SNV01038", wholesale: 98000, imageFile: "ll-8-in-1-activity-cube.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 18 months+)", "Count every accessory against the photo", "Size of the smallest pieces (worms, fruit slices, balls) for under-3 safety"],
    slug: "wooden-8-in-1-montessori-activity-cube", sku: "LL-101", name: "8-in-1 Wooden Montessori Activity Cube", cat: "montessori", featured: true,
    price: 219900, ageMinMonths: 18, ageMaxMonths: 48, skills: ["fine-motor", "problem-solving", "memory-focus"],
    shortDescription: "Eight hands-on activities in one wooden set: pull the carrots, pound the balls, sort the shapes and more. A toddler gift that keeps giving.",
    description:
      "Toddlers learn by doing the same small action again and again: pulling, pushing, posting and fitting. This set gives them eight different ways to do exactly that, so there is always something new to try when one activity gets easy.\n\n" +
      "The wooden cube is the base, and the loose activity pieces around it (carrot pulling, ball pounding, shape fitting, fruit slices, wiggly worms and animal shapes) can be brought out a few at a time. Rotating them keeps play fresh for months and makes it a lovely first or second birthday gift.",
    specs: "Activities: 8 (as named by the maker)\nPlay type: Montessori-inspired, independent play\nBatteries: Not needed",
    benefits:
      "Fine motor & hand-eye coordination: Pulling carrots, hammering balls and fitting shapes all train small hands to grip, aim and let go.\n" +
      "Problem solving: Each activity asks a simple question (which hole? which way round?) that a toddler can answer by trying.\n" +
      "Memory & concentration: Repeating one activity until it is mastered is how young children build focus.",
    howToPlay:
      "Start with just one or two activities and keep the rest out of sight.\n" +
      "Show the action once, slowly, then hand it over without correcting every move.\n" +
      "Name what your child is doing: \"You pulled the orange carrot!\"\n" +
      "When an activity looks easy, swap it for a new one.",
    playIdeas:
      "Beginner: Pull the carrots out and push them back in.\n" +
      "Advanced: Match each shape piece to its space on the first try.\n" +
      "With a parent: Take turns hammering the balls and count each one out loud.\n" +
      "Challenge: Sort the fruit slices or worms by colour.",
    inTheBox: "Wooden activity cube\nCarrot-pulling pieces\nHammer and ball-pounding board with balls\nShape-fitting board\nFruit-slice, worm and animal pieces (as shown in the main photo)",
    safetyInfo: `For children 18 months and up, with adult supervision at all times. Some pieces are small; keep loose parts away from children who still put toys in their mouths. ${CHECK}`,
    materials: "Wood, painted",
    faqs:
      "What age is it best for? | Most children enjoy it from around 18 months to 4 years. Introduce a few activities at a time.\n" +
      "Is it too much for one child at once? | Bring out two or three activities at a time and rotate them. It keeps the toy interesting for much longer.\n" +
      CLEAN,
    imageAlt: "Wooden 8-in-1 activity cube with carrot pulling, ball pounding, shape boards and colourful pieces",
    seoTitle: "8-in-1 Montessori Activity Cube for Toddlers",
    seoDescription: "Wooden 8-in-1 Montessori activity cube for toddlers 18 months+. Carrot pulling, ball pounding and shape sorting to build fine motor and problem-solving skills.",
  },
  {
    supplierCode: "SNV01218", wholesale: 34000, imageFile: "ll-bead-maze-stacking-tower.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 12 months+)", "That the beads are fixed on the wires and cannot come off", "Stacking rings count"],
    slug: "wooden-bead-maze-stacking-tower", sku: "LL-102", name: "Wooden Bead Maze & Rainbow Stacking Tower", cat: "montessori",
    price: 84900, ageMinMonths: 12, ageMaxMonths: 36, skills: ["fine-motor", "problem-solving", "logical-thinking"],
    shortDescription: "A looping bead maze and a rainbow ring stacker on one sturdy base. Two classic first-year activities that build grip, focus and size sense.",
    description:
      "Sliding a bead along a twisting wire looks simple, but it asks a baby to grip, push and follow the path with their eyes all at once. The rainbow rings in the middle add a second puzzle: which ring goes next?\n\n" +
      "Because both activities sit on one stable base, little ones can play on their own on the floor or a low table. It is a calm, screen-free toy that grows from first wobbly pushes to confident stacking in order.",
    specs: "Activities: Bead maze and ring stacker\nPlay type: Cause and effect, stacking\nBatteries: Not needed",
    benefits:
      "Fine motor & hand-eye coordination: Pushing beads around the loops trains the hand to follow where the eyes are looking.\n" +
      "Problem solving: Getting a bead over a bend or a ring onto the pole means adjusting and trying again.\n" +
      "Logical thinking: Stacking rings from biggest to smallest is an early lesson in order and size.",
    howToPlay:
      "Sit with your child and slide one bead slowly along a wire.\n" +
      "Let them try, even if the bead only moves a little at first.\n" +
      "Take the rings off and hand them over one at a time to stack.\n" +
      "Name the colours as each ring goes on.",
    playIdeas:
      "Beginner: Push any bead from one end of a wire to the other.\n" +
      "Advanced: Stack the rings from biggest to smallest.\n" +
      "With a parent: Race beads along two different wires.\n" +
      "Challenge: Ask for a colour by name and see if your child can find the ring.",
    inTheBox: "Bead maze with sliding beads on a round base\nRainbow stacking rings",
    safetyInfo: `For children 12 months and up, with adult supervision. Remove the stacking rings from play if any piece is small enough to fit in your child's mouth. ${CHECK}`,
    materials: null,
    faqs:
      "Can a one-year-old use it? | Yes, it is meant for babies from around 12 months. Supervise play.\n" +
      "Do the beads come off? | The beads slide along the wire loops and are meant to stay on them. Check them regularly.\n" +
      CLEAN,
    imageAlt: "Wooden bead maze with colourful wire loops and a rainbow ring stacking tower",
    seoTitle: "Wooden Bead Maze & Stacking Tower | 12M+",
    seoDescription: "Wooden bead maze with a rainbow ring stacker for babies 12 months+. Builds grip, hand-eye coordination and size sense. A classic first birthday gift.",
  },
  {
    supplierCode: "SNV01236", wholesale: 29500, imageFile: "ll-guitar-xylophone-8-note.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 12 months+)", "Number of notes: the supplier name says 8", "Mallets included (2 in photo)"],
    slug: "wooden-8-note-guitar-xylophone", sku: "LL-103", name: "8-Note Wooden Guitar Xylophone with Mallets", cat: "pretend-play",
    price: 74900, ageMinMonths: 12, ageMaxMonths: 60, skills: ["creativity", "fine-motor", "memory-focus"],
    shortDescription: "A guitar-shaped xylophone with 8 rainbow notes and two mallets. A happy first instrument for music, rhythm and colour play.",
    description:
      "Babies and toddlers love making a sound happen. Tapping a bar and hearing a note is instant cause-and-effect, and the rainbow keys turn every tap into a colour game too.\n\n" +
      "As children grow, the same xylophone becomes a real little instrument: playing high and low, loud and soft, copying a short tune, or keeping time to a favourite song. It is a simple way to bring music into everyday play.",
    specs: "Notes: 8 (as named by the maker)\nPlay type: Music and rhythm\nBatteries: Not needed",
    benefits:
      "Creativity & imagination: Making up tunes and songs lets children express themselves without words.\n" +
      "Fine motor & hand-eye coordination: Aiming a mallet at one bar takes control and a steady hand.\n" +
      "Memory & concentration: Copying a short pattern of notes builds listening and recall.",
    howToPlay:
      "Show how to hold the mallet near the end and tap gently.\n" +
      "Play two notes, one high and one low, and talk about the difference.\n" +
      "Let your child explore freely; there is no wrong note.\n" +
      "Later, play a three-note pattern and invite them to copy it.",
    playIdeas:
      "Beginner: Tap any bar and name its colour.\n" +
      "Advanced: Play the notes in order, from longest bar to shortest.\n" +
      "With a parent: Sing a nursery rhyme while your child keeps the beat.\n" +
      "Challenge: Copy a four-note pattern with eyes on the colours.",
    inTheBox: "Guitar-shaped wooden xylophone\n2 mallets",
    safetyInfo: `For children 12 months and up, with adult supervision. Do not let children walk or run with the mallets. ${CHECK}`,
    materials: null,
    faqs:
      "Is it in tune? | It is a toy instrument made for exploring sound and rhythm, not a tuned musical instrument.\n" +
      "Is it loud? | It makes a bright chime when tapped. Gentle taps are quieter than hard hits.\n" +
      CLEAN,
    imageAlt: "Yellow guitar-shaped wooden xylophone with rainbow note bars and two mallets",
    seoTitle: "8-Note Wooden Xylophone | First Music Toy",
    seoDescription: "Wooden guitar xylophone with 8 rainbow notes and 2 mallets. A first musical instrument that builds rhythm, listening and fine motor skills.",
  },
  {
    supplierCode: "SNV01110", wholesale: 32000, imageFile: "ll-montessori-busy-cube.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 18 months+)", "Key size: keys are small, consider a 3+ age if the box says so", "Each latch, lock and switch works smoothly with no sharp metal edges"],
    slug: "montessori-busy-cube-locks-latches", sku: "LL-104", name: "Montessori Busy Cube with Locks & Latches", cat: "montessori",
    price: 79900, ageMinMonths: 18, ageMaxMonths: 48, skills: ["fine-motor", "problem-solving", "memory-focus"],
    shortDescription: "A wooden cube full of real-life fiddles: turn the tap, open the lock, flick the latch. Satisfies a toddler's urge to open everything.",
    description:
      "Toddlers are fascinated by the doors, taps and locks that grown-ups use every day. A busy cube gives them safe, real hardware to twist, slide, turn and open, so they can practise the hand movements behind everyday independence.\n\n" +
      "It is compact enough for travel and long car rides, and each side is a little puzzle to solve: how does this one open?",
    specs: "Play type: Busy cube, practical life skills\nBatteries: Not needed",
    benefits:
      "Fine motor & hand-eye coordination: Turning keys and knobs builds wrist rotation and finger strength.\n" +
      "Problem solving: Every latch works differently, so children learn to test and work out how things open.\n" +
      "Memory & concentration: Repeating a tricky movement until it works builds patience and focus.",
    howToPlay:
      "Let your child explore one side of the cube at a time.\n" +
      "Show one movement slowly, such as turning the key, then step back.\n" +
      "Describe what they do: \"You turned it all the way round!\"\n" +
      "Keep the keys with you when play is over.",
    playIdeas:
      "Beginner: Open and close one latch.\n" +
      "Advanced: Open the lock with the key without help.\n" +
      "With a parent: Give simple instructions: \"Turn the tap, then open the door.\"\n" +
      "Challenge: Open every side of the cube in a row.",
    inTheBox: "Wooden busy cube with metal hardware on each side\nKeys (as shown in the photo)",
    safetyInfo: `For children 18 months and up, with adult supervision at all times. The keys are small: store them out of reach after play. ${CHECK}`,
    materials: "Wood with metal hardware",
    faqs:
      "What age is it for? | It suits toddlers from around 18 months to 4 years. Always supervise, especially with the keys.\n" +
      "Is it good for travel? | Yes. It is compact and needs no batteries, so it works well on trips.\n" +
      CLEAN,
    imageAlt: "Wooden Montessori busy cube with a metal tap, lock, keys and latches",
    seoTitle: "Montessori Busy Cube with Locks & Latches",
    seoDescription: "Wooden Montessori busy cube with real locks, latches and a tap for toddlers. Builds fine motor skills, problem solving and focus. Great for travel.",
  },
  // ------------------------------------------------------------------ 3–6 years: Montessori and fine motor
  {
    supplierCode: "SNV01093", wholesale: 55000, imageFile: "ll-knobbed-cylinders.jpg", ageSource: "box",
    checkBeforeLive: ["Number of blocks and cylinders (photo shows 4 blocks)", "Box age mark reads 36+ months"],
    slug: "montessori-knobbed-cylinders-blocks", sku: "LL-105", name: "Montessori Knobbed Cylinder Blocks", cat: "montessori",
    price: 139900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["logical-thinking", "fine-motor", "memory-focus"],
    shortDescription: "The classic Montessori cylinder blocks. Children compare height and width and fit each cylinder in its exact place, while the three-finger grip prepares for writing.",
    description:
      "Knobbed cylinders are one of the best-known Montessori materials, and for good reason. Each cylinder fits only one hole, so the toy quietly tells a child when something is not quite right and lets them fix it on their own.\n\n" +
      "Picking up each cylinder by its small knob uses the same three-finger pinch as holding a pencil. Comparing them builds the words and ideas of bigger, smaller, taller, shorter, thicker and thinner.",
    specs: "Play type: Montessori sensorial material\nBatteries: Not needed",
    benefits:
      "Logical thinking: Ordering cylinders by size, height or width is early comparison and sequencing.\n" +
      "Fine motor & hand-eye coordination: The pencil-style knob strengthens the pinch grip used for writing.\n" +
      "Memory & concentration: Each block is self-correcting, so children stay with the task until every piece fits.",
    howToPlay:
      "Start with one block on a table or mat.\n" +
      "Take the cylinders out one by one, holding each by its knob.\n" +
      "Mix them up and let your child find each one's home.\n" +
      "When a cylinder does not fit, wait and let them find the right hole themselves.",
    playIdeas:
      "Beginner: Work with a single block and its cylinders.\n" +
      "Advanced: Mix the cylinders from two blocks and sort them back.\n" +
      "With a parent: Name the sizes together: \"This one is taller.\"\n" +
      "Challenge: Fill a block with eyes closed, using touch alone.",
    inTheBox: "Wooden cylinder blocks with knobbed cylinders (4 blocks shown in the photo)",
    safetyInfo: `For children 3 years and up. ${SMALL_PARTS} ${CHECK}`,
    materials: "Wood",
    faqs:
      "Why is it called a sensorial material? | It helps children notice small differences in size by seeing and handling them, which Montessori called refining the senses.\n" +
      "Should I correct mistakes? | Try not to. The last cylinder will not fit if one is wrong, so children can find and fix the mistake themselves.\n" +
      CLEAN,
    imageAlt: "Montessori wooden knobbed cylinder blocks with colourful knobbed cylinders",
    seoTitle: "Montessori Knobbed Cylinder Blocks | Wooden Toy 3+",
    seoDescription: "Classic Montessori knobbed cylinder blocks for kids 3+. Compare sizes, build the pencil grip and practise focus with a self-correcting wooden material.",
  },
  {
    supplierCode: "SNV01062", wholesale: 50000, imageFile: "ll-colour-sorting-cups-peg-dolls.jpg", ageSource: "box",
    checkBeforeLive: ["Number of cups and peg dolls", "Box age mark reads 3+"],
    slug: "wooden-colour-sorting-cups-peg-dolls", sku: "LL-106", name: "Wooden Colour Sorting Cups & Peg Dolls", cat: "montessori",
    price: 119900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["logical-thinking", "fine-motor", "creativity"],
    shortDescription: "Rainbow cups and matching peg dolls to sort, count, stack and turn into characters. A simple Montessori set with endless ways to play.",
    description:
      "Sorting by colour is one of the first ways children learn to group things, and it is the root of later maths and science thinking. Here every peg doll has a matching cup, so the goal is clear and the result is satisfying.\n\n" +
      "Once sorting is easy, the same set becomes counting practice, a stacking challenge, or a little family of characters for pretend play. Open-ended pieces like these stay in the toy basket for years.",
    specs: "Play type: Sorting, counting and pretend play\nBatteries: Not needed",
    benefits:
      "Logical thinking: Grouping dolls by colour is early classification, the start of maths and science thinking.\n" +
      "Fine motor & hand-eye coordination: Picking up and placing small dolls builds a precise grip.\n" +
      "Creativity & imagination: Peg dolls quickly become families, friends and story characters.",
    howToPlay:
      "Line up the cups and name each colour.\n" +
      "Hand over one peg doll at a time and ask, \"Which cup is its home?\"\n" +
      "When the dolls are sorted, count the dolls in each cup together.\n" +
      "Turn the cups upside down and stack them into a tower.",
    playIdeas:
      "Beginner: Sort two or three colours only.\n" +
      "Advanced: Sort every colour, then count the dolls in each cup.\n" +
      "With a parent: Hide a doll under a cup and ask your child to guess which colour is missing.\n" +
      "Challenge: Build the tallest cup tower you can and balance a doll on top.",
    inTheBox: "Coloured wooden cups\nMatching coloured peg dolls",
    safetyInfo: `For children 3 years and up. ${SMALL_PARTS} ${CHECK}`,
    materials: "Wood, painted",
    faqs:
      "My child already knows colours. Is it still useful? | Yes. Use it for counting, patterns, stacking and pretend play once sorting is easy.\n" +
      "Are the peg dolls small? | They are sized for children 3 years and up. Keep them away from younger siblings.\n" +
      CLEAN,
    imageAlt: "Rainbow wooden sorting cups with matching coloured peg dolls",
    seoTitle: "Colour Sorting Cups & Peg Dolls | Montessori",
    seoDescription: "Montessori colour sorting cups with matching wooden peg dolls for kids 3+. Sort, count, stack and pretend while building early maths and fine motor skills.",
  },
  {
    supplierCode: "SNV01183", wholesale: 22000, imageFile: "ll-lacing-threading-animals.jpg", ageSource: "box",
    checkBeforeLive: ["Box age mark reads 36+ months", "Number of animal boards (4 in photo) and laces (2 + 2 in photo)"],
    slug: "wooden-lacing-threading-animals", sku: "LL-107", name: "Wooden Lacing & Threading Animal Boards", cat: "montessori",
    price: 54900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["fine-motor", "memory-focus", "creativity"],
    shortDescription: "Dress the animals by threading laces through the holes. A calm, quiet activity that strengthens little fingers for writing.",
    description:
      "Threading a lace in and out of a hole takes two hands working together, a careful eye and a bit of patience. That is exactly the coordination children need later for writing, buttoning and tying shoes.\n\n" +
      "The friendly animal characters give every lacing session a purpose: finish the elephant's jacket, then the bear's. It is a lovely quiet-time or travel activity.",
    specs: "Play type: Lacing and threading\nBatteries: Not needed",
    benefits:
      "Fine motor & hand-eye coordination: Pushing a lace through small holes builds finger strength and two-handed control.\n" +
      "Memory & concentration: Following a lacing pattern from start to finish asks children to stay focused.\n" +
      "Creativity & imagination: Children can invent their own patterns and stories for each animal.",
    howToPlay:
      "Tie a knot at one end of the lace.\n" +
      "Show how to push the lace up through one hole and down through the next.\n" +
      "Let your child carry on, even if the pattern is their own.\n" +
      "Unlace and start again with a different animal.",
    playIdeas:
      "Beginner: Thread in and out along one edge.\n" +
      "Advanced: Lace the whole outline of an animal.\n" +
      "With a parent: Take turns adding one stitch each.\n" +
      "Challenge: Copy a zig-zag or cross pattern.",
    inTheBox: "Wooden animal lacing boards (4 shown in the photo)\nLaces",
    safetyInfo: `For children 3 years and up, with adult supervision. Laces are a strangulation risk: never leave a child alone with them and do not tie them around the neck. ${CHECK}`,
    materials: "Wood, printed",
    faqs:
      "Is it good for pre-writing? | Yes. Lacing builds the finger strength and hand control children use when they start to write.\n" +
      "My child gets frustrated. Any tips? | Start with fewer holes and praise the effort. Short sessions work best.\n" +
      CLEAN,
    imageAlt: "Wooden animal lacing boards with colourful laces threaded through holes",
    seoTitle: "Wooden Lacing & Threading Animals | 3+",
    seoDescription: "Wooden lacing boards with friendly animals and laces for kids 3+. Builds finger strength, hand control and focus for pre-writing. Quiet, screen-free play.",
  },
  {
    supplierCode: "SNV01290", wholesale: 14000, imageFile: "ll-pen-control-busy-book-dinosaur.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the cover (other books in this range show 3+)", "Pages are wipe-clean with the included markers", "What the book is made of (paper/board) for the specs"],
    slug: "pen-control-busy-book-dinosaur", sku: "LL-108", name: "Wipe-Clean Pen Control Busy Book: Dinosaur", cat: "learning-games",
    price: 39900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["fine-motor", "memory-focus", "language-literacy"],
    shortDescription: "A reusable dinosaur-themed tracing book with wipe-clean markers and an eraser. Pre-writing practice that can be done again and again.",
    description:
      "Before children write letters, they need to control a pen: straight lines, curves, zig-zags and loops. This dinosaur busy book turns those strokes into paths to follow, so practice feels like play.\n\n" +
      "The markers wipe off with the included eraser, so a page can be traced as many times as your child likes. It is a handy, mess-free activity for travel, waiting rooms and quiet afternoons.",
    specs: "Theme: Dinosaur\nPlay type: Wipe-clean tracing\nBatteries: Not needed",
    benefits:
      "Fine motor & hand-eye coordination: Tracing lines and curves trains the small, controlled movements used in handwriting.\n" +
      "Memory & concentration: Staying on a path from start to finish builds focus.\n" +
      "Language & early literacy: Pen control is the first step towards forming letters.",
    howToPlay:
      "Open to an easy page with straight lines.\n" +
      "Show your child how to hold the marker comfortably.\n" +
      "Trace slowly together, then let them try alone.\n" +
      "Wipe clean and try the same page again, or move to a harder one.",
    playIdeas:
      "Beginner: Trace straight lines with a finger first, then with the marker.\n" +
      "Advanced: Follow curves and loops without leaving the path.\n" +
      "With a parent: Talk about the dinosaurs on each page as you trace.\n" +
      "Challenge: Trace a page using the hand that is not usually used.",
    inTheBox: "Dinosaur pen control busy book\n2 wipe-clean markers\nEraser\n2 binder rings (as shown in the photo)",
    safetyInfo: "For children 3 years and up. Contains small parts (marker caps); not suitable for children under 3. Replace marker caps after use. Not for drawing on skin.",
    materials: null,
    faqs:
      "Is it reusable? | Yes. The markers wipe off with the eraser so pages can be traced again and again.\n" +
      "When should my child start? | Most children are ready for tracing paths between 3 and 4 years.\n" +
      "Are there other themes? | We chose the dinosaur edition for this collection.",
    imageAlt: "Dinosaur themed pen control busy book with wipe-clean markers and eraser",
    seoTitle: "Pen Control Busy Book: Dinosaur | Kids 3+",
    seoDescription: "Reusable dinosaur pen control busy book with wipe-clean markers and eraser. Builds pre-writing skills and focus for kids 3+. Mess-free travel activity.",
  },
  // ------------------------------------------------------------------ 3–6 years: numbers and puzzles
  {
    supplierCode: "SNV01040", wholesale: 42500, imageFile: "ll-counting-beads-number-cards.jpg", ageSource: "box",
    checkBeforeLive: ["Box age mark reads 36 months+", "Number of cups, beads and cards; tweezers/spoon included", "Bead size (beads are small)"],
    slug: "wooden-counting-beads-number-cards-set", sku: "LL-109", name: "Counting Beads & Number Cards Maths Set", cat: "learning-games",
    price: 94900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["numeracy", "fine-motor", "logical-thinking"],
    shortDescription: "Pick up coloured beads with tweezers and a spoon to match the number cards. Hands-on counting, matching and first sums.",
    description:
      "A number like '7' starts to mean something once a child has counted seven real things. In this set they place beads on number cards, sort them into coloured cups and build simple sums, so numbers become something they can hold.\n\n" +
      "Using tweezers and a spoon to move the beads is a fine motor workout too, which makes this a two-in-one activity for preschoolers getting ready for school.",
    specs: "Play type: Counting, sorting and early sums\nBatteries: Not needed",
    benefits:
      "Numbers & early maths: Matching beads to number cards links the symbol to a real quantity.\n" +
      "Fine motor & hand-eye coordination: Using tweezers strengthens the pinch grip used for writing.\n" +
      "Logical thinking: Sorting by colour and building simple sums is early reasoning.",
    howToPlay:
      "Pick one number card and say the number together.\n" +
      "Count out that many beads, one by one, onto the card.\n" +
      "Use the tweezers or spoon to move beads back into their colour cups.\n" +
      "When counting is easy, try a simple sum card.",
    playIdeas:
      "Beginner: Count beads from 1 to 5 with fingers first.\n" +
      "Advanced: Fill every card from 1 to 10 using only the tweezers.\n" +
      "With a parent: Make a sum with beads and ask, \"How many altogether?\"\n" +
      "Challenge: Sort all the beads by colour as fast as you can.",
    inTheBox: "Coloured sorting cups\nColoured beads\nNumber and sum cards\nTweezers and spoon (as shown in the photo)",
    safetyInfo: `For children 3 years and up, with adult supervision. ${SMALL_PARTS} Store the beads out of reach of younger children. ${CHECK}`,
    materials: null,
    faqs:
      "My child cannot count yet. Is it too early? | Start with numbers 1 to 3 and count together. The beads make it easy to see.\n" +
      "Are the beads small? | Yes, they are made for children 3 years and up. Keep them away from babies and toddlers.\n" +
      "Can it teach addition? | Yes. Put two groups of beads together and count the total.",
    imageAlt: "Counting beads with coloured cups, number cards, tweezers and spoon",
    seoTitle: "Counting Beads & Number Cards Maths Set | Kids 3+",
    seoDescription: "Montessori counting beads with number cards, cups and tweezers for kids 3+. Builds number sense, early sums and the pinch grip used for writing.",
  },
  {
    supplierCode: "SNV01221", wholesale: 39000, imageFile: "ll-magnetic-colour-counting-maze.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 3+)", "Magnetic pen is attached by a cord and beads are sealed under the board", "Numbers covered (photo shows 1 to 10)"],
    slug: "magnetic-colour-counting-maze-board", sku: "LL-110", name: "Magnetic Colour & Counting Maze Board", cat: "puzzles",
    price: 94900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["numeracy", "fine-motor", "problem-solving"],
    shortDescription: "Guide beads through the maze with a magnetic pen and drop the right number into each colour pocket. Counting, colours and control in one board.",
    description:
      "Children move the beads by steering a magnetic pen across the board, which feels a little like magic. To finish, they have to count the right number of beads into each numbered, coloured pocket.\n\n" +
      "It combines three skills at once: colour matching, counting from 1 to 10 and steady hand control. Because nothing comes loose, it is easy to take along on trips.",
    specs: "Play type: Magnetic maze, counting and colour sorting\nBatteries: Not needed",
    benefits:
      "Numbers & early maths: Each pocket asks for a set number of beads, linking counting to quantity.\n" +
      "Fine motor & hand-eye coordination: Steering beads with the pen takes slow, steady control.\n" +
      "Problem solving: Children plan a route through the maze and work around dead ends.",
    howToPlay:
      "Show how the pen pulls a bead along under the surface.\n" +
      "Choose one colour and find its numbered pocket.\n" +
      "Move the right number of beads into that pocket, counting out loud.\n" +
      "Slide them all back to the start to play again.",
    playIdeas:
      "Beginner: Move any bead into its matching colour pocket.\n" +
      "Advanced: Fill every pocket with the exact number shown.\n" +
      "With a parent: Call out a colour and a number for your child to find.\n" +
      "Challenge: Fill all the pockets against a timer.",
    inTheBox: "Wooden magnetic maze board with beads\nMagnetic pen on a cord",
    safetyInfo: "For children 3 years and up, with adult supervision. WARNING: this toy contains a magnet. Swallowed magnets can cause serious injury; seek medical help immediately if a magnet is swallowed. Do not let children wrap the cord around their neck. Check the board regularly and stop using it if beads or the magnet come loose.",
    materials: "Wood, printed",
    faqs:
      "Can the beads fall out? | The beads move under the board's surface and are meant to stay inside. Check the board regularly.\n" +
      "Is it good for travel? | Yes. There are no loose pieces apart from the pen, which is attached by a cord.\n" +
      "What does it teach? | Colour matching, counting from 1 to 10 and hand control.",
    imageAlt: "Wooden magnetic maze board with coloured beads, numbered pockets and a magnetic pen",
    seoTitle: "Magnetic Colour & Counting Maze | Montessori 3+",
    seoDescription: "Wooden magnetic colour and counting maze for kids 3+. Steer beads with a magnetic pen to count, match colours and build steady hand control.",
  },
  {
    supplierCode: "SNV01172", wholesale: 72500, imageFile: "ll-rainbow-circle-pattern-puzzle.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 3+)", "Number of pieces and pattern cards included"],
    slug: "wooden-rainbow-circle-pattern-puzzle", sku: "LL-111", name: "Wooden Rainbow Circle Pattern Puzzle with Cards", cat: "puzzles", featured: true,
    price: 154900, ageMinMonths: 36, ageMaxMonths: 96, skills: ["logical-thinking", "creativity", "problem-solving"],
    shortDescription: "Curved rainbow pieces that fit back into a perfect circle, or build into shapes from the pattern cards. A beautiful puzzle that grows with your child.",
    description:
      "At first, children simply fit the rainbow arcs back into the circle by size and colour. Later they use the pattern cards to build pictures, and soon they invent their own designs.\n\n" +
      "Working with curved pieces stretches spatial thinking in a way square puzzles do not. It looks lovely on a shelf, which makes it an easy pick for gifting.",
    specs: "Play type: Pattern puzzle with picture cards\nBatteries: Not needed",
    benefits:
      "Logical thinking: Fitting curved pieces by size and colour builds spatial reasoning.\n" +
      "Creativity & imagination: Free building lets children design their own rainbow pictures.\n" +
      "Problem solving: Copying a card means turning, swapping and testing pieces.",
    howToPlay:
      "Tip the pieces out and rebuild the circle together.\n" +
      "Talk about which pieces are long, short, thick or thin.\n" +
      "Pick a pattern card and build the picture on the table.\n" +
      "Put the circle back together to tidy up.",
    playIdeas:
      "Beginner: Rebuild just one colour ring at a time.\n" +
      "Advanced: Copy a pattern card without help.\n" +
      "With a parent: Build half a design each and join them.\n" +
      "Challenge: Invent a new picture and draw it as a card.",
    inTheBox: "Wooden rainbow circle puzzle board with curved pieces\nPattern cards (as shown in the photo)",
    safetyInfo: `For children 3 years and up. ${SMALL_PARTS} ${CHECK}`,
    materials: "Wood, painted",
    faqs:
      "Is it hard? | Rebuilding the circle is easy to start; the pattern cards get harder, so it grows with your child.\n" +
      "Can older children enjoy it? | Yes. Children up to 8 enjoy the pattern challenges and free design.\n" +
      CLEAN,
    imageAlt: "Wooden rainbow circle pattern puzzle with curved colourful pieces and a pattern card",
    seoTitle: "Wooden Rainbow Pattern Puzzle with Cards | 3+",
    seoDescription: "Wooden rainbow circle puzzle with pattern cards for kids 3 to 8. Builds spatial reasoning, problem solving and creativity. A beautiful screen-free gift.",
  },
  {
    supplierCode: "SNV01113", wholesale: 15000, imageFile: "ll-crazy-face-cube-puzzle.jpg", ageSource: "box",
    checkBeforeLive: ["Box age mark reads 3+; confirm the box is a tin as it appears", "Number of cubes and challenge cards"],
    slug: "crazy-face-cube-matching-puzzle", sku: "LL-112", name: "Crazy Face Cube Matching Puzzle with Storage Box", cat: "puzzles",
    price: 49900, ageMinMonths: 36, ageMaxMonths: 96, skills: ["logical-thinking", "social-emotional", "problem-solving"],
    shortDescription: "Turn the wooden cubes to build the funny faces on the cards. A quick, giggly puzzle that builds spatial thinking and talk about feelings.",
    description:
      "Each cube has a different bit of a face on every side. Children look at a card, then turn the cubes until the eyes, mouths and colours line up to match.\n\n" +
      "Along the way the faces spark easy conversations: is this one happy, cross or silly? The storage box keeps everything together, so it makes a great small gift or travel game.",
    specs: "Play type: Picture-matching cube puzzle\nBatteries: Not needed",
    benefits:
      "Logical thinking: Rotating cubes to match a picture builds spatial reasoning.\n" +
      "Social & emotional skills: Naming the expressions helps children talk about feelings.\n" +
      "Problem solving: Children learn to check each cube and fix what does not match.",
    howToPlay:
      "Pick a face card and look at it together.\n" +
      "Find the cube side that matches one part of the face.\n" +
      "Turn and place the cubes until the whole face matches.\n" +
      "Name the feeling on the face when it is done.",
    playIdeas:
      "Beginner: Match one face using the card as a guide.\n" +
      "Advanced: Build a face from memory after a quick look.\n" +
      "With a parent: Make a face and act out the feeling together.\n" +
      "Challenge: Race to build the same card.",
    inTheBox: "Wooden picture cubes\nFace challenge cards\nStorage box",
    safetyInfo: `For children 3 years and up. ${SMALL_PARTS}`,
    materials: "Wood, printed",
    faqs:
      "How long does a round take? | A few minutes, which makes it a good quick game before dinner or bedtime.\n" +
      "Can two children play? | Yes. Take turns, or race to build the same card.\n" +
      CLEAN,
    imageAlt: "Crazy face wooden cube puzzle with colourful expression cubes and storage box",
    seoTitle: "Crazy Face Cube Puzzle | Matching Game 3+",
    seoDescription: "Wooden crazy face cube puzzle with storage box for kids 3+. Turn the cubes to match the cards and build spatial thinking, focus and talk about feelings.",
  },
  // ------------------------------------------------------------------ pretend play and building
  {
    supplierCode: "SNV01188", wholesale: 130000, imageFile: "ll-fruit-vegetable-cutting-basket.jpg", ageSource: "ours",
    checkBeforeLive: ["What is included: the photo shows 3 baskets. Confirm basket count and piece count before going live", "Age mark on the box (we used 3+)", "Pieces join with velcro or magnets"],
    slug: "wooden-fruit-vegetable-cutting-basket-set", sku: "LL-113", name: "Wooden Fruit & Vegetable Cutting Set with Basket", cat: "pretend-play",
    price: 219900, ageMinMonths: 36, ageMaxMonths: 84, skills: ["creativity", "fine-motor", "language-literacy"],
    shortDescription: "Slice wooden fruit and vegetables with a toy knife, then pack them back in the basket. Pretend cooking that teaches food names and two-handed control.",
    description:
      "Children love to copy what happens in the kitchen. With this set they can shop, chop and serve, using a toy knife to 'slice' wooden fruit and vegetables that join back together.\n\n" +
      "Pretend play like this is rich with new words (names, colours, halves, whole) and with real hand skills: holding with one hand while cutting with the other. It also opens easy conversations about healthy food.",
    specs: "Play type: Pretend play, kitchen and market\nBatteries: Not needed",
    benefits:
      "Creativity & imagination: Running a shop, kitchen or picnic invents stories and roles.\n" +
      "Fine motor & hand-eye coordination: Holding a piece steady while cutting builds two-handed control.\n" +
      "Language & early literacy: Naming fruit, vegetables, colours and halves grows everyday vocabulary.",
    howToPlay:
      "Unpack the basket and name each fruit and vegetable together.\n" +
      "Show how to hold a piece and slide the knife across the join.\n" +
      "Set up a pretend shop, kitchen or picnic.\n" +
      "Put each piece back together and pack the basket to tidy up.",
    playIdeas:
      "Beginner: Name each piece and cut it in half.\n" +
      "Advanced: Make a 'salad' using only red and green pieces.\n" +
      "With a parent: Play shopkeeper and customer and count out each item.\n" +
      "Challenge: Sort the pieces into fruit and vegetables.",
    inTheBox: "Wooden fruit and vegetable pieces that join back together\nToy knife\nBasket (as shown in the photo)",
    safetyInfo: `For children 3 years and up. ${SMALL_PARTS} ${CHECK}`,
    materials: "Wood, painted",
    faqs:
      "Is the knife sharp? | No. It is a wooden toy knife made for separating the pieces, not for cutting.\n" +
      "Does it work with a play kitchen? | Yes. It adds realistic food to any play kitchen or shop.\n" +
      CLEAN,
    imageAlt: "Wooden fruit and vegetable cutting set with toy knife in a basket",
    seoTitle: "Wooden Fruit & Vegetable Cutting Set | Kids 3+",
    seoDescription: "Wooden fruit and vegetable cutting set with knife and basket for kids 3+. Pretend cooking that builds vocabulary, imagination and two-handed control.",
  },
  {
    supplierCode: "SNV01001", wholesale: 95000, imageFile: "ll-wooden-tool-kit-box.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 3+)", "Full list of tools and parts against the photo", "Whether a building-ideas sheet is included (one is visible in the photo)"],
    slug: "wooden-tool-kit-box-pretend-play", sku: "LL-114", name: "Wooden Tool Kit Box for Little Builders", cat: "pretend-play",
    price: 189900, ageMinMonths: 36, ageMaxMonths: 96, skills: ["fine-motor", "problem-solving", "creativity"],
    shortDescription: "A carry-along wooden toolbox with child-sized tools, nuts, bolts and building parts. Fix, build and pretend like a grown-up.",
    description:
      "Children who watch adults fix things want to have a go themselves. This toolbox gives them their own wrench, screwdriver, pliers and more, plus bolts and parts to build small vehicles and models.\n\n" +
      "Twisting a bolt into place is excellent practice for wrist and finger control, and following a model teaches planning. The toolbox has a handle, so everything packs away neatly after play.",
    specs: "Play type: Pretend play and construction\nBatteries: Not needed",
    benefits:
      "Fine motor & hand-eye coordination: Screwing and unscrewing bolts strengthens wrists and fingers.\n" +
      "Problem solving: Working out which part goes where builds planning and persistence.\n" +
      "Creativity & imagination: Children invent their own vehicles and take on the role of a builder or mechanic.",
    howToPlay:
      "Open the toolbox and name each tool together.\n" +
      "Show how to twist a bolt in with the screwdriver or wrench.\n" +
      "Build a simple car or model from the picture.\n" +
      "Take it apart and invite your child to design their own.",
    playIdeas:
      "Beginner: Screw one bolt in and out.\n" +
      "Advanced: Build a full vehicle from the picture without help.\n" +
      "With a parent: 'Fix' things around the house together with pretend repairs.\n" +
      "Challenge: Invent a new machine and explain what it does.",
    inTheBox: "Wooden toolbox with handle\nChild-sized wooden tools\nNuts, bolts and building parts (as shown in the photo)",
    safetyInfo: `For children 3 years and up, with adult supervision. ${SMALL_PARTS} Tools are toys and must not be used on real objects. ${CHECK}`,
    materials: "Wood, painted",
    faqs:
      "Is it suitable for girls and boys? | Yes. Building and fixing is for every child.\n" +
      "Are the tools real? | No. They are wooden toy tools sized for small hands.\n" +
      CLEAN,
    imageAlt: "Wooden toy tool kit box with wrench, screwdriver, pliers, bolts and a built toy car",
    seoTitle: "Wooden Tool Kit Box for Kids | Pretend Play 3+",
    seoDescription: "Wooden tool kit box with child-sized tools, nuts and bolts for kids 3+. Pretend play that builds fine motor skills, planning and creativity.",
  },
  {
    supplierCode: "SNV01004", wholesale: 100000, imageFile: "ll-city-building-blocks-play-mat.jpg", ageSource: "ours",
    checkBeforeLive: ["Piece count and whether the road play mat is included (it is in the photo)", "Age mark on the box (we used 3+)", "The supplier photo shows the maker's logo (TIANQI). Confirm the stock is that maker's, or replace with your own photo"],
    slug: "wooden-city-building-blocks-play-mat", sku: "LL-115", name: "Wooden City Building Blocks with Road Play Mat", cat: "building-blocks", featured: true,
    price: 219900, ageMinMonths: 36, ageMaxMonths: 96, skills: ["creativity", "stem", "social-emotional"],
    shortDescription: "Build a whole town of houses, shops and towers on a road play mat. Open-ended blocks for planning, balance and big imaginative stories.",
    description:
      "City blocks give children more than a tower. With roofs, windows, vehicles and a road mat, they can plan streets, build a school next to a park and drive cars between them.\n\n" +
      "Balancing pieces teaches early engineering ideas like stability and symmetry, while the town itself becomes a stage for stories. It is a set that siblings and friends naturally play together.",
    specs: "Play type: Open-ended construction and small-world play\nBatteries: Not needed",
    benefits:
      "Creativity & imagination: Designing a town and acting out stories inside it is rich imaginative play.\n" +
      "STEM & science: Balancing and stacking shows how shape and weight affect stability.\n" +
      "Social & emotional skills: Building a town together means sharing pieces and agreeing on a plan.",
    howToPlay:
      "Unroll the play mat and look at the roads together.\n" +
      "Build one simple house next to a road.\n" +
      "Add more buildings and talk about who lives or works in each one.\n" +
      "Let your child take charge of the town plan.",
    playIdeas:
      "Beginner: Build a house with a roof.\n" +
      "Advanced: Build a whole street with a shop, school and hospital.\n" +
      "With a parent: Drive a toy car around the town and visit each building.\n" +
      "Challenge: Build the tallest tower that stays standing.",
    inTheBox: "Wooden city building blocks in assorted shapes\nRoad play mat (as shown in the photo)",
    safetyInfo: `For children 3 years and up. ${SMALL_PARTS} ${CHECK}`,
    materials: "Wood, painted",
    faqs:
      "Can it be used without the mat? | Yes. The blocks work on any floor or table.\n" +
      "Is it good for more than one child? | Yes. Building a town together is a great sibling or playdate activity.\n" +
      CLEAN,
    imageAlt: "Wooden city building blocks shaped as houses and towers on a road play mat",
    seoTitle: "Wooden City Building Blocks with Play Mat | 3+",
    seoDescription: "Wooden city building blocks with a road play mat for kids 3+. Build houses, shops and towers while learning balance, planning and teamwork.",
  },
  {
    supplierCode: "SNV01216", wholesale: 56000, imageFile: "ll-nuts-bolts-construction-39.jpg", ageSource: "box",
    checkBeforeLive: ["Box states 39 PCS and 3+", "Tools included (screwdriver/wrench) and a model-ideas sheet"],
    slug: "wooden-nuts-bolts-construction-set-39-pcs", sku: "LL-116", name: "Wooden Nuts & Bolts Construction Set (39 pcs)", cat: "stem-science",
    price: 124900, ageMinMonths: 36, ageMaxMonths: 96, skills: ["stem", "problem-solving", "fine-motor"],
    shortDescription: "39 wooden bars, blocks, nuts and bolts to build cars, robots and planes. A first engineering kit that turns building into problem solving.",
    description:
      "With bars that bolt together, children can build things that move and stand up: cars, planes, robots and their own inventions. Each model is a small engineering problem: where does the next piece go, and will it hold?\n\n" +
      "Twisting nuts and bolts is excellent fine motor practice, and because the pieces can be rebuilt endlessly, the set stays interesting long after the first model.",
    specs: "Pieces: 39 (as stated on the box)\nPlay type: Construction, early engineering\nBatteries: Not needed",
    benefits:
      "STEM & science: Building models that stand and roll introduces structure, joints and balance.\n" +
      "Problem solving: Children plan, test and fix their designs when something wobbles.\n" +
      "Fine motor & hand-eye coordination: Turning nuts and bolts builds wrist and finger strength.",
    howToPlay:
      "Lay the pieces out and sort them into bars, blocks, nuts and bolts.\n" +
      "Show how a bolt goes through two holes and a nut holds it tight.\n" +
      "Build a simple car together.\n" +
      "Take it apart and let your child design their own model.",
    playIdeas:
      "Beginner: Join two bars with one bolt and nut.\n" +
      "Advanced: Build a car that rolls.\n" +
      "With a parent: Each build half of a robot and bolt the halves together.\n" +
      "Challenge: Build a model that stands on its own as tall as possible.",
    inTheBox: "39-piece wooden construction set: bars, blocks, wheels, nuts and bolts (as stated on the box)",
    safetyInfo: `For children 3 years and up, with adult supervision. ${SMALL_PARTS} ${CHECK}`,
    materials: "Wood, painted",
    faqs:
      "Is it too hard for a 3-year-old? | Start with joining two pieces. Most 3 to 4 year olds can build a simple car with a little help.\n" +
      "Does it work with the Tool Kit Box? | Both use bolt-together play, so they make a natural pair for keen builders.\n" +
      CLEAN,
    imageAlt: "Wooden nuts and bolts construction set with bars, wheels and a built robot and car",
    seoTitle: "Wooden Nuts & Bolts Building Set 39 Pcs | STEM",
    seoDescription: "39-piece wooden nuts and bolts construction set for kids 3+. Build cars, robots and planes while learning early engineering and fine motor control.",
  },
  // ------------------------------------------------------------------ 6+ years: maths, logic and word games
  {
    supplierCode: "SNV01170", wholesale: 45000, imageFile: "ll-multiplication-board-1-10.jpg", ageSource: "ours",
    checkBeforeLive: ["Table range: the photo shows 1×1 to 10×10", "Age mark on the box (we used 6+)", "Number of blocks (100 in the photo grid)"],
    slug: "wooden-multiplication-table-board-1-10", sku: "LL-117", name: "Wooden Multiplication Table Board (1×1 to 10×10)", cat: "learning-games",
    price: 109900, ageMinMonths: 72, ageMaxMonths: 120, skills: ["numeracy", "memory-focus", "logical-thinking"],
    shortDescription: "A colourful 10×10 board of times-table blocks: the question on top, the answer underneath. Makes practising tables quick, hands-on and self-checking.",
    description:
      "Times tables stick better when children can see the patterns. On this board every block shows a multiplication on the top and the answer underneath, laid out in rows by colour, so children can spot how each table grows.\n\n" +
      "It works as a quiz, a memory game or a reference on the desk during homework. Because the answer is always one flip away, children can practise on their own and check themselves.",
    specs: "Tables: 1×1 to 10×10 (as shown in the photo)\nPlay type: Maths practice, self-checking\nBatteries: Not needed",
    benefits:
      "Numbers & early maths: Seeing the full grid shows how multiplication tables build and repeat.\n" +
      "Memory & concentration: Quizzing with flip-over answers turns practice into short, focused rounds.\n" +
      "Logical thinking: Children spot patterns, such as the 5s ending in 0 or 5, and the 9s adding up to 9.",
    howToPlay:
      "Choose one table, such as the 2s, and look at its row together.\n" +
      "Read each question and guess the answer before lifting the block.\n" +
      "Put back any block that was tricky and try it again later.\n" +
      "Add a new table once one feels easy.",
    playIdeas:
      "Beginner: Practise the 2s, 5s and 10s first.\n" +
      "Advanced: Lift random blocks and answer quickly.\n" +
      "With a parent: Take turns asking each other questions from the board.\n" +
      "Challenge: Answer a whole row against a timer.",
    inTheBox: "Wooden multiplication board with lift-out times-table blocks",
    safetyInfo: `For children 6 years and up. Contains small parts; keep away from children under 3. ${CHECK}`,
    materials: "Wood, painted",
    faqs:
      "What age should children start? | Most children begin times tables at around 6 to 8 years, often in Class 2 or 3.\n" +
      "Can it help with homework? | Yes. It is a handy, self-checking reference while practising tables.\n" +
      CLEAN,
    imageAlt: "Colourful wooden multiplication table board with 10 by 10 times-table blocks",
    seoTitle: "Wooden Multiplication Board 1-10 | Maths 6+",
    seoDescription: "Wooden 10×10 multiplication board with self-checking blocks for kids 6+. Practise times tables, spot number patterns and build maths confidence.",
  },
  {
    supplierCode: "SNV01034", wholesale: 32000, imageFile: "ll-shut-the-box-4-player.jpg", ageSource: "ours",
    checkBeforeLive: ["Number of dice included (the photo shows several)", "Whether the box is included: supplier name says 'With Box'"],
    slug: "wooden-shut-the-box-4-player-maths-game", sku: "LL-118", name: "Shut the Box: 4-Player Wooden Maths Dice Game", cat: "learning-games",
    price: 69900, ageMinMonths: 72, ageMaxMonths: null, skills: ["numeracy", "logical-thinking", "social-emotional"],
    shortDescription: "Roll the dice, add them up and flip down the numbers. The classic family dice game for up to 4 players that makes mental maths fun.",
    description:
      "Each turn, players roll the dice and flip down numbers that add up to the total. Should you flip the 9, or the 4 and 5? Every roll is a tiny maths decision, which is why children get faster at adding without noticing.\n\n" +
      "With a side for each player, it brings the whole family to the table. Rounds are quick, the rules are easy to learn, and grown-ups enjoy it as much as children.",
    specs: "Players: 1 to 4\nPlay type: Family dice and maths game\nBatteries: Not needed",
    benefits:
      "Numbers & early maths: Adding dice and splitting totals builds quick mental addition.\n" +
      "Logical thinking: Choosing which numbers to flip is a real strategy decision.\n" +
      "Social & emotional skills: Taking turns and handling wins and losses kindly.",
    howToPlay:
      "Each player starts with all their numbers up.\n" +
      "Roll the dice and add them together.\n" +
      "Flip down any numbers that make that total, for example 7, or 3 and 4.\n" +
      "Keep rolling until you cannot make the total; the lowest numbers left standing wins.",
    playIdeas:
      "Beginner: Play with one die and flip one number per roll.\n" +
      "Advanced: Play the full rules with two dice.\n" +
      "With a parent: Talk through the choices out loud on each turn.\n" +
      "Challenge: Try to 'shut the box' by flipping every number.",
    inTheBox: "Wooden 4-player shut the box board\nDice (as shown in the photo)",
    safetyInfo: `For children 6 years and up. The dice are small; keep them away from children under 3. ${CHECK}`,
    materials: "Wood, painted",
    faqs:
      "How many can play? | One to four players, one on each side of the board.\n" +
      "Is it only for children? | No. It is a classic family game that adults enjoy too.\n" +
      "How long is a game? | A round takes a few minutes, so it is easy to play 'just one more'.",
    imageAlt: "Colourful wooden 4-player shut the box dice game with green felt and dice",
    seoTitle: "Shut the Box Wooden Maths Dice Game | 4 Players",
    seoDescription: "Classic 4-player wooden Shut the Box dice game. Builds quick mental maths, strategy and turn-taking. A family game for ages 6 and up.",
  },
  {
    supplierCode: "SNV01022", wholesale: 35000, imageFile: "ll-wooden-sudoku-board.jpg", ageSource: "ours",
    checkBeforeLive: ["Grid size: photo shows 9×9 with numbered colour pegs", "Whether puzzle cards/booklet are included; the box is ('With Box')", "Age mark on the box (we used 5+)"],
    slug: "wooden-sudoku-board-game-kids", sku: "LL-119", name: "Wooden Sudoku Board Game with Colour Pegs", cat: "puzzles",
    price: 84900, ageMinMonths: 60, ageMaxMonths: null, skills: ["logical-thinking", "memory-focus", "problem-solving"],
    shortDescription: "Sudoku with chunky numbered colour pegs on a wooden board. Children can solve by colour first, then by number. Pure logic, no screen.",
    description:
      "Sudoku is one of the purest logic puzzles there is: every row, column and square needs each number once. The colour-coded pegs make it far more approachable for children, who can start by matching colours before thinking in numbers.\n\n" +
      "It is a quiet, absorbing puzzle that rewards patience, and the wooden board makes it something the whole family will want to have a go at.",
    specs: "Grid: 9×9 (as shown in the photo)\nPlay type: Logic puzzle, single player or together\nBatteries: Not needed",
    benefits:
      "Logical thinking: Working out what must go in each square is step-by-step reasoning.\n" +
      "Memory & concentration: Keeping track of rows, columns and squares builds working memory.\n" +
      "Problem solving: When a guess does not work, children learn to backtrack and rethink.",
    howToPlay:
      "Start with a few pegs already placed as clues.\n" +
      "Look at one row and work out which colours or numbers are missing.\n" +
      "Check the column and square before placing a peg.\n" +
      "Keep going until every row, column and square is complete.",
    playIdeas:
      "Beginner: Solve one small square by colour only.\n" +
      "Advanced: Solve a full board with numbers.\n" +
      "With a parent: Solve together, taking turns to place each peg.\n" +
      "Challenge: Start with fewer clues each time.",
    inTheBox: "Wooden sudoku board\nNumbered colour pegs\nStorage box (as named by the supplier)",
    safetyInfo: `For children 5 years and up. Contains small parts; keep away from children under 3. ${CHECK}`,
    materials: "Wood, painted",
    faqs:
      "My child has never done sudoku. Where do we start? | Begin with colours only and just a few empty spaces, then add numbers later.\n" +
      "Can adults play? | Yes. A full 9×9 board is a real challenge for grown-ups too.\n" +
      CLEAN,
    imageAlt: "Wooden sudoku board filled with numbered colourful pegs",
    seoTitle: "Wooden Sudoku Board Game for Kids | Logic 5+",
    seoDescription: "Wooden sudoku board with numbered colour pegs for kids 5+ and families. Builds logical reasoning, focus and patience. A screen-free brain game.",
  },
  {
    supplierCode: "SNV01219", wholesale: 47000, imageFile: "ll-childrens-crossword-game.jpg", ageSource: "box",
    checkBeforeLive: ["Box age mark reads 6+ and shows a small-parts warning", "Number of puzzle boards and letter tiles", "Box shows a maker's name; fine to sell in the original box"],
    slug: "childrens-crossword-spelling-board-game", sku: "LL-120", name: "Children's Crossword Spelling Game", cat: "learning-games",
    price: 109900, ageMinMonths: 72, ageMaxMonths: 144, skills: ["language-literacy", "logical-thinking", "memory-focus"],
    shortDescription: "Picture crossword boards and wooden letter tiles. Children spell the words from the pictures to fill the grid. Vocabulary and spelling, made into a puzzle.",
    description:
      "Each crossword board shows pictures with spaces for their names. Children work out each word, find the letter tiles and fit them into the grid, using the letters they already have to help with the crossings.\n\n" +
      "It turns spelling practice into a puzzle with a clear finish line, and it is a great family activity because everyone can help with a tricky word.",
    specs: "Play type: Picture crossword and spelling puzzle\nBatteries: Not needed",
    benefits:
      "Language & early literacy: Spelling picture words builds vocabulary and letter-sound knowledge.\n" +
      "Logical thinking: Crossing words share letters, so children use one answer to work out another.\n" +
      "Memory & concentration: Holding a word in mind while finding its tiles builds working memory.",
    howToPlay:
      "Choose a crossword board and look at the pictures together.\n" +
      "Say each word out loud and listen for its sounds.\n" +
      "Find the letter tiles and place them in the grid.\n" +
      "Use the letters already placed to help with crossing words.",
    playIdeas:
      "Beginner: Spell the shortest words first.\n" +
      "Advanced: Complete a whole board without help.\n" +
      "With a parent: Take turns placing one word each.\n" +
      "Challenge: Time yourself and try to beat your record.",
    inTheBox: "Picture crossword boards\nLetter tiles (as shown on the box)",
    safetyInfo: "For children 6 years and up. Contains small parts that could be a choking hazard; not suitable for children under 3 years (as marked on the box).",
    materials: null,
    faqs:
      "Is it good for reluctant spellers? | Yes. Pictures give a clear clue and finishing the grid is motivating.\n" +
      "Can younger children join in? | Children under 6 can help with short words alongside an adult. Keep tiles away from under 3s.\n" +
      "Is it in English? | Yes, the words are in English.",
    imageAlt: "Children's crossword game box with picture crossword boards and letter tiles",
    seoTitle: "Kids Crossword Spelling Game | Word Puzzle 6+",
    seoDescription: "Picture crossword spelling game with letter tiles for kids 6+. Builds vocabulary, spelling and reasoning. A screen-free word puzzle for the family.",
  },
];
