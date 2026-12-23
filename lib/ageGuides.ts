/**
 * Buying guides for one exact age (/toys-for/3-year-olds). Parents search by their child's age, and each page answers that search with
 * general play advice plus the toys whose recommended age really includes that child. Edit the wording here.
 * Keep it modest: children develop at different speeds, and toys support skills, they do not guarantee them.
 */
export type AgeGuide = {
  slug: string; years: number; group: string; title: string; seoTitle: string; seoDescription: string; intro: string;
  learning: string[]; play: { title: string; text: string }[]; lookFor: string[]; safety: string[]; faqs: { q: string; a: string }[];
};

export const AGE_GUIDES: AgeGuide[] = [
  {
    slug: "2-year-olds", years: 2, group: "2-4-years", title: "Educational toys for 2-year-olds",
    seoTitle: "Educational toys for 2-year-olds: what to buy and why",
    seoDescription: "How 2-year-olds learn through play, what to look for in a toy, safety checks for toddlers, and toys whose recommended age includes 2.",
    intro: "Two-year-olds want to do things themselves, over and over. The best toys at this age have one clear action, big sturdy pieces and a result they can see straight away.",
    learning: [
      "At two, play is mostly doing: pushing, pulling, posting, stacking and knocking down. Repeating the same action many times is how a toddler gets good at it, so a toy that looks simple to you can hold their attention for weeks.",
      "Many two-year-olds are also collecting new words quickly and copying what the grown-ups around them do. A toy gives you both something to name and talk about.",
    ],
    play: [
      { title: "Stacking and sorting", text: "Rings, cups and chunky shapes let them compare sizes and practise letting go in the right place." },
      { title: "Moving beads and pieces", text: "Bead mazes and pull-out pieces need a careful grip, and nothing has to be put back in a set order." },
      { title: "Making sounds", text: "Tapping a xylophone or drum shows them that what they do makes something happen." },
      { title: "Copying real life", text: "Pretend cooking, fixing and shopping give them words for what they see at home." },
    ],
    lookFor: ["One clear thing to do", "Pieces too large to fit in the mouth", "Smooth edges and a surface you can wipe", "Something they can manage without your help"],
    safety: ["Many two-year-olds still put things in their mouths. Skip any toy marked 3+ because of small parts, even if your child seems ready for it.", "Avoid loose magnets, button batteries and long cords.", "Stay close while they play, and put a toy away if a piece cracks or comes loose."],
    faqs: [
      { q: "Can I give a 3+ toy to a 2-year-old?", a: "Wait. A 3+ mark is often there because of small parts that a younger child could choke on, not because the toy is difficult." },
      { q: "How many toys does a 2-year-old need?", a: "Fewer than you might think. Three or four within reach, swapped every week or two, usually get more play than a full shelf." },
      { q: "My child loses interest quickly. Is that normal?", a: "Yes. A few minutes at a time is common at this age. Put the toy away and bring it back another day." },
    ],
  },
  {
    slug: "3-year-olds", years: 3, group: "2-4-years", title: "Best educational toys for 3-year-olds",
    seoTitle: "Best educational toys for 3-year-olds: a parent's guide",
    seoDescription: "What 3-year-olds enjoy learning, which kinds of toys suit them, safety checks, common questions, and toys chosen for age 3 and up.",
    intro: "Three is a big step: puzzles, first building sets and pretend play all open up. Look for toys that can be played in more than one way, so they still work at four and five.",
    learning: [
      "Three-year-olds often start to plan what they do. They build a tower because they want a tower, sort by colour because it pleases them, and tell a story while they do it.",
      "They can usually follow one or two simple steps, and they like to show you the result. Toys with a clear picture to copy, and freedom to ignore it, suit them well.",
    ],
    play: [
      { title: "First building sets", text: "Blocks, and large nuts and bolts, let them test what stays up and what falls." },
      { title: "Matching and patterns", text: "Colour sorting and picture cards turn “same” and “different” into a game." },
      { title: "Threading and lacing", text: "Slow, two-handed work that gets fingers ready for holding a pencil." },
      { title: "Pretend play", text: "A tool box or a basket of play food starts conversations and stories." },
    ],
    lookFor: ["An easy way to start and a harder way to continue", "More than one right way to play", "Pictures or cards to copy", "Pieces that suit small hands"],
    safety: ["Read the age mark on the box. If your child still puts things in their mouth, wait with small parts even after their third birthday.", "Keep toys for older brothers and sisters on a higher shelf.", "Threading laces are for play at a table with you nearby, never around the neck."],
    faqs: [
      { q: "What should I buy a 3-year-old as a birthday present?", a: "A building or pretend-play set is a safe choice, because it works alone, with friends and with a parent. If you don't know what they already have, choose something open-ended." },
      { q: "Do 3-year-olds need learning toys to be ready for school?", a: "No toy is needed to be ready for school. Talking, reading together and playing every day do the most. Toys give you good reasons to do those things." },
      { q: "Should my child already know colours and numbers?", a: "Children learn these at different times. Name them as you play and leave out the testing. If you are worried about your child's development, talk to your paediatrician." },
    ],
  },
  {
    slug: "4-year-olds", years: 4, group: "4-6-years", title: "Learning toys for 4-year-olds",
    seoTitle: "Learning toys for 4-year-olds that get them thinking",
    seoDescription: "Toys that get 4-year-olds counting, planning and building, how to choose the right level of challenge, safety checks and common questions.",
    intro: "Four-year-olds ask why, make up rules and like a small challenge. Puzzles, counting sets and bigger building projects give all that thinking somewhere to go.",
    learning: [
      "At four, many children enjoy working something out: which piece fits, how many are left, what comes next in the pattern. Getting it wrong and trying again is part of the fun when the steps are small.",
      "Play also becomes more social. Taking turns, making up rules and playing a role with a friend are all practice for getting along with others.",
    ],
    play: [
      { title: "Counting you can hold", text: "Beads and number cards show that “five” is a real amount, not just a word." },
      { title: "Patterns and puzzles", text: "Copy a design first, then invent one for somebody else to solve." },
      { title: "Bigger building projects", text: "A town, a car or a robot takes planning and gives them something to be proud of." },
      { title: "Pen control", text: "Wipe-clean tracing lets them practise lines and curves with no fear of mistakes." },
    ],
    lookFor: ["Challenge cards or levels that go up slowly", "Short rounds that finish before patience does", "Room for two children to play", "Pieces that stay useful for a year or more"],
    safety: ["Check the box for small parts if a younger brother or sister shares the room.", "Magnets and button batteries must be sealed inside the toy.", "Count the small pieces back into the box together. It is good practice too."],
    faqs: [
      { q: "Do some toys help brain development more than others?", a: "No single toy builds a brain. Toys that make a child think, move and talk give more practice than toys that do the work for them. Playing together matters more than the label on the box." },
      { q: "How do I know if a toy is too hard?", a: "If your child needs you for every step, put it away for a month or two. If they need you only to get started, it is about right." },
      { q: "Is it too early for maths toys?", a: "Not if it stays a game. Counting beads and sorting colours are enough. Written sums can wait." },
    ],
  },
  {
    slug: "6-year-olds", years: 6, group: "6-8-years", title: "STEM and learning toys for 6-year-olds",
    seoTitle: "STEM toys for 6-year-olds: building, maths and logic",
    seoDescription: "Construction, number and logic toys that suit 6-year-olds, how to pick the right level, safety checks, and toys chosen for age 6.",
    intro: "Six-year-olds can follow real rules and stay with a project. This is a good age for construction sets, number games and first logic puzzles.",
    learning: [
      "STEM stands for science, technology, engineering and maths. For a six-year-old that mostly means building something, seeing it fail and working out why.",
      "Many children this age are learning to read and add at school. Games that use those skills for a reason, such as winning, feel very different from homework.",
    ],
    play: [
      { title: "Construction with a goal", text: "Build a car that rolls or a bridge that holds, then change one thing and test it again." },
      { title: "Number games", text: "Dice games get them adding again and again without a worksheet." },
      { title: "Logic puzzles", text: "Colour sudoku and pattern puzzles teach them to rule things out." },
      { title: "Word games", text: "Spelling and crossword boards suit children who have just found out they can read." },
    ],
    lookFor: ["Rules a child can explain back to you", "Rounds of ten to twenty minutes", "Something to build or solve in more than one way", "Fun for a parent too"],
    safety: ["Small parts and dice are fine for most six-year-olds, but keep them away from children under 3.", "Read the instructions together the first time.", "Check any battery cover is screwed shut."],
    faqs: [
      { q: "Are STEM toys only for children who like science?", a: "No. A child who likes drawing may enjoy patterns, and one who likes stories may enjoy building a town. Start from what they already do." },
      { q: "What helps with times tables?", a: "Seeing them. A multiplication board shows that 3 × 4 is three rows of four, which gives the numbers a picture to remember." },
      { q: "Can a 6-year-old play these alone?", a: "Many can once they know the rules. Play the first two or three rounds together." },
    ],
  },
  {
    slug: "8-year-olds", years: 8, group: "8-plus-years", title: "Educational games for 8-year-olds",
    seoTitle: "Educational games for 8-year-olds they will really play",
    seoDescription: "Strategy, number and word games that suit 8-year-olds, how to choose one they will keep playing, and games chosen for age 8.",
    intro: "Eight-year-olds can spot a babyish toy from across the room. Choose games with real decisions, where they have a fair chance of beating you.",
    learning: [
      "By eight, many children can hold a few steps in mind, plan ahead and change the plan when it goes wrong. Strategy games and tougher puzzles use exactly that.",
      "They also care about fairness and friends. A game with clear rules gives them a way to compete, lose and play again.",
    ],
    play: [
      { title: "Strategy with numbers", text: "Games like Shut the Box mix luck with choices, so every round is different." },
      { title: "Logic grids", text: "Sudoku starts easy and becomes properly hard. One board can last for years." },
      { title: "Word building", text: "Crossword games reward reading and spelling without a test at the end." },
      { title: "Quick recall", text: "A tables board or a timed round makes practice feel like a personal best." },
    ],
    lookFor: ["Choices that matter, not only luck", "Levels that keep getting harder", "Two or more players", "A look that does not feel made for little ones"],
    safety: ["Keep dice, pegs and letter tiles away from younger brothers and sisters.", "Check the lower age on the box as well as the upper one."],
    faqs: [
      { q: "How do I get an 8-year-old away from a screen?", a: "Play the first round yourself. A game that is already open on the table with someone waiting gets a yes far more often than one on a shelf." },
      { q: "What makes a good gift for an 8-year-old?", a: "Something that works on the same day with the people in the room. A family game is safer than a kit that needs a free weekend." },
      { q: "Are wooden games too young for them?", a: "Not when the game itself is a challenge. Look at the rules, not the material." },
    ],
  },
];

export const ageGuideBySlug = (slug: string) => AGE_GUIDES.find((g) => g.slug === slug);
