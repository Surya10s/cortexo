/**
 * Longer, parent-friendly copy for the category pages (shown above the products and used for the meta description).
 * Written to explain, not to stuff keywords. A category's own description in the admin is used instead when it is
 * longer than this one, so you stay in control. Categories without an entry here fall back to their admin description.
 */
export const CATEGORY_COPY: Record<string, { intro: string; lookFor: string[] }> = {
  puzzles: {
    intro:
      "Puzzles and brain games give children a clear goal and the satisfaction of reaching it themselves. From chunky first puzzles to sudoku and pattern challenges, they practise spatial thinking, patience and the habit of trying another way when something does not fit.",
    lookFor: ["A difficulty that matches your child today, with room to grow", "Pieces that are easy for small hands to pick up and turn", "Pattern cards or levels that make the next challenge clear"],
  },
  "building-blocks": {
    intro:
      "Blocks and construction sets are open-ended: there is no single right answer, so children plan, test, topple and rebuild. Along the way they learn about balance and structure, and the towns, towers and machines they build become the setting for their own stories.",
    lookFor: ["Enough pieces for a real build, not just a model to copy", "Shapes that stack and connect in more than one way", "Parts sized for your child's age (no small parts for under-3s)"],
  },
  montessori: {
    intro:
      "Montessori-inspired toys are simple by design. Each one focuses on a single skill, often corrects itself (a piece only fits one way), and invites a child to repeat it until it feels easy. That quiet repetition is how concentration and independence grow.",
    lookFor: ["One clear purpose per toy", "Natural, hands-on materials", "Self-correcting designs that let children spot and fix mistakes"],
  },
  "stem-science": {
    intro:
      "STEM toys turn curiosity into hands-on investigation. Building with nuts and bolts, testing what balances or rolls, and following a model then changing it, children learn how things work by trying them, which is the heart of science and engineering.",
    lookFor: ["A real build or experiment, not just something to watch", "Room to change one thing and see what happens", "Clear guidance on small parts and adult supervision"],
  },
  "learning-games": {
    intro:
      "Letter, number and learning games make early literacy and maths something children can touch, count and play together. Spelling puzzles, counting sets and family games practise real school skills in short, enjoyable rounds that do not feel like homework.",
    lookFor: ["Games that can be played with a parent or sibling", "Self-checking answers so children can practise alone", "A clear skill focus: letters, counting, times tables or spelling"],
  },
  "pretend-play": {
    intro:
      "Pretend play is where children try out the grown-up world: cooking, fixing, shopping and making music. Role-play sets and creative toys grow vocabulary and imagination, and they are wonderful for playing together and taking turns.",
    lookFor: ["Realistic props that invite storytelling", "Sets that work for one child or a group", "Sturdy pieces that survive enthusiastic play"],
  },
};
