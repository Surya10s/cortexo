/**
 * 25 toys from the Sri NeeVee catalogue (09 Dec 2026) and the three age bundles. Loaded by scripts/toy-bundles.ts.
 * Prices in paise (59900 = ₹599), GST-inclusive.
 *
 *  - Supplier codes, supplier names and wholesale prices come from the catalogue.
 *  - Ages follow the mark printed on the box where the photo shows one (ageSource "box"). Otherwise they are our own cautious
 *    recommendation: anything with small or unknown-size loose pieces, balls or magnets starts at 3 years.
 *  - Nothing is claimed that the catalogue does not show. Sizes appear only where the supplier's photo prints them.
 *  - Prices were compared with Indian online shops on 24 Dec 2026 and lowered where similar toys sell for less. SNV01228 (50 blocks)
 *    and SNV01244 (kitchen set) were left out: shops sell similar ones to customers at or below our supplier's price.
 *  - mrp stays empty: only use the MRP printed on the pack.
 *  - SNV01001, SNV01004 and SNV01216 were on the list too. They are already in curated-collection-data.ts (LL-114, LL-115, LL-116),
 *    so they are reused from there and not repeated here.
 */
import { CURATED, type Curated } from "./curated-collection-data";

/** `quick`: three short play ideas printed on the gallery picture. */
export type Toy = Curated & { quick: [string, string, string] };

const SMALL = "Contains small parts that could be a choking hazard. Not suitable for children under 3 years.";
const CHECK = "Check the toy regularly and stop using any piece that is cracked, splintered or loose.";
const CLEAN = "How do I clean it? | Wipe with a slightly damp cloth and let it air-dry. Do not soak wooden pieces in water.";
const BOX_AGE = "Age mark on the box you receive (the photo shows 3 years / 36 months+)";

export const REUSED_CODES = ["SNV01001", "SNV01004", "SNV01216"];

export const TOYS: Toy[] = [
  // ------------------------------------------------------------------ babies and toddlers
  {
    supplierCode: "SNV01156", wholesale: 5300, imageFile: "tb-cat-shaker-rattle-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the pack (we used 6 months+)", "Shake and pull hard: the face disc must not come off and nothing may fall out", "Which animal faces you receive (photo shows a cat)"],
    slug: "wooden-cat-shaker-rattle", sku: "LL-121", name: "Wooden Cat Shaker Rattle", cat: "montessori",
    price: 14900, ageMinMonths: 6, ageMaxMonths: 24, skills: ["fine-motor", "memory-focus"],
    shortDescription: "A flat, chunky shaker with a cut-out handle and a friendly cat face. A simple first toy for hands that have just learned to hold.",
    description:
      "Shake it, and it makes a sound. Stop, and the sound stops. That small discovery is one of the first times a baby learns that they can make things happen.\n\n" +
      "The wide handle opening gives little fingers an easy place to hold, and the bright cat face gives you something to talk about together.",
    specs: "Play type: Shake and listen\nBatteries: Not needed",
    benefits: "Fine motor & hand-eye coordination: Holding, turning and shaking the handle is early practice for a steady grip.\nMemory & concentration: Hearing the same sound after the same movement helps a baby notice cause and effect.",
    howToPlay: "Shake it gently where your baby can see it.\nOffer the handle and wait for them to reach.\nCopy their rhythm when they shake it.\nPause, and see if they shake it again.",
    playIdeas: "Beginner: Hold it and give one shake.\nAdvanced: Shake fast, then slow.\nWith a parent: Sing a rhyme and shake along.\nChallenge: Hide it under a cloth and find it by lifting the cloth.",
    inTheBox: "1 wooden shaker rattle",
    safetyInfo: `Suggested from 6 months, with an adult close by. Not a teether. ${CHECK}`,
    materials: "Wood, painted",
    faqs: `Is it loud? | It is a small hand shaker for playing close to you.\nCan my baby chew it? | It is made for shaking, not teething. Offer a proper teether when your baby wants to chew.\n${CLEAN}`,
    imageAlt: "Red wooden shaker rattle with a handle and a yellow and orange cat face",
    seoTitle: "Wooden Cat Shaker Rattle for Babies 6M+",
    seoDescription: "Wooden shaker rattle with an easy-hold handle and a cat face, for babies from 6 months. A simple first toy for grip and cause and effect.",
    quick: ["Hold it and give one shake", "Shake along to a rhyme", "Find it under a cloth"],
  },
  {
    supplierCode: "SNV01296", wholesale: 15000, imageFile: "tb-ladybug-push-pull-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the pack (we used 12 months+)", "Wheels, head and cord must not come off when pulled hard", "Cord length: keep it short for toddlers"],
    slug: "wooden-ladybug-push-pull-toy", sku: "LL-122", name: "Wooden Ladybug Push & Pull Toy", cat: "montessori",
    price: 39900, ageMinMonths: 12, ageMaxMonths: 36, skills: ["fine-motor", "creativity"],
    shortDescription: "A smiling yellow bug with a segmented body and big green wheels. Push it, pull it by the cord and take it along for the walk.",
    description:
      "New walkers love having something to bring with them. This friendly little bug rolls along on four big wheels, whether it is pushed across the floor or pulled behind by its cord.\n\n" +
      "Pulling a toy while walking means moving forward and looking back at the same time, which is a real challenge at this age and a very satisfying one.",
    specs: "Play type: Push along and pull along\nWheels: 4\nBatteries: Not needed",
    benefits: "Fine motor & hand-eye coordination: Gripping the cord and steering the bug asks hands, eyes and feet to work together.\nCreativity & imagination: The bug soon gets a name, a home and somewhere to go.",
    howToPlay: "Sit on the floor and roll the bug to each other.\nLet your child push it by the back.\nWhen they walk steadily, hand them the cord.\nMake a path with cushions and follow it.",
    playIdeas: "Beginner: Push the bug a short way.\nAdvanced: Pull it around a chair without tipping it.\nWith a parent: Roll it back and forth and count each turn.\nChallenge: Park the bug between two cushions.",
    inTheBox: "1 wooden push and pull bug with cord",
    safetyInfo: `Suggested from 12 months, with an adult close by. The toy has a cord: never leave a child alone with it, keep it away from the neck and put it away after play. ${CHECK}`,
    materials: "Wood, painted, with a cord",
    faqs: `Can a child who is not walking yet use it? | Yes, sitting down. Roll it to each other, and keep the cord out of reach until they walk.\nDoes it work on carpet? | It rolls most easily on a smooth floor.\n${CLEAN}`,
    imageAlt: "Yellow wooden bug pull toy with a smiling face, green wheels and a red cord",
    seoTitle: "Wooden Ladybug Push & Pull Toy | 12M+",
    seoDescription: "Wooden push and pull toy for toddlers from 12 months. A smiling bug with four big wheels that rolls along with new walkers.",
    quick: ["Roll it to each other", "Pull it around a chair", "Park it between cushions"],
  },
  {
    supplierCode: "SNV01298", wholesale: 10000, imageFile: "tb-baby-visual-cards-1.jpg", ageSource: "box",
    checkBeforeLive: ["Which age set you receive: the catalogue says mixed ages, the photo shows set 4 (12-24 months)", "Number of cards", "Card edges and corners"],
    slug: "baby-visual-cards-12-24-months", sku: "LL-123", name: "Baby Visual Cards: Look & Name (12–24 Months)", cat: "learning-games",
    price: 29900, ageMinMonths: 12, ageMaxMonths: 24, skills: ["language-literacy", "memory-focus"],
    shortDescription: "Big picture cards for looking, pointing and naming together. A calm few minutes of talking, marked 12–24 months on the box.",
    description:
      "Around the first birthday, many children start pointing at everything. These cards give you both something to point at, name and talk about.\n\n" +
      "Show a few at a time and let your child lead. The cards are only the start: the talking you do together is what makes them useful.",
    specs: "Type: Picture cards\nAge on the box: 12–24 months\nBatteries: Not needed",
    benefits: "Language & early literacy: Naming pictures together gives your child new words in a natural way.\nMemory & concentration: Seeing favourite cards again helps them remember and look for longer.",
    howToPlay: "Choose three or four cards.\nHold one up and wait for your child to look.\nName it and say one thing about it.\nStop while it is still fun.",
    playIdeas: "Beginner: Look at one card and name it.\nAdvanced: Lay out two cards and ask \"Where is the...?\"\nWith a parent: Find the real thing at home.\nChallenge: Turn a card over and guess what was on it.",
    inTheBox: "1 boxed set of baby visual cards (12–24 months set, as shown)",
    safetyInfo: "For the age shown on the box, together with an adult. The cards are paper: take them away if your child chews them, and keep the plastic wrapping away from children.",
    materials: "Printed card",
    faqs: "Is this a wooden toy? | No, it is a set of printed cards. We chose it to go with our wooden toys because it gives you something to talk about together.\nHow long should we play? | A minute or two is plenty. Stop when your child looks away.\nHow do I clean the cards? | Wipe with a dry cloth. Do not wet them.",
    imageAlt: "Blue box of baby visual stimulus cards marked 12-24 months, with blueberries on the front",
    seoTitle: "Baby Visual Cards for 12–24 Months",
    seoDescription: "Large picture cards for babies and toddlers aged 12 to 24 months. Look, point and name together to build first words.",
    quick: ["Name one picture together", "Ask: where is the fruit?", "Find the real thing at home"],
  },
  {
    supplierCode: "SNV01115", wholesale: 7500, imageFile: "tb-lion-roll-along-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the pack (we used 12 months+)", "What the round gold cup on the back is for, and that it cannot come out", "Wheels, wheel caps and cord must not come off when pulled hard", "Which animals you receive (photo shows a lion)"],
    slug: "wooden-mini-lion-roll-along", sku: "LL-124", name: "Wooden Mini Lion Roll-Along", cat: "montessori",
    price: 19900, ageMinMonths: 12, ageMaxMonths: 36, skills: ["fine-motor", "creativity"],
    shortDescription: "A sleepy orange lion on four natural wood wheels, with a cord to pull. Small enough for little hands and big on character.",
    description:
      "This calm little lion is easy for a toddler to hold, push and park. It rolls on four natural wooden wheels and has a cord for pulling along.\n\n" +
      "It also makes a lovely first character for stories: where is the lion going, and who will he meet?",
    specs: "Play type: Roll along and pretend play\nWheels: 4\nBatteries: Not needed",
    benefits: "Fine motor & hand-eye coordination: Pushing the lion where they want it to go takes a careful grip and a watchful eye.\nCreativity & imagination: One animal is enough to start a story.",
    howToPlay: "Roll the lion slowly past your child.\nLet them stop it with a hand.\nTake turns pushing it.\nAdd a cushion hill or a book bridge.",
    playIdeas: "Beginner: Push the lion and watch it roll.\nAdvanced: Roll it down a gentle book ramp.\nWith a parent: Make the lion's sound together.\nChallenge: Roll it to a chosen spot and stop there.",
    inTheBox: "1 wooden lion on wheels with cord",
    safetyInfo: `Suggested from 12 months, with an adult close by. The toy has a cord: never leave a child alone with it and keep it away from the neck. ${CHECK}`,
    materials: "Wood, painted, with a cord",
    faqs: `Is it a good small gift? | Yes. It works well on its own or added to a bigger present.\nIs it the same as the ladybug toy? | It is smaller. Many children like having both to push along together.\n${CLEAN}`,
    imageAlt: "Orange wooden lion toy on four natural wood wheels with a white cord",
    seoTitle: "Wooden Lion Roll-Along Toy | 12M+",
    seoDescription: "Small wooden lion on wheels for toddlers from 12 months. Push it, pull it and make up first stories. A sweet little gift.",
    quick: ["Push and watch it roll", "Try a gentle book ramp", "Roar like a lion"],
  },
  {
    supplierCode: "SNV01074", wholesale: 45000, imageFile: "tb-block-cart-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 2 years+)", "Smallest block: if it fits inside a 32 mm wide tube, change the age to 3 years+ and take it out of the 2-4 bundle", "Count the blocks and add the number", "Wheels and cord must not come off"],
    slug: "wooden-shape-blocks-pull-cart", sku: "LL-125", name: "Wooden Shape Blocks with Pull-Along Cart", cat: "building-blocks",
    price: 99900, ageMinMonths: 24, ageMaxMonths: 72, skills: ["creativity", "problem-solving", "logical-thinking"],
    shortDescription: "Colourful wooden blocks in squares, triangles and cylinders, packed in a wooden cart on wheels. Build it, load it, pull it away.",
    description:
      "Blocks are one of the few toys that keep changing with a child. First they are knocked down, then stacked, and before long they are houses, bridges and shops.\n\n" +
      "Here they come in their own wooden cart, so loading up and pulling the blocks to a new spot is part of the game. Fitting them all back in is a puzzle too, and it makes tidying up much easier.",
    specs: "Play type: Building, sorting and pull along\nShapes: Squares, rectangles, triangles and cylinders\nBatteries: Not needed",
    benefits: "Creativity & imagination: There is no right answer, so every build is their own idea.\nProblem solving: Towers fall, and working out why is half the fun.\nLogical thinking: Sorting blocks by shape or colour is an early step towards maths.",
    howToPlay: "Tip the blocks out and stack two or three together.\nName the shapes and colours as you build.\nLet your child knock it down and start again.\nFit the blocks back into the cart to finish.",
    playIdeas: "Beginner: Stack three blocks.\nAdvanced: Build a bridge the cart can pass under.\nWith a parent: One of you builds, the other copies it.\nChallenge: Fit every block back in the cart so it lies flat.",
    inTheBox: "Wooden cart on 4 wheels with a pull cord\nColoured wooden blocks in several shapes (as shown in the main photo)",
    safetyInfo: `Suggested from 2 years, with an adult close by. The cart has a cord: keep it away from the neck and never leave a child alone with it. ${CHECK}`,
    materials: "Wood, with painted blocks",
    faqs: `Is the cart strong enough to sit on? | No. It is for carrying blocks, not children.\nWill an older child still enjoy it? | Yes. Four and five-year-olds use the same blocks for towns, garages and bridges.\n${CLEAN}`,
    imageAlt: "Natural wooden pull-along cart filled with red, blue, yellow, green and orange shape blocks",
    seoTitle: "Wooden Building Blocks with Pull-Along Cart",
    seoDescription: "Colourful wooden shape blocks in a pull-along cart for children from 2 years. Build, sort and tidy up in one toy.",
    quick: ["Stack three blocks", "Build a bridge", "Fit them all back in the cart"],
  },
  {
    supplierCode: "SNV01059", wholesale: 25000, imageFile: "tb-rainbow-stacker-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 3 years+ because the photo shows two small balls)", "Whether the balls are included. They must be taken out of the 2-4 bundle", "Count the arches (7 pieces in the photo, including the small solid one)"],
    slug: "wooden-rainbow-stacking-arches", sku: "LL-126", name: "Wooden Rainbow Stacking Arches", cat: "building-blocks", featured: true,
    price: 59900, ageMinMonths: 36, ageMaxMonths: 84, skills: ["creativity", "problem-solving", "fine-motor"],
    shortDescription: "A seven-piece rainbow that becomes a tunnel, a bridge, a cradle or a tower. One simple shape, endless ideas.",
    description:
      "Nest the arches together and it is a rainbow. Pull them apart and it is a row of tunnels, a doll's bed, a fence or a wobbly tower.\n\n" +
      "Because no piece has just one job, children keep coming back with new ideas. It also looks lovely on a shelf between games.",
    specs: "Pieces: 7 nesting pieces in the photo\nPlay type: Open-ended stacking and building\nBatteries: Not needed",
    benefits: "Creativity & imagination: The arches can be anything the story needs.\nProblem solving: Balancing one curve on another takes a few tries and a new plan.\nFine motor & hand-eye coordination: Placing curved pieces calls for slow, careful hands.",
    howToPlay: "Take the rainbow apart together.\nNest it again from biggest to smallest.\nStand the arches in a line and roll something through.\nLet your child decide what they become next.",
    playIdeas: "Beginner: Put the arches back in size order.\nAdvanced: Balance three arches on top of each other.\nWith a parent: Take turns adding a piece until it falls.\nChallenge: Build something that is not a rainbow.",
    inTheBox: "Rainbow arches in graduated sizes\nSmall balls, if shown in your pack",
    safetyInfo: `The set may include small balls. ${SMALL} ${CHECK}`,
    materials: "Wood, painted",
    faqs: `Why is it marked 3 years+? | The set in the photo has two small balls, which are a choking hazard for younger children.\nWhat goes well with it? | Peg dolls and small cars turn the arches into houses and tunnels.\n${CLEAN}`,
    imageAlt: "Wooden rainbow stacking arches in red, orange, yellow, green, blue, light blue and natural wood",
    seoTitle: "Wooden Rainbow Stacker for Kids | 3 Years+",
    seoDescription: "Wooden rainbow stacking arches for open-ended play. Nest, balance and build tunnels, bridges and houses. For children 3 years and over.",
    quick: ["Nest it big to small", "Make a row of tunnels", "Balance three arches"],
  },
  {
    supplierCode: "SNV01263", wholesale: 20500, imageFile: "tb-family-peg-dolls-1.jpg", ageSource: "ours",
    checkBeforeLive: ["You wrote 12633, which is not in the catalogue. We read it as SNV01263. If you meant SNV01233 (bear dress-up puzzle), delete this one and tell us", "Age mark on the pack (we used 2 years+)", "Baby doll: if it fits inside a 32 mm wide tube, change the age to 3 years+ and take it out of the 2-4 bundle"],
    slug: "wooden-family-peg-dolls-set-of-4", sku: "LL-127", name: "Wooden Family Peg Dolls (Set of 4)", cat: "pretend-play",
    price: 49900, ageMinMonths: 24, ageMaxMonths: 84, skills: ["social-emotional", "language-literacy", "creativity"],
    shortDescription: "Two grown-ups, a child and a baby, painted with cheerful faces. A little wooden family for big everyday stories.",
    description:
      "Children act out what they see at home: mealtimes, bedtime, saying goodbye and coming back. This family of four gives them the characters to do it.\n\n" +
      "The dolls are simple on purpose. With no clothes to change or buttons to press, all the talking and imagining comes from your child.",
    specs: "Pieces: 4 dolls\nPlay type: Pretend play\nBatteries: Not needed",
    benefits: "Social & emotional skills: Acting out family moments helps children talk about feelings.\nLanguage & early literacy: Every doll needs a voice, a name and something to say.\nCreativity & imagination: Four dolls and a shoebox are enough for a whole house.",
    howToPlay: "Introduce the family and let your child name each one.\nAct out something from your day.\nAsk \"What happens next?\" and follow their idea.\nAdd blocks or arches to build them a home.",
    playIdeas: "Beginner: Line them up from tallest to smallest.\nAdvanced: Tell a story with a beginning and an end.\nWith a parent: Each of you plays two of the dolls.\nChallenge: Show how each doll feels today and why.",
    inTheBox: "4 painted wooden peg dolls: two adults, one child and one baby",
    safetyInfo: `Suggested from 2 years, with an adult close by. Keep the smallest doll away from children who still put toys in their mouths. ${CHECK}`,
    materials: "Wood, painted",
    faqs: `Can the dolls stand on their own? | Yes, each has a flat base.\nDo they fit the rainbow arches? | They play well together. Try them as houses and beds.\n${CLEAN}`,
    imageAlt: "Four painted wooden peg dolls: two adults, a girl in pink and a baby in blue",
    seoTitle: "Wooden Family Peg Dolls, Set of 4",
    seoDescription: "Set of four painted wooden family dolls for pretend play from 2 years. Helps children tell stories and talk about feelings.",
    quick: ["Line them up by height", "Act out your day", "Build them a home"],
  },
  {
    supplierCode: "SNV01153", wholesale: 6000, imageFile: "tb-jingle-bell-stick-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Do not sell the black round-ear mouse design: it looks like a well-known cartoon character. Ask the supplier to leave it out", "Bells are tied on with string: we list it from 3 years because a loose bell is a choking hazard", "Which faces you receive"],
    slug: "wooden-jingle-bell-stick", sku: "LL-128", name: "Wooden Jingle Bell Stick with Animal Face", cat: "pretend-play",
    price: 17900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["creativity", "memory-focus"],
    shortDescription: "A bright wooden shaker stick with jingling bells and a smiling face. For song time, dance time and parades around the house.",
    description:
      "Put on a favourite song and hand one of these over. Bells jingle on both sides of the painted face, so even a small shake joins in with the music.\n\n" +
      "It is an easy way to turn listening into moving, and a cheerful little return gift.",
    specs: "Sold as: 1 stick, design may vary\nPlay type: Music and movement\nBatteries: Not needed",
    benefits: "Creativity & imagination: Children make up their own rhythms and dances.\nMemory & concentration: Copying a pattern of shakes means listening and remembering.",
    howToPlay: "Hold the handle and shake to a slow song.\nTry quiet shakes, then loud ones.\nShake a short pattern for your child to copy.\nSwap, and copy theirs.",
    playIdeas: "Beginner: Shake along to a song.\nAdvanced: Copy a pattern of three shakes.\nWith a parent: Freeze when the music stops.\nChallenge: Shake only on the chorus.",
    inTheBox: "1 wooden jingle bell stick (face and colour may vary)",
    safetyInfo: `Has small bells tied on with string. ${SMALL} ${CHECK}`,
    materials: "Wood, painted, with metal bells",
    faqs: `Can I choose the design? | Designs are mixed, so please expect a surprise.\nWhy is a rattle marked 3 years+? | The bells are small and tied on. We would rather be careful with babies.\n${CLEAN}`,
    imageAlt: "Colourful wooden jingle bell sticks with painted faces, including a yellow chick",
    seoTitle: "Wooden Jingle Bell Stick for Kids",
    seoDescription: "Colourful wooden shaker stick with bells for singing and dancing. For children 3 years and over. A cheerful return gift.",
    quick: ["Shake to a slow song", "Copy three shakes", "Freeze when music stops"],
  },
  {
    supplierCode: "SNV01120", wholesale: 35000, imageFile: "tb-bear-boat-bath-toy-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 3 years+ until you have checked it)", "How it paddles: wind-up, pull or battery. Add it to the description", "Plastic, not wood: keep that clear in any advert"],
    slug: "paddling-bear-boat-bath-toy", sku: "LL-129", name: "Paddling Bear Boat Bath Toy", cat: "pretend-play",
    price: 54900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["creativity", "fine-motor"],
    shortDescription: "A little bear with a big paddle, sitting in his own round boat. Turns bath time into an adventure.",
    description:
      "Bath time goes faster when a bear is rowing across it. He sits in a bright yellow and blue boat with a wide double paddle, ready for tub, bucket or paddling pool.\n\n" +
      "This one is plastic, not wood, because it is made to get wet.",
    specs: "Play type: Water play\nMaterial: Plastic",
    benefits: "Creativity & imagination: Where is the bear going, and what is on the other side?\nFine motor & hand-eye coordination: Steering a floating toy takes gentle, steady hands.",
    howToPlay: "Float the boat in shallow water.\nMake small waves and watch the bear rock.\nSteer him to the other side.\nEmpty and dry the toy after every bath.",
    playIdeas: "Beginner: Float the boat and watch.\nAdvanced: Steer around a floating cup.\nWith a parent: Tell the story of the bear's journey.\nChallenge: Cross the tub using only waves.",
    inTheBox: "Bear, boat and paddle (as shown)",
    safetyInfo: `Never leave a child alone in or near water, even for a moment. ${SMALL} Empty, rinse and dry after use.`,
    materials: "Plastic",
    faqs: "Is it made of wood? | No, it is plastic because it is a water toy.\nHow do I keep it clean? | Rinse with clean water, shake out what is inside and let it dry fully.",
    imageAlt: "Brown bear bath toy with a turquoise paddle in a round yellow and blue boat",
    seoTitle: "Paddling Bear Boat Bath Toy for Kids",
    seoDescription: "Bear in a boat bath toy with a double paddle, for tub and pool play. For children 3 years and over, always with an adult.",
    quick: ["Float it and watch", "Steer around a cup", "Cross the tub with waves"],
  },
  // ------------------------------------------------------------------ 3 years and up
  {
    supplierCode: "SNV01094", wholesale: 46000, imageFile: "tb-hammer-shape-sorter-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 3 years+ because the balls and shape pieces look small)", "Size of the balls and smallest shape piece", "Sizes: the photo prints 22.5 x 14 x 6.3 cm, mallet 14.5 cm"],
    slug: "wooden-hammer-ball-shape-stacker", sku: "LL-130", name: "Wooden Hammer Ball & Shape Stacker Bench", cat: "montessori", featured: true,
    price: 74900, ageMinMonths: 36, ageMaxMonths: 60, skills: ["fine-motor", "logical-thinking", "problem-solving"],
    shortDescription: "Tap four coloured balls through their holes, then stack four sets of shapes on their pegs. Two busy activities on one wooden bench.",
    description:
      "One side is for energy: four balls to tap down with the mallet. The other is for quiet thinking: circles, triangles, squares and pentagons to stack on four pegs.\n\n" +
      "Children tend to move between the two on their own, which keeps them at it for longer than a single-activity toy.",
    specs: "Bench size: About 22.5 × 14 × 6.3 cm (from the supplier's photo)\nMallet length: About 14.5 cm\nShapes: Circle, triangle, square and pentagon\nBatteries: Not needed",
    benefits: "Fine motor & hand-eye coordination: Aiming the mallet and lining up a hole with a peg both need careful hands.\nLogical thinking: Sorting by shape and by colour gives two ways to group the same pieces.\nProblem solving: Shaped pegs mean turning a piece until it fits.",
    howToPlay: "Tap a ball gently and see where it comes out.\nPut the balls back and go again.\nTake the shapes off and mix them up.\nStack each shape on its own peg.",
    playIdeas: "Beginner: Tap one ball through.\nAdvanced: Stack each shape in the same colour order.\nWith a parent: Call a colour for your child to tap.\nChallenge: Sort the shapes with eyes closed, by touch.",
    inTheBox: "Wooden bench with 4 holes and 4 pegs\n4 coloured balls\nStacking shapes in 4 forms\n1 wooden mallet",
    safetyInfo: `The balls are small. ${SMALL} Use the mallet only on the bench. ${CHECK}`,
    materials: "Wood, painted",
    faqs: `Is it noisy? | The mallet makes a soft knock. A cloth or mat underneath helps.\nCan two children share it? | Yes, one can hammer while the other stacks.\n${CLEAN}`,
    imageAlt: "Wooden bench with four coloured balls to hammer, four shape stackers and a red mallet, with sizes in centimetres",
    seoTitle: "Wooden Hammer Bench & Shape Stacker | 3Y+",
    seoDescription: "Wooden hammer ball bench with circle, triangle, square and pentagon stackers. Builds aim, shape and colour sorting for 3 years and over.",
    quick: ["Tap a ball through", "Match shapes to pegs", "Sort by touch alone"],
  },
  {
    supplierCode: "SNV01128", wholesale: 9500, imageFile: "tb-animal-chunky-puzzle-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the pack (we used 3 years+ because the wing pieces look small)", "Which animals you receive", "Size: the photo prints about 18 x 18 cm"],
    slug: "wooden-animal-puzzle-4-in-1", sku: "LL-131", name: "4-in-1 Wooden Animal Puzzle", cat: "puzzles",
    price: 24900, ageMinMonths: 36, ageMaxMonths: 60, skills: ["problem-solving", "fine-motor", "language-literacy"],
    shortDescription: "A hen, a turtle, a frog and a duck, each a tiny jigsaw of about three pieces, all on one pond board.",
    description:
      "Four little puzzles on one board mean four chances to say \"I did it!\". Each animal is made of just a few pieces, so a first jigsaw feels possible from the start.\n\n" +
      "The picture board shows where everyone belongs, and the animals give you plenty of sounds to make along the way.",
    specs: "Board size: About 18 × 18 cm (from the supplier's photo)\nAnimals: Hen, turtle, frog and duck\nPieces: About 3 per animal\nBatteries: Not needed",
    benefits: "Problem solving: Working out which piece belongs to which animal is real detective work.\nFine motor & hand-eye coordination: Turning and pressing pieces into place trains careful fingers.\nLanguage & early literacy: Names, sounds and stories come up naturally.",
    howToPlay: "Take out one animal and leave the rest.\nPut it back together, naming each part.\nAdd a second animal when that feels easy.\nMix all the pieces for a full puzzle.",
    playIdeas: "Beginner: Finish just the duck.\nAdvanced: Mix all four animals and sort them out.\nWith a parent: Make each animal's sound when it is done.\nChallenge: Build an animal beside the board, without the outline.",
    inTheBox: "1 wooden puzzle board\nPuzzle pieces for 4 animals",
    safetyInfo: `${SMALL} ${CHECK}`,
    materials: "Wood, printed",
    faqs: `Is it a good first jigsaw? | Yes. Each animal has only about three pieces.\nWhat if a piece is lost? | Count the pieces back in after each game. It becomes part of the fun.\n${CLEAN}`,
    imageAlt: "Wooden puzzle board with a hen, turtle, frog and duck, marked about 18 cm on each side",
    seoTitle: "4-in-1 Wooden Animal Puzzle for Kids",
    seoDescription: "First jigsaw with four animals on one 18 cm wooden board: hen, turtle, frog and duck. For children 3 years and over.",
    quick: ["Finish one animal", "Make its sound", "Mix all four and sort"],
  },
  {
    supplierCode: "SNV01015", wholesale: 5000, imageFile: "tb-shapes-puzzle-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the pack (we used 3 years+ because this is the small board)", "Board size", "The supplier's photo is small: take your own"],
    slug: "wooden-shapes-puzzle-board-16", sku: "LL-132", name: "Wooden Shapes Puzzle Board (16 Shapes)", cat: "puzzles",
    price: 14900, ageMinMonths: 36, ageMaxMonths: 60, skills: ["logical-thinking", "fine-motor", "language-literacy"],
    shortDescription: "Sixteen bright shapes from circle to star, each with its own space. A handy little board for learning shapes and colours.",
    description:
      "Circle and square are easy. But what about the pentagon, the trapezium and the parallelogram? This board goes a step further, with sixteen shapes in one small puzzle.\n\n" +
      "Each piece fits only its own space, so your child can check the answer without asking you.",
    specs: "Shapes: 16\nPlay type: Shape matching\nBatteries: Not needed",
    benefits: "Logical thinking: Comparing sides and corners teaches children to look closely.\nFine motor & hand-eye coordination: Turning a piece until it drops in takes small, exact movements.\nLanguage & early literacy: Sixteen shapes bring plenty of new words.",
    howToPlay: "Start with four easy shapes.\nTrace each one with a finger before fitting it.\nName the shape and its colour.\nAdd a few more each time you play.",
    playIdeas: "Beginner: Fit the circle, square, heart and star.\nAdvanced: Complete the whole board.\nWith a parent: Describe a shape and let your child find it.\nChallenge: Find each shape somewhere at home.",
    inTheBox: "1 wooden board\n16 coloured shape pieces",
    safetyInfo: `${SMALL} ${CHECK}`,
    materials: "Wood, painted",
    faqs: `Which shapes are included? | The photo shows square, circle, hexagon, triangle, octagon, pentagon, oval, semicircle, rectangle, trapezium, parallelogram, sector, heart, clover, star and cross.\nIs it a good return gift? | Yes, it is small, light and useful.\n${CLEAN}`,
    imageAlt: "Wooden board with sixteen coloured shape pieces including a heart, star, circle and cross",
    seoTitle: "Wooden Shapes Puzzle Board, 16 Shapes",
    seoDescription: "Wooden shape matching puzzle with 16 coloured pieces, from circle to parallelogram. For children 3 years and over.",
    quick: ["Start with four shapes", "Trace, then fit", "Find shapes at home"],
  },
  {
    supplierCode: "SNV01028", wholesale: 32500, imageFile: "tb-magnetic-number-train-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 3 years+ because it has magnets)", "Every magnet must be firmly sealed in. Do not sell the set if one can be pulled out", "Count: engine plus numbers 0 to 10"],
    slug: "magnetic-wooden-number-train-0-10", sku: "LL-133", name: "Magnetic Wooden Number Train (0–10)", cat: "learning-games", featured: true,
    price: 59900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["numeracy", "fine-motor", "memory-focus"],
    shortDescription: "A green engine pulls eleven number carriages, joined by magnets. Counting to ten has never been so good at going round corners.",
    description:
      "All aboard for zero to ten! Every number is its own little carriage on wheels, and they click together with magnets behind the green engine.\n\n" +
      "Children learn the order by building it, and soon start setting puzzles of their own: which carriage is missing, and what comes after seven?",
    specs: "Numbers: 0 to 10\nJoins: Magnets\nPlay type: Counting and train play\nBatteries: Not needed",
    benefits: "Numbers & early maths: Putting the carriages in order makes counting something they can see and touch.\nFine motor & hand-eye coordination: Lining up the magnets and steering a long train needs steady hands.\nMemory & concentration: Spotting the missing carriage is a quick memory game.",
    howToPlay: "Join the engine to number 0.\nAdd the next number, saying it aloud.\nDrive the train around the room.\nTake one carriage away and ask which is missing.",
    playIdeas: "Beginner: Build the train from 0 to 3.\nAdvanced: Build it backwards from 10.\nWith a parent: Hide a carriage and guess the number.\nChallenge: Make a train of only 2, 4, 6, 8 and 10.",
    inTheBox: "1 engine\nNumber carriages 0 to 10",
    safetyInfo: `Contains magnets. If a magnet is swallowed, get medical help at once. ${SMALL} ${CHECK}`,
    materials: "Wood, painted, with magnets and wheels",
    faqs: `Why won't two carriages join? | One magnet is facing the wrong way. Turn the carriage around.\nDoes it need a track? | No, it runs on any smooth floor or table.\n${CLEAN}`,
    imageAlt: "Wooden magnetic train with a green engine and coloured number carriages from 0 to 10",
    seoTitle: "Magnetic Wooden Number Train 0–10",
    seoDescription: "Wooden number train with magnetic carriages from 0 to 10. A hands-on way to learn counting and number order from 3 years.",
    quick: ["Build it from 0 to 10", "Which one is missing?", "Try it backwards"],
  },
  {
    supplierCode: "SNV01067", wholesale: 29000, imageFile: "tb-sandwich-stacking-set-1.jpg", ageSource: "box",
    checkBeforeLive: [BOX_AGE, "Count the cards and food pieces"],
    slug: "wooden-sandwich-stacking-game", sku: "LL-134", name: "Wooden Sandwich Stacking Game with Order Cards", cat: "pretend-play", featured: true,
    price: 44900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["memory-focus", "creativity", "logical-thinking"],
    shortDescription: "Read the order card, then stack bread, cheese, tomato and lettuce to match. A sandwich shop that quietly teaches sequencing.",
    description:
      "\"One sandwich, please!\" Pick an order card and build it layer by layer on the peg, in exactly the right order.\n\n" +
      "It feels like pretend play, but your child is also following a sequence, checking each step and remembering what comes next. When the cards are done, they can invent a sandwich of their own.",
    specs: "Age on the box: 36 months+\nPlay type: Pretend play and sequencing\nBatteries: Not needed",
    benefits: "Memory & concentration: Remembering the order from card to plate is a fun workout.\nCreativity & imagination: Running a shop brings out new words, voices and menus.\nLogical thinking: Each card is a small set of steps to follow from bottom to top.",
    howToPlay: "Lay out all the food pieces.\nPick an order card.\nStack the pieces on the peg in the order shown.\nServe it, then take the next order.",
    playIdeas: "Beginner: Name each food as you stack it.\nAdvanced: Look at the card once, then build from memory.\nWith a parent: One is the customer, one is the chef.\nChallenge: Draw a new order card and make it.",
    inTheBox: "Wooden bread slices and base with peg\nSandwich filling pieces\nOrder and list picture cards",
    safetyInfo: `Toy food, not for eating. ${SMALL} ${CHECK}`,
    materials: "Wood, painted, with printed cards. Some filling pieces may be fabric",
    faqs: `Can one child play alone? | Yes, the cards work well for solo play.\nDoes it need reading? | No. The cards use pictures.\n${CLEAN}`,
    imageAlt: "Wooden sandwich stacking toy on a peg with its red box and picture order cards",
    seoTitle: "Wooden Sandwich Stacking Game with Cards",
    seoDescription: "Wooden sandwich making set with picture order cards. Pretend play that practises memory and sequencing for 3 years and over.",
    quick: ["Match the order card", "Cook from memory", "Invent a new sandwich"],
  },
  {
    supplierCode: "SNV01253", wholesale: 12000, imageFile: "tb-intellectual-building-blocks-1.jpg", ageSource: "box",
    checkBeforeLive: [BOX_AGE, "Count the blocks and add the number", "Block size: at this price they may be small, so show a hand in a photo"],
    slug: "wooden-building-blocks-tray-set", sku: "LL-136", name: "Wooden Building Blocks in a Tray", cat: "building-blocks",
    price: 29900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["creativity", "problem-solving", "logical-thinking"],
    shortDescription: "Arches, triangles, pillars and planks in red, yellow, blue and natural wood, packed in their own tray. A neat first building set.",
    description:
      "Build a castle, then solve the puzzle of getting every block back into the tray. This compact set has the shapes that matter most: arches for doorways, triangles for roofs and pillars to hold it all up.\n\n" +
      "It is a good size for a small table, a trip to the grandparents or a birthday gift.",
    specs: "Age on the box: 36 months+\nPlay type: Building\nBatteries: Not needed",
    benefits: "Creativity & imagination: The same blocks make a castle today and a train tomorrow.\nProblem solving: Finding what makes a tower steady takes trying and trying again.\nLogical thinking: Packing the tray is a shape puzzle of its own.",
    howToPlay: "Look at how the blocks sit in the tray.\nTake them out and build something small.\nCopy the castle on the box.\nPack the tray again so every block fits.",
    playIdeas: "Beginner: Build a house with a roof.\nAdvanced: Copy the castle on the box.\nWith a parent: Take turns adding one block each.\nChallenge: Refill the tray without looking at the picture.",
    inTheBox: "Wooden building blocks in several shapes\n1 wooden tray",
    safetyInfo: `${SMALL} ${CHECK}`,
    materials: "Wood, part painted",
    faqs: `Is it easy to carry? | Yes, the blocks pack flat into their own tray.\nCan the blocks be combined with other sets? | Yes, any wooden blocks can be used together.\n${CLEAN}`,
    imageAlt: "Box of wooden building blocks showing a tray of blocks and a castle in red, yellow, blue and natural wood",
    seoTitle: "Wooden Building Blocks in a Tray | 3Y+",
    seoDescription: "Compact wooden building block set in a tray with arches, triangles and pillars. A first construction set for 3 years and over.",
    quick: ["Build a house", "Copy the box castle", "Refill the tray"],
  },
  {
    supplierCode: "SNV01106", wholesale: 35000, imageFile: "tb-wooden-assembly-truck-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 3 years+)", "Count the screws and parts", "Which tools are included"],
    slug: "wooden-take-apart-assembly-truck", sku: "LL-138", name: "Wooden Take-Apart Assembly Truck", cat: "stem-science",
    price: 79900, ageMinMonths: 36, ageMaxMonths: 84, skills: ["stem", "fine-motor", "problem-solving"],
    shortDescription: "A chunky red truck held together by big coloured screws. Take it apart, put it back together and drive it away.",
    description:
      "Some children want to know what is inside everything. This truck lets them find out. Big wooden screws in green, yellow, blue and red hold the parts on, ready to be undone and fixed again.\n\n" +
      "When the repairs are finished, it is still a proper truck with wheels and a cab.",
    specs: "Play type: Take apart and vehicle play\nBatteries: Not needed",
    benefits: "STEM & science: They see how a vehicle is held together, one part at a time.\nFine motor & hand-eye coordination: Turning screws builds strength in fingers and wrists.\nProblem solving: Putting it back means remembering what goes where.",
    howToPlay: "Look at the truck together before you start.\nUndo a few screws and take off one part.\nPut the part back before removing the next.\nDrive the finished truck on a test run.",
    playIdeas: "Beginner: Undo and redo one screw.\nAdvanced: Take off a whole side and rebuild it.\nWith a parent: Be the customer with a broken truck.\nChallenge: Give it a new colour pattern using the screws.",
    inTheBox: "Wooden truck with removable screws and parts (as shown in the main photo)",
    safetyInfo: `${SMALL} ${CHECK}`,
    materials: "Wood, painted",
    faqs: `Does it need tools? | Many screws can be turned by hand once loose. Check the box for any tool included.\nIs it for playing or for building? | Both. It is a truck first and a project second.\n${CLEAN}`,
    imageAlt: "Red wooden toy truck with blue wheels and large coloured wooden screws",
    seoTitle: "Wooden Take-Apart Truck Toy | 3 Years+",
    seoDescription: "Wooden assembly truck with big coloured screws to undo and refit. First engineering play for children 3 years and over.",
    quick: ["Undo one screw", "Rebuild a whole side", "Take it for a test drive"],
  },
  {
    supplierCode: "SNV01232", wholesale: 51000, imageFile: "tb-31-nut-combinations-1.jpg", ageSource: "box",
    checkBeforeLive: [BOX_AGE, "What \"31\" on the box counts: pieces or models. We quote only the box name", "Parts against the leaflet"],
    slug: "wooden-nut-bolt-builder-31", sku: "LL-139", name: "Wooden Nut & Bolt Builder: 31 Nut Combinations", cat: "stem-science", featured: true,
    price: 84900, ageMinMonths: 36, ageMaxMonths: 96, skills: ["stem", "problem-solving", "creativity"],
    shortDescription: "Planks, wheels, nuts and bolts that become a plane, a racing car or something nobody has seen before.",
    description:
      "First engineers start here. Wooden bars with holes, chunky bolts, nuts and wheels fit together in many ways, so the plane on the box can turn into a racing car after lunch.\n\n" +
      "Tightening a bolt is satisfying, and seeing a wheel really turn on something they built is even better.",
    specs: "Name on the box: 31 Nut Combinations\nAge on the box: 36 months+\nPlay type: Construction\nBatteries: Not needed",
    benefits: "STEM & science: Wheels, axles and joints make sense when you build them yourself.\nProblem solving: If it wobbles, something needs tightening or moving.\nCreativity & imagination: After the pictures come their own inventions.",
    howToPlay: "Sort the bars, nuts, bolts and wheels.\nJoin two bars with one bolt.\nCopy the plane or car on the box.\nThen change one part and see what happens.",
    playIdeas: "Beginner: Fix a wheel on a bar and spin it.\nAdvanced: Build the plane from the box picture.\nWith a parent: One reads the picture, one builds.\nChallenge: Build a car that rolls the length of the table.",
    inTheBox: "Wooden bars, blocks, wheels, nuts and bolts (as shown on the box)",
    safetyInfo: `${SMALL} ${CHECK}`,
    materials: "Wood, part painted",
    faqs: `How is it different from the 39-piece set? | The parts and models differ. This one is centred on planes and cars.\nCan a 3-year-old do it alone? | They will want help at first. By four or five, many build on their own.\n${CLEAN}`,
    imageAlt: "Blue box of the 31 Nut Combinations wooden construction set showing a plane and cars",
    seoTitle: "Wooden Nut & Bolt Construction Set | 3Y+",
    seoDescription: "Wooden nuts, bolts, bars and wheels for building planes and cars. A hands-on first STEM set for children 3 years and over.",
    quick: ["Spin a wheel on a bolt", "Build the box plane", "Make a car that rolls"],
  },
  {
    supplierCode: "SNV01025", wholesale: 38000, imageFile: "tb-acrobat-balancing-game-1.jpg", ageSource: "box",
    checkBeforeLive: [BOX_AGE, "Count the acrobat pieces", "The box uses a brand name owned by another company. Do not use that word in adverts", "Take a photo of the pieces: the supplier shows only the box"],
    slug: "wooden-acrobat-balancing-game", sku: "LL-140", name: "Wooden Acrobat Balancing & Stacking Game", cat: "puzzles", featured: true,
    price: 74900, ageMinMonths: 36, ageMaxMonths: 120, skills: ["problem-solving", "social-emotional", "fine-motor"],
    shortDescription: "Stack a troupe of little acrobats by their hands and feet, as high as you dare. A steady-hands game for the whole family.",
    description:
      "One acrobat holds up another, who holds up another, and everybody holds their breath. These strongman figures lock and balance in unexpected ways, so no two towers look the same.\n\n" +
      "It works as a quiet solo challenge or a noisy family contest, and grown-ups do not have a big advantage.",
    specs: "Age on the box: 36 months+\nPlayers: 1 or more\nPlay type: Balancing game\nBatteries: Not needed",
    benefits: "Problem solving: Every piece changes the balance, so each move needs a plan.\nSocial & emotional skills: Taking turns and laughing when it falls is part of the game.\nFine motor & hand-eye coordination: Placing a piece without a wobble takes real control.",
    howToPlay: "Stand one acrobat on a flat table.\nTake turns adding one more.\nEach new piece must touch only other acrobats.\nWhoever makes it fall starts the next tower.",
    playIdeas: "Beginner: Balance two acrobats.\nAdvanced: Build three levels high.\nWith a parent: Build one tower as a team.\nChallenge: Use only one hand.",
    inTheBox: "Acrobat balancing pieces (as shown on the box)",
    safetyInfo: `${SMALL} ${CHECK}`,
    materials: "Wood, painted",
    faqs: `How many can play? | Any number, taking turns. It is fun alone too.\nIs it too hard for a 4-year-old? | Start with two or three pieces. The height can grow with them.\n${CLEAN}`,
    imageAlt: "Purple box of a balancing game with illustrated acrobats stacked on each other, marked 36 months plus",
    seoTitle: "Wooden Acrobat Balancing Game for Kids",
    seoDescription: "Stack the acrobats without a wobble. A wooden balancing game for children 3 years and over, and for family game night.",
    quick: ["Balance two acrobats", "Take turns adding one", "Try it one-handed"],
  },
  {
    supplierCode: "SNV01046", wholesale: 25000, imageFile: "tb-letter-peg-board-1.jpg", ageSource: "box",
    checkBeforeLive: [BOX_AGE, "Whether pattern cards are included", "Count the strips"],
    slug: "wooden-letter-shape-peg-board", sku: "LL-141", name: "Wooden Letter & Shape Peg Board", cat: "learning-games", featured: true,
    price: 44900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["language-literacy", "fine-motor", "problem-solving"],
    shortDescription: "Fit coloured strips over nine pegs to make an A, a B, an anchor or anything else. Letters you build before you write.",
    description:
      "Before a child can write an A, it helps to know what an A is made of: two long lines leaning together and a short one across. With this board they find that out with their hands.\n\n" +
      "Straight and curved strips slip over wooden pegs to make letters, shapes and pictures. A wrong strip simply comes off, so there is no rubbing out.",
    specs: "Pegs: 9\nAge on the box: 36 months+\nPlay type: Letters, shapes and patterns\nBatteries: Not needed",
    benefits: "Language & early literacy: Building letters shows how each one is put together.\nFine motor & hand-eye coordination: Fitting a strip over two pegs is precise finger work.\nProblem solving: Choosing the right strip means thinking about length and angle.",
    howToPlay: "Make a simple shape first, such as a square.\nBuild the A from the box picture.\nTrace the finished letter with a finger.\nTry the first letter of your child's name.",
    playIdeas: "Beginner: Lay one strip over two pegs.\nAdvanced: Build the letters in a short word, one at a time.\nWith a parent: Make a letter and let your child name it.\nChallenge: Invent a picture and give it a title.",
    inTheBox: "1 wooden board with 9 pegs\nColoured straight and curved strips",
    safetyInfo: `${SMALL} ${CHECK}`,
    materials: "Wood, painted",
    faqs: `Does it teach writing? | It gets children ready by showing how letters are formed. Pencil practice comes separately.\nCan it make every letter? | The box shows A, B and M among other designs. Curvy letters may need some imagination.\n${CLEAN}`,
    imageAlt: "Box of a wooden peg board set showing the letters A, B and M made from coloured strips",
    seoTitle: "Wooden Letter Building Peg Board | 3Y+",
    seoDescription: "Build letters and shapes with coloured strips on a wooden peg board. Hands-on pre-writing play for children 3 years and over.",
    quick: ["Build a square", "Make the letter A", "Try your own initial"],
  },
  {
    supplierCode: "SNV01005", wholesale: 6000, imageFile: "tb-block-fit-puzzle-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the pack (we used 3 years+)", "Count the pieces", "The supplier's photo has another seller's web address on it. Replace it with your own photo before you go live"],
    slug: "wooden-block-fit-brain-puzzle", sku: "LL-142", name: "Wooden Block-Fit Brain Puzzle", cat: "puzzles",
    price: 19900, ageMinMonths: 36, ageMaxMonths: 120, skills: ["logical-thinking", "problem-solving", "memory-focus"],
    shortDescription: "Tip out the coloured blocks, then try to fit them all back in the tray. Easy to begin and surprisingly hard to finish.",
    description:
      "It looks simple until the last three pieces will not go in. Turn one, swap another, and suddenly the whole tray is full.\n\n" +
      "Younger children enjoy making patterns and pictures with the shapes, while older ones (and parents) take on the full puzzle. There is more than one answer, so it never really runs out.",
    specs: "Play type: Fitting puzzle with a tray\nPlayers: 1 or more\nBatteries: Not needed",
    benefits: "Logical thinking: Children learn to picture a shape turned around before they move it.\nProblem solving: Getting stuck, going back and trying another way is the whole game.\nMemory & concentration: It rewards staying with something a little longer.",
    howToPlay: "Tip the pieces out and mix them.\nStart in one corner of the tray.\nTurn pieces until they sit flat with no gaps.\nTake out a few and try again when you get stuck.",
    playIdeas: "Beginner: Fill just one end of the tray.\nAdvanced: Fit in every piece.\nWith a parent: Take turns placing one piece.\nChallenge: Finish with no two blocks of one colour touching.",
    inTheBox: "1 wooden tray\nColoured wooden puzzle blocks",
    safetyInfo: `${SMALL} ${CHECK}`,
    materials: "Wood, painted",
    faqs: `Is there only one solution? | No, there are many ways to fill the tray.\nWhat age enjoys it most? | From 3 years for making patterns, and from about 5 for the full puzzle.\n${CLEAN}`,
    imageAlt: "Wooden tray puzzle filled with interlocking blocks in many colours, with a few pieces outside",
    seoTitle: "Wooden Block-Fit Brain Puzzle for Kids",
    seoDescription: "Fit every coloured block back in the wooden tray. A brain puzzle with many solutions, for children 3 years and over.",
    quick: ["Fill one end first", "Make a block picture", "Fit in every piece"],
  },
  {
    supplierCode: "SNV01282", wholesale: 12500, imageFile: "tb-busy-book-monkey-bus-1.jpg", ageSource: "box",
    checkBeforeLive: [BOX_AGE, "What the pages do, how many there are, and whether loose pieces are included"],
    slug: "busy-book-monkey-bus", sku: "LL-143", name: "Busy Book: Monkey Bus", cat: "learning-games",
    price: 34900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["memory-focus", "logical-thinking", "language-literacy"],
    shortDescription: "Join the monkeys on their bus ride, one activity page at a time. A quiet-time book for journeys, waiting rooms and restaurants.",
    description:
      "Every parent needs something for the ten minutes before the food arrives. This busy book has ring-bound activity pages with monkeys, cats and a big red bus to look at and talk about.\n\n" +
      "Open one page at a time, and it lasts through many trips.",
    specs: "Binding: Rings\nAge on the box: 3 years+\nPlay type: Quiet activity book\nBatteries: Not needed",
    benefits: "Memory & concentration: One page at a time helps children stay with a task to the end.\nLogical thinking: Looking for what belongs where is early sorting.\nLanguage & early literacy: Busy scenes give you plenty to describe together.",
    howToPlay: "Open one page and look at the picture together.\nShow your child what the page asks for.\nLet them finish it without rushing.\nClose the book and save the next page for later.",
    playIdeas: "Beginner: Name everyone on the cover.\nAdvanced: Finish a page without help.\nWith a parent: Tell the story of the bus ride.\nChallenge: Do a favourite page again, faster.",
    inTheBox: "1 ring-bound busy book",
    safetyInfo: `Any loose pieces are small. ${SMALL} Use together with an adult.`,
    materials: "Printed pages with plastic rings",
    faqs: "Is it a wooden toy? | No, it is a printed activity book.\nIs it good for travel? | Yes. It is flat, quiet and easy to pack.\nHow do I clean it? | Wipe with a dry or barely damp cloth.",
    imageAlt: "Busy Book cover with monkeys and cats around a red bus, marked 3 years plus",
    seoTitle: "Busy Book Monkey Bus | Quiet Book 3Y+",
    seoDescription: "Ring-bound busy book with a monkey bus theme for children 3 years and over. A quiet activity for travel and waiting times.",
    quick: ["Name everyone you see", "Finish one page", "Tell the bus story"],
  },
  {
    supplierCode: "SNV01279", wholesale: 12500, imageFile: "tb-busy-book-dino-egg-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the pack (we used 3 years+, like the other busy books)", "What the pages do, how many there are, and whether loose pieces are included"],
    slug: "busy-book-dino-egg-matching", sku: "LL-144", name: "Busy Book: Dino Egg Matching", cat: "learning-games",
    price: 34900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["memory-focus", "logical-thinking", "fine-motor"],
    shortDescription: "Dinosaurs, eggs and matching pages in one ring-bound book. A roaring good quiet activity for little dino fans.",
    description:
      "Which one goes with which? This dinosaur busy book is built around pairing, so children look closely, compare and find the match.\n\n" +
      "It is made for calm moments: the car, the clinic or the half hour before dinner.",
    specs: "Binding: Rings\nPlay type: Pairing game book\nBatteries: Not needed",
    benefits: "Memory & concentration: Looking for a match teaches children to hold a picture in mind.\nLogical thinking: Same or different? Every page asks them to compare.\nFine motor & hand-eye coordination: Turning ring-bound pages and placing matches keeps fingers busy.",
    howToPlay: "Open one page and name the dinosaurs.\nAsk which two belong together.\nLet your child check by looking closely.\nMove to a new page when they are ready.",
    playIdeas: "Beginner: Find one matching pair.\nAdvanced: Finish a whole page alone.\nWith a parent: Take turns finding a match.\nChallenge: Look for ten seconds, then name the pairs from memory.",
    inTheBox: "1 ring-bound busy book",
    safetyInfo: `Any loose pieces are small. ${SMALL} Use together with an adult.`,
    materials: "Printed pages with plastic rings",
    faqs: "Is it a wooden toy? | No, it is a printed activity book.\nHow is it different from the pen control dinosaur book? | That one is for tracing. This one is about matching pairs.\nHow do I clean it? | Wipe with a dry or barely damp cloth.",
    imageAlt: "Busy Book cover with colourful dinosaurs and patterned eggs, labelled pairing gameplay",
    seoTitle: "Dinosaur Busy Book: Egg Matching Game",
    seoDescription: "Ring-bound dinosaur busy book with pairing pages for children 3 years and over. Quiet matching play for home and travel.",
    quick: ["Find one pair", "Finish a page alone", "Match from memory"],
  },
  {
    supplierCode: "SNV01214", wholesale: 52000, imageFile: "tb-switch-busy-board-1.jpg", ageSource: "box",
    checkBeforeLive: [BOX_AGE, "Battery type and whether it is included. The battery cover must be closed with a screw", "Every switch, light and the key", "No sharp edges on the plug or key"],
    slug: "wooden-led-switch-busy-board", sku: "LL-145", name: "Wooden Light & Switch Busy Board", cat: "stem-science", featured: true,
    price: 89900, ageMinMonths: 36, ageMaxMonths: 72, skills: ["stem", "fine-motor", "problem-solving"],
    shortDescription: "Flip a switch, press a button, turn the key and watch a light come on. All the things they love to press, in one board of their own.",
    description:
      "If your child goes straight for every switch in the house, this board is for them. Different switches, buttons, a key and a plug each control a small coloured light.\n\n" +
      "Every press gives a clear answer straight away, so children start to work out which control does what. It is a gentle first look at how circuits behave.",
    specs: "Age on the box: 36 months+\nPlay type: Switches and lights\nPower: Battery (see the box)",
    benefits: "STEM & science: On, off and connected are the first ideas behind electricity.\nFine motor & hand-eye coordination: Flipping, pressing, twisting and plugging each use the hand differently.\nProblem solving: Finding which switch lights which lamp is a small experiment.",
    howToPlay: "Turn the board on together.\nTry one switch and look for its light.\nPlug in the lead and turn the key.\nAsk your child to light just one colour.",
    playIdeas: "Beginner: Press a button and find its light.\nAdvanced: Turn on every light, then turn them off in the same order.\nWith a parent: Call out a colour for your child to light.\nChallenge: Pretend it is a spaceship and run the launch checklist.",
    inTheBox: "1 wooden busy board with switches and lights\nPlug lead and key (as shown)",
    safetyInfo: `Contains a battery. An adult must change it, and the cover must be screwed shut. If a battery is swallowed, get medical help at once. ${SMALL} Never let children try this with real sockets.`,
    materials: "Wood with electrical switches and lights",
    faqs: "Does it plug into the wall? | No. It runs on a battery and the plug fits only the board.\nWill it make my child play with real switches? | Tell them this board is theirs and real sockets are for grown-ups. Keep sockets covered.\nHow do I clean it? | Turn it off and wipe with a dry cloth.",
    imageAlt: "Wooden busy board with switches, buttons, coloured lights, a key and a blue plug lead beside its box",
    seoTitle: "Wooden LED Switch Busy Board | 3 Years+",
    seoDescription: "Wooden busy board with real switches, buttons, a key and lights. Safe pretend controls for curious children 3 years and over.",
    quick: ["Find each switch's light", "Light just one colour", "Launch a spaceship"],
  },
  {
    supplierCode: "SNV01026", wholesale: 75000, imageFile: "tb-mini-magnetic-tiles-40-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Age mark on the box (we used 3 years+ because it has magnets)", "Count: the catalogue says 40 pieces", "Every tile must be fully sealed: no cracks and no loose magnets", "Plastic, not wood: keep that clear in any advert"],
    slug: "mini-magnetic-tiles-40-pcs", sku: "LL-146", name: "Mini Magnetic Tiles (40 pcs)", cat: "building-blocks", featured: true,
    price: 119900, ageMinMonths: 36, ageMaxMonths: 120, skills: ["stem", "creativity", "problem-solving"],
    shortDescription: "Forty see-through tiles that snap together at the edges. Build flat patterns, then lift them into houses, rockets and castles.",
    description:
      "Put two tiles near each other and they click. From there it is a short step to a cube, a house and a rocket that glows when light shines through it.\n\n" +
      "These are the mini size, easy for small hands and small tables. They are plastic, not wood, and sit nicely beside wooden blocks.",
    specs: "Pieces: 40 (from the supplier's catalogue)\nMaterial: Plastic with magnets inside\nPlay type: Magnetic building\nBatteries: Not needed",
    benefits: "STEM & science: Magnets, shapes and structures are explored by hand.\nCreativity & imagination: Colour and light make every build look different.\nProblem solving: Flat shapes that fold into 3D take planning ahead.",
    howToPlay: "Lay tiles flat and let the edges find each other.\nMake a square of four.\nPull the sides up to form a box.\nAdd triangles for a roof.",
    playIdeas: "Beginner: Make a flat pattern.\nAdvanced: Build a cube with a pointed roof.\nWith a parent: Copy each other's design.\nChallenge: Build a tower by a window and look at the colours.",
    inTheBox: "40 mini magnetic tiles in squares and triangles\nStorage case (as shown)",
    safetyInfo: `Contains magnets. Stop using a tile that is cracked. If magnets are swallowed, get medical help at once. ${SMALL}`,
    materials: "Plastic with magnets inside",
    faqs: "Are they full size? | No, these are mini tiles. The case in the photo shows a tile of about 3.75 cm.\nDo they work with other brands? | They may, but sizes differ between brands, so do not rely on it.\nHow do I clean them? | Wipe with a dry or slightly damp cloth. Do not put them in water.",
    imageAlt: "Red, yellow, green and blue transparent magnetic tiles built into a castle on a white case",
    seoTitle: "Mini Magnetic Tiles for Kids, 40 Pieces",
    seoDescription: "Set of 40 mini magnetic tiles in clear colours for building houses, rockets and castles. For children 3 years and over.",
    quick: ["Make a flat pattern", "Lift it into a box", "Shine light through it"],
  },
  {
    supplierCode: "SNV01009", wholesale: 4200, imageFile: "tb-kids-photo-frame-1.jpg", ageSource: "ours",
    checkBeforeLive: ["Photo size it holds", "Whether the front is glass or plastic", "Which designs you receive"],
    slug: "wooden-kids-photo-frame-animal", sku: "LL-147", name: "Wooden Kids' Photo Frame with Animal Design", cat: "pretend-play",
    price: 14900, ageMinMonths: 36, ageMaxMonths: null, skills: ["creativity", "social-emotional"],
    shortDescription: "A wavy, colourful frame with a giraffe, ladybird, octopus or sunshine on the corner. For a drawing or a favourite photo.",
    description:
      "Put a child's own drawing in a frame and watch how proud they are. These cheerful wooden frames come in mixed designs, each with a friendly character on the corner.\n\n" +
      "They brighten a bedroom shelf and make an easy return gift that does not get forgotten.",
    specs: "Sold as: 1 frame, design may vary\nUse: Room decor and gifting",
    benefits: "Creativity & imagination: Framing their own art tells children that it matters.\nSocial & emotional skills: Family photos start conversations about people they love.",
    howToPlay: "Choose a photo or draw a small picture.\nHelp your child place it in the frame.\nPick a shelf for it together.\nChange the picture every month.",
    playIdeas: "Beginner: Choose a favourite photo.\nAdvanced: Draw a picture to fit the frame.\nWith a parent: Tell the story behind the photo.\nChallenge: Make a new picture for each season.",
    inTheBox: "1 wooden photo frame (design and colour may vary)",
    safetyInfo: `A decoration, not a toy for babies. An adult should put in the photo. ${SMALL}`,
    materials: "Wood, painted",
    faqs: `Can I choose the design? | Designs are mixed. The photo shows examples.\nIs it a good return gift? | Yes, add a photo from the party for a lovely thank-you.\n${CLEAN}`,
    imageAlt: "Six colourful wooden kids' photo frames with flower, ladybird, octopus, giraffe and sun designs",
    seoTitle: "Wooden Kids' Photo Frame | Return Gift",
    seoDescription: "Colourful wooden photo frame for children's rooms with a cheerful animal or sunshine design. A sweet return gift.",
    quick: ["Frame their drawing", "Change it monthly", "Tell the photo's story"],
  },
];

/**
 * First prices (paise) of listings that may already be in the store. The importer lowers a price only while it still equals the old one here,
 * so a price you changed yourself is never touched.
 */
export const OLD_PRICES: Record<string, number> = {
  SNV01067: 69900,
  SNV01232: 114900,
  SNV01094: 99900,
  SNV01028: 74900,
  SNV01046: 59900,
  SNV01120: 79900,
  SNV01214: 114900,
  SNV01026: 159900,
  SNV01025: 84900,
  SNV01218: 84900,
  SNV01236: 74900,
  SNV01216: 124900,
  "LL-B01": 159900,
  "LL-B02": 219900,
  "LL-B03": 249900,
};

// ------------------------------------------------------------------ the three age bundles

const byCode = new Map<string, Curated>([...CURATED, ...TOYS].map((t) => [t.supplierCode, t]));
const toy = (code: string): Curated => {
  const t = byCode.get(code);
  if (!t) throw new Error(`Bundle toy ${code} has no listing.`);
  return t;
};
export const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;

export type Bundle = Toy & { includes: string[]; ageShelf: string };
type Draft = Omit<Bundle, "supplierCode" | "wholesale" | "ageSource" | "cat" | "specs">;

/** Cost and "bought one by one" are added up from the toys themselves, so they can never disagree with the listings. */
export const singlesTotal = (b: { includes: string[] }) => b.includes.reduce((s, c) => s + toy(c).price, 0);
const bundle = (d: Draft): Bundle => ({
  ...d, cat: "gift-bundles", ageSource: "ours", supplierCode: d.includes.join("+"), wholesale: d.includes.reduce((s, c) => s + toy(c).wholesale, 0),
  specs: `Toys in the bundle: ${d.includes.length}\nBought one by one: ${rupees(singlesTotal(d))} at our prices\nBundle price: ${rupees(d.price)}, you save ${rupees(singlesTotal(d) - d.price)}\nBatteries: Not needed`,
});

export const BUNDLES: Bundle[] = [
  bundle({
    includes: ["SNV01218", "SNV01296", "SNV01298", "SNV01115", "SNV01156"], ageShelf: "0-2-years",
    imageFile: "tb-bundle-0-2-1.jpg",
    checkBeforeLive: ["Do every check on the five toys first", "Pull test each toy: wheels, cords, face disc and beads must stay on", "The visual cards in the photo are the 12-24 months set. Order that set for this bundle", "One stock number covers the whole bundle: lower it if you sell the toys separately"],
    slug: "first-toys-bundle-0-2-years", sku: "LL-B01", name: "First Toys Gift Bundle: 5 Toys (Up to 2 Years)", featured: true,
    price: 149900, ageMinMonths: 12, ageMaxMonths: 24, skills: ["fine-motor", "memory-focus", "language-literacy"],
    shortDescription: "Five first toys for the shake, push, stack and point stage: a bead maze, two roll-along friends, a shaker and picture cards.",
    description:
      "Choosing first toys is hard when every shelf promises something. We put together five that each do one simple job well, so there is something to shake, something to push, something to stack and something to talk about.\n\n" +
      "The shaker can come out first, from around 6 months. The other four are for the first birthday onwards, which makes the bundle a ready-made first birthday present. Bring the toys out one or two at a time, and swap them every week or so to keep them fresh.",
    benefits:
      "Fine motor & hand-eye coordination: Sliding beads, stacking rings and rolling toys give small hands lots of different practice.\n" +
      "Memory & concentration: The same shake, the same sound: repeating is how little ones learn.\n" +
      "Language & early literacy: Picture cards, a lion and a bug give you plenty to name together.",
    howToPlay: "From 6 months: offer only the shaker.\nFrom 12 months: add the bead maze and the picture cards.\nWhen your child is walking: bring out the ladybug and the lion.\nKeep two toys out and swap them each week.",
    playIdeas: "Beginner: Shake, stop and shake again.\nAdvanced: Stack the rings from biggest to smallest.\nWith a parent: Name three picture cards at breakfast.\nChallenge: Pull the ladybug around the table.",
    inTheBox: "Wooden Bead Maze & Rainbow Stacking Tower\nWooden Ladybug Push & Pull Toy\nBaby Visual Cards (12–24 months)\nWooden Mini Lion Roll-Along\nWooden Cat Shaker Rattle",
    safetyInfo: `For play with an adult close by. Only the shaker is meant for babies under 12 months: put the other four toys away until the first birthday. The ladybug and lion have cords, so keep them away from the neck and never leave a child alone with them. ${CHECK}`,
    materials: "Four wooden toys and one set of printed cards",
    faqs: "Can I give this to a newborn? | It works as a gift to grow into. The shaker is for about 6 months, and the other toys are for 12 months onwards.\nIs everything wooden? | Four toys are wooden. The picture cards are printed card.\nCan you add a gift message? | Yes, free. Tick the gift box at checkout and write your message. We put it in the parcel on a card.\nCan I swap a toy? | Message us on WhatsApp before ordering and we will tell you what is possible.\nHow do I clean the toys? | Wipe the wooden toys with a slightly damp cloth and let them air-dry. Keep the cards dry.",
    imageAlt: "First toys bundle with a bead maze, ladybug pull toy, lion on wheels, cat shaker and baby visual cards",
    seoTitle: "Baby Gift Bundle Up to 2 Years | 5 Toys",
    seoDescription: "Five first toys in one bundle for babies and toddlers: bead maze, pull toys, shaker and picture cards. A ready first birthday gift.",
    quick: ["6 months: shake and listen", "12 months: slide, stack and name", "Walking: push and pull along"],
  }),
  bundle({
    includes: ["SNV01074", "SNV01059", "SNV01236", "SNV01263"], ageShelf: "2-4-years",
    imageFile: "tb-bundle-2-4-1.jpg",
    checkBeforeLive: ["Do every check on the four toys first", "TAKE OUT the two small balls from the rainbow set before packing", "Smallest block and baby doll: if either fits inside a 32 mm wide tube, change this bundle to 3 years+", "One stock number covers the whole bundle: lower it if you sell the toys separately"],
    slug: "little-explorer-bundle-2-4-years", sku: "LL-B02", name: "Little Explorer Gift Bundle: 4 Wooden Toys (2–4 Years)", featured: true,
    price: 199900, ageMinMonths: 24, ageMaxMonths: 48, skills: ["creativity", "fine-motor", "social-emotional"],
    shortDescription: "Blocks in a cart, a rainbow to stack, a family of dolls and a guitar xylophone. Four wooden toys that all play together.",
    description:
      "Between two and four, play grows from stacking into storytelling. These four toys grow with it, because each one gives the others something to do: the blocks become a house, the arches a bridge, the family moves in and the xylophone plays at the party.\n\n" +
      "That means more ideas from fewer toys, and no batteries, screens or right answers. It is an easy choice for a second or third birthday.",
    benefits:
      "Creativity & imagination: Blocks, arches and dolls turn into a new story each day.\n" +
      "Fine motor & hand-eye coordination: Stacking, balancing and tapping notes all need careful hands.\n" +
      "Social & emotional skills: Playing family gives children words for feelings and everyday life.",
    howToPlay: "Start with the blocks and cart on the first day.\nAdd the rainbow arches as tunnels and bridges.\nBring in the doll family and give them a home.\nFinish with a song on the xylophone.",
    playIdeas: "Beginner: Stack three blocks and knock them down.\nAdvanced: Build the family a house with an arch for a door.\nWith a parent: Play three notes and let your child copy.\nChallenge: Pull the cart under a bridge without touching it.",
    inTheBox: "Wooden Shape Blocks with Pull-Along Cart\nWooden Rainbow Stacking Arches (without the small balls)\n8-Note Wooden Guitar Xylophone with Mallets\nWooden Family Peg Dolls (Set of 4)",
    safetyInfo: `Suggested from 2 years, with an adult close by. The rainbow is packed without its small balls in this bundle. The cart has a cord: keep it away from the neck. If your child still puts toys in their mouth, keep the smallest doll and blocks for later. ${CHECK}`,
    materials: "Wood, painted. The xylophone and cart also have metal parts",
    faqs: "Why does the rainbow come without balls? | The balls in the regular set are small, so we leave them out for 2-year-olds.\nIs it good for brothers and sisters to share? | Yes. There is enough for two children to play side by side.\nCan you add a gift message? | Yes, free. Tick the gift box at checkout and write your message. We put it in the parcel on a card.\nCan I swap a toy? | Message us on WhatsApp before ordering and we will tell you what is possible.\nHow do I clean the toys? | Wipe with a slightly damp cloth and let them air-dry. Do not soak wooden pieces.",
    imageAlt: "Little Explorer bundle with a cart of wooden blocks, rainbow arches, guitar xylophone and four family peg dolls",
    seoTitle: "Wooden Toy Gift Bundle for 2–4 Year Olds",
    seoDescription: "Birthday gift bundle of four wooden toys for ages 2 to 4: block cart, rainbow stacker, xylophone and family dolls. For open-ended play.",
    quick: ["Build a house with blocks", "Add a rainbow bridge", "Play a song for the family"],
  }),
  bundle({
    includes: ["SNV01232", "SNV01025", "SNV01046", "SNV01005", "SNV01282"], ageShelf: "4-6-years",
    imageFile: "tb-bundle-4-6-1.jpg",
    checkBeforeLive: ["Do every check on the five toys first", "Not for homes where a child under 3 can reach the pieces: keep the warning in the listing", "One stock number covers the whole bundle: lower it if you sell the toys separately"],
    slug: "big-thinker-bundle-4-6-years", sku: "LL-B03", name: "Big Thinker Gift Bundle: 5 Learning Toys (4–6 Years)", featured: true,
    price: 219900, ageMinMonths: 48, ageMaxMonths: 72, skills: ["problem-solving", "stem", "language-literacy"],
    shortDescription: "Build it, balance it, spell it, solve it. Five toys for children who have started asking how and why.",
    description:
      "Four to six is the age of big questions. This bundle gives those questions somewhere to go: nuts and bolts for the builder, letters for the new reader, a brain puzzle for the patient one, a balancing game for the whole family and a busy book for the journey.\n\n" +
      "Each toy starts easy and gets harder, so your child can win early and then stretch. Play the first round together, and many children will carry on by themselves.",
    benefits:
      "Problem solving: Four of the five toys have a clear goal and more than one way to get there.\n" +
      "STEM & science: Nuts, bolts, wheels and balance are engineering you can hold.\n" +
      "Language & early literacy: Building letters from strips shows how they are made before the pencil comes out.",
    howToPlay: "Begin with the letter board and make your child's initial.\nBuild one model from the nut and bolt box.\nLeave the block puzzle on a table to come back to.\nKeep the balancing game for family time and the busy book for travel.",
    playIdeas: "Beginner: Balance two acrobats.\nAdvanced: Fit every block back into the tray.\nWith a parent: Build a tower together, one piece each.\nChallenge: Build a car that rolls the length of the table.",
    inTheBox: "Wooden Nut & Bolt Builder: 31 Nut Combinations\nWooden Acrobat Balancing & Stacking Game\nWooden Letter & Shape Peg Board\nWooden Block-Fit Brain Puzzle\nBusy Book: Monkey Bus",
    safetyInfo: `Best from 4 years. ${SMALL} Keep the pieces away from younger brothers and sisters. ${CHECK}`,
    materials: "Four wooden toys and one printed activity book",
    faqs: "My child is 3. Is it too early? | The boxes that show an age say 3 years+, but most children enjoy this mix more from 4.\nIs everything wooden? | Four toys are wooden. The busy book is printed.\nCan you add a gift message? | Yes, free. Tick the gift box at checkout and write your message. We put it in the parcel on a card.\nWill it get my child ready for school? | No toy can promise that. These give good practice in letters, planning and sticking with a task.\nHow do I clean the toys? | Wipe with a slightly damp cloth and let them air-dry. Keep the book dry.",
    imageAlt: "Big Thinker bundle with a nut and bolt set, balancing game, letter peg board, block puzzle and busy book",
    seoTitle: "Learning Toy Gift Bundle, 4–6 Years",
    seoDescription: "Birthday gift bundle of five learning toys for ages 4 to 6: construction, letters, a brain puzzle, a balancing game and a busy book.",
    quick: ["Build a car that rolls", "Make your own initial", "Solve the block puzzle"],
  }),
];
