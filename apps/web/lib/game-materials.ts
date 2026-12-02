type Copy = { en: string; th: string }
type MaterialFile = { href: string; label: Copy }
type RuleSection = { heading: Copy; text: Copy }
export type GameMaterials = {
  pdf?: MaterialFile
  sections?: RuleSection[]
  gallery?: MaterialFile[]
  printFiles?: MaterialFile[]
}
const copy = (en: string, th: string): Copy => ({ en, th })
const rule = (en: string, th: string, body: string, translation: string): RuleSection =>
  ({ heading: copy(en, th), text: copy(body, translation) })

export const materials: Partial<Record<string, GameMaterials>> = {
  "tangmo-tangmo-tangmo": {
    pdf: { href: "/materials/tangmo-tangmo-tangmo/rules-th.pdf", label: copy("Illustrated Thai rulebook (PDF)", "คู่มือการเล่นฉบับภาพประกอบ (PDF)") },
    sections: [
      rule("How many seeds?", "แตงโมมีกี่เมล็ด", "Everyone sees part of the same watermelon through their own scan cards. Combine the scans in their chosen orientations, accounting for where each player sits. Count each occupied square once, even when two scans show a seed there.", "การ์ดสแกนของแต่ละคนบอกตำแหน่งเมล็ดส่วนหนึ่งของแตงโมลูกเดียวกัน ให้นำตำแหน่งจากทุกใบมารวมกันตามด้านที่ผู้เล่นนั่งและทิศที่หันการ์ด ช่องที่มีเมล็ดซ้อนกันนับเพียงหนึ่งเมล็ด"),
      rule("Set up the watermelon", "เตรียมแตงโม", "Use 16 seed cards, 20 rind cards, 30 scan cards, nine question cards, four stands and four player tokens. Make a 4 × 4 grid of seed cards with the seeds hidden. Surround it with rind cards, seed symbols hidden. Start with rind 1 at the top-left corner and follow the small numbers clockwise. Each player sits along one edge. Shuffle the scans and deal one secretly to each player, or two each in a two-player game. Choose their orientation and put them in the stands.", "อุปกรณ์มีการ์ดเมล็ด 16 ใบ การ์ดเปลือก 20 ใบ การ์ดสแกน 30 ใบ การ์ดคำถาม 9 ใบ ฐานวางการ์ด 4 ชิ้น และโทเคนผู้เล่น 4 ชิ้น เรียงการ์ดเมล็ดเป็นตาราง 4 × 4 โดยซ่อนเมล็ดไว้ ล้อมด้วยการ์ดเปลือกด้านที่ไม่มีสัญลักษณ์เมล็ด เริ่มใบที่ 1 ที่มุมซ้ายบนแล้วเรียงเลขมุมขวาบนตามเข็มนาฬิกา ผู้เล่นเลือกนั่งริมคนละด้าน สับการ์ดสแกนแล้วแจกเป็นความลับคนละหนึ่งใบ ถ้าเล่นสองคนให้แจกคนละสองใบ เลือกทิศของการ์ดแล้วเสียบลงฐาน"),
      rule("Prepare the questions", "เตรียมคำถาม", "Shuffle the question cards. Place one scale side up, reveal four questions around it and put the rest away. Flip the rinds matching the top-left numbers on the four questions to reveal their seed symbols, or choose the marked rinds at random. Put the player tokens on the rind with the starting circle. Choose a starting player and take turns clockwise.", "สับการ์ดคำถาม วางหนึ่งใบให้เห็นด้านตาชั่ง หงายสี่ใบล้อมรอบแล้วเก็บใบที่เหลือ พลิกการ์ดเปลือกตามเลขมุมซ้ายบนของคำถามทั้งสี่ให้เห็นสัญลักษณ์เมล็ด หรือสุ่มการ์ดเปลือกที่จะพลิก วางโทเคนผู้เล่นบนการ์ดเปลือกที่มีวงกลมเริ่มต้น เลือกผู้เล่นคนแรกแล้วเวียนตามเข็มนาฬิกา"),
      rule("Ask a question", "เลือกถาม", "On your turn, ask one question the needle is not pointing to. Every other player answers truthfully from their scan information. Depending on the card, ask for the seed count in the pictured shape, whether the count is odd or even (zero is even), whether two adjacent squares match the pictured pattern, or whether a particular square has a seed. You may take notes.", "ในตาของคุณ เลือกถามจากการ์ดที่เข็มไม่ได้ชี้ ผู้เล่นอื่นทุกคนตอบตามข้อมูลสแกนของตนตามจริง ชนิดของคำถามขึ้นกับภาพบนการ์ด ได้แก่ จำนวนเมล็ดในพื้นที่ตามรูป จำนวนคู่หรือคี่ (ศูนย์เป็นคู่) สองช่องที่ติดกันมีเมล็ดตรงตามรูปหรือไม่ หรือช่องที่ระบุมีเมล็ดหรือไม่ จดคำตอบไว้ได้"),
      rule("Move along the rind", "เดินบนเปลือกแตงโม", "After the answers, move your token by the number on the scale beside the question you used. Skip occupied spaces. A +1 question adds one step. Turn the needle toward that question. If you are the first to land on a rind marked with a seed, reveal one square containing a seed from your scan.", "หลังทุกคนตอบ ให้เดินโทเคนตามเลขบนตาชั่งฝั่งคำถามที่ใช้ โดยข้ามช่องที่มีโทเคนผู้เล่นอื่น คำถามที่มี +1 ให้เดินเพิ่มหนึ่งช่อง แล้วหมุนเข็มไปชี้คำถามนั้น หากคุณมาถึงการ์ดเปลือกที่มีสัญลักษณ์เมล็ดเป็นคนแรก ต้องเฉลยตำแหน่งเมล็ดของตนหนึ่งช่อง"),
      rule("Give your answer and finish", "เลือกตอบและจบเกม", "Once any token has reached the first corner, you may use your turn to secretly write down the total number of seeds. This triggers the end of the game. Each other player asks one last question and immediately writes down their own guess. An exact answer wins. If nobody is exact, the closest guess that does not exceed the total wins. Break a tie in favour of the player whose token moved the least.", "เมื่อมีโทเคนอย่างน้อยหนึ่งตัวถึงโค้งแรกแล้ว คุณอาจเลือกตอบแทนการถามในตาของตน โดยเขียนจำนวนเมล็ดทั้งหมดเป็นความลับ ถือเป็นการประกาศจบเกม ผู้เล่นอื่นแต่ละคนต้องถามอีกคนละหนึ่งคำถามแล้วเขียนคำตอบของตนทันที ใครตอบตรงจำนวนจริงชนะ หากไม่มีใครตอบตรง ผู้ที่ตอบใกล้ที่สุดโดยไม่เกินจำนวนจริงชนะ หากยังเสมอ ผู้ที่เดินโทเคนบนเปลือกน้อยที่สุดชนะ")
    ]
  },
  "city-line": {
    pdf: { href: "/materials/city-line/rules-en.pdf", label: copy("English rule sheets (PDF)", "กติกาภาษาอังกฤษ (PDF)") },
    sections: [
      rule("Setup", "เตรียมเกม", "Shuffle the nine cards and place the deck cityscape side up. Flip the top card to its scoring side. Give it a random orientation so one scoring box faces each player. Whoever most recently rode a train goes first.", "สับการ์ดทั้งเก้าใบแล้ววางกองให้ด้านวิวเมืองหงายขึ้น พลิกใบบนสุดเป็นด้านคะแนน สุ่มทิศทางให้ช่องคะแนนหันเข้าหาผู้เล่นคนละช่อง คนที่ขึ้นรถไฟล่าสุดเริ่มก่อน"),
      rule("Taking a turn", "ในตาของคุณ", "Draw one card and place it between the players. You choose which end faces you. Over your four turns, place three cards horizontally with the cityscape showing and one vertically with the scoring side showing. You choose when to play your scoring card.", "จั่วการ์ดหนึ่งใบแล้ววางระหว่างผู้เล่น เลือกได้ว่าจะหันปลายไหนเข้าหาตัว ตลอดสี่ตาของคุณ ให้วางด้านวิวเมืองแนวนอนสามครั้ง และด้านคะแนนแนวตั้งหนึ่งครั้ง โดยเลือกเองว่าจะวางด้านคะแนนในตาใด"),
      rule("Scoring and winning", "นับคะแนนและตัดสินผู้ชนะ", "When the deck runs out, there are six cityscapes and three scoring cards. Count one point for each flower facing you, then score the conditions in the boxes facing you. If the scores differ by five or less, the higher score wins. If the difference exceeds five, the lower score wins. The first player wins a tie.", "เมื่อกองจั่วหมด จะมีวิวเมืองหกใบและการ์ดคะแนนสามใบ นับดอกไม้ที่หันเข้าหาคุณดอกละหนึ่งคะแนน แล้วคิดคะแนนตามเงื่อนไขในช่องที่หันเข้าหาคุณ ถ้าคะแนนต่างกันไม่เกินห้า คนที่ได้มากกว่าชนะ ถ้าต่างกันเกินห้า คนที่ได้น้อยกว่าชนะ ถ้าเสมอ คนที่เริ่มก่อนชนะ"),
      rule("Reading the symbols", "สัญลักษณ์", "The plus sign means a set or pair. The pictures show a girl, a boy, a dog, a duck and a cat. The area colours are green for grass, yellow for sand and blue for water. The second sheet in the gallery illustrates each symbol.", "เครื่องหมายบวกหมายถึงชุดหรือคู่ รูปตัวละครคือเด็กหญิง เด็กชาย สุนัข เป็ด และแมว พื้นที่สีเขียวคือหญ้า สีเหลืองคือทราย และสีฟ้าคือน้ำ ดูภาพสัญลักษณ์ได้ในแผ่นกติกาที่สอง"),
      rule("Combining decks", "การรวมสำรับ", "Shuffle the City Line decks together and deal nine cards to form the game deck. Set the rest aside and play as usual. Use the symbols on the scoring side to separate the decks afterwards.", "สับสำรับ City Line ที่ต้องการรวมเข้าด้วยกัน แบ่งเก้าใบมาเล่นตามกติกาปกติและเก็บใบที่เหลือ หลังเล่นให้แยกสำรับตามสัญลักษณ์ด้านคะแนน"),
      rule("Two to Win", "ชนะสองเกม", "The winner takes any scoring card as a reward. Set up again without that card. In the next game, a player holding a reward may no longer place a card scoring side up. Win two games to win the match.", "ผู้ชนะเลือกการ์ดคะแนนหนึ่งใบเป็นรางวัล แล้วเริ่มเกมใหม่โดยไม่นำใบนั้นกลับมา ผู้เล่นที่มีรางวัลจะวางการ์ดด้านคะแนนไม่ได้อีก ชนะสองเกมเพื่อชนะการแข่งขัน"),
      rule("Blind Spot", "จุดบอด", "Once you flip a card to its scoring side, you must play it on that side.", "เมื่อพลิกการ์ดดูด้านคะแนนแล้ว ต้องวางด้านคะแนนขึ้น"),
      rule("Less Score, More Views", "คะแนนน้อย วิวมาก", "Start with a cityscape instead of a scoring card. The finished line will have seven cityscapes and two scoring cards.", "เริ่มเกมด้วยด้านวิวเมืองแทนด้านคะแนน เมื่อจบเกมจะมีวิวเมืองเจ็ดใบและการ์ดคะแนนสองใบ"),
      rule("Solo mode", "เล่นคนเดียว", "Set up as usual. Play all the cards yourself, with one scoring card forced immediately after the third cityscape. Aim for the smallest possible difference between the scores on the two sides.", "เตรียมเกมตามปกติ คุณเป็นคนวางการ์ดทั้งหมด โดยต้องวางการ์ดคะแนนหนึ่งใบทันทีหลังวางวิวเมืองใบที่สาม พยายามทำให้คะแนนทั้งสองฝั่งต่างกันน้อยที่สุด"),
      rule("Adjusting difficulty", "ปรับความยาก", "For an easier game, raise the allowed score difference from five to ten, or agree on another number. A larger difference makes the game easier.", "หากต้องการให้ง่ายขึ้น ให้เพิ่มเกณฑ์ผลต่างจากห้าเป็นสิบ หรือเลือกตัวเลขอื่น ยิ่งกำหนดผลต่างมาก เกมยิ่งง่าย")
    ],
    gallery: [
      { href: "/materials/city-line/sheet-1.webp", label: copy("Cover, advanced variants and solo rules", "ปก กติกาเสริม และวิธีเล่นคนเดียว") },
      { href: "/materials/city-line/sheet-2.webp", label: copy("Setup, card placement, scoring and icon guide", "การเตรียมเกม การวางการ์ด การนับคะแนน และสัญลักษณ์") }
    ]
  },
  "neko-knows": {
    pdf: { href: "/materials/neko-knows/rules-en.pdf", label: copy("English prototype rulebook (PDF)", "กติกาต้นแบบภาษาอังกฤษ (PDF)") }
  }
}
