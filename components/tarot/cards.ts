// All 78 cards of the rider–waite–smith deck, in deck order (see cardImage in
// draw.ts for how an index maps to its picture).
//
// Art: redrawn from the original 1909 Rider–Waite–Smith deck, illustrated by
// Pamela Colman Smith for A. E. Waite and published by William Rider & Son
// ("Roses & Lilies" printing). Public domain. Source scans from Wikimedia
// Commons, category "Rider-Waite tarot deck (Roses & Lilies)" (files
// "RWS1909 - …"), kept as 300px-wide WebP in public/tarot/.
// https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_(Roses_%26_Lilies)
//
// What the widget shows is public/tarot/sketch/: each scan traced into flat
// colour regions and pen linework, then re-inked through rough.js as marker
// hatching and a wobbly ballpoint outline, to match the site's other doodles.
// Same compositions as Smith's cards. Regenerate with
// scripts/tarot-sketch/build.sh.
//
// Scenes and meanings are our own plain-english summaries of the standard RWS
// readings.

export type Card = {
    name: string;
    /** "major arcana" or the minor suit */
    arcana: string;
    /** what's drawn on the card */
    scene: string;
    upright: string;
    reversed: string;
};

type Entry = [name: string, scene: string, upright: string, reversed: string];

const MAJOR: Entry[] = [
    [
        "the fool",
        "a young traveller in bright clothes steps toward a cliff edge, a white rose in one hand and a bundle on a stick over his shoulder, a small white dog jumping at his heels.",
        "a fresh start. say yes to the thing before you have the whole plan; the not-knowing is part of it.",
        "the leap without looking, or the opposite: standing at the edge so long nothing ever begins. check the ground, then go.",
    ],
    [
        "the magician",
        "a figure in red raises a wand to the sky and points the other hand at the ground. a cup, sword, pentacle and wand sit on the table in front, an infinity sign floats over his head.",
        "you already have the tools you need. focus, pick one thing, and make it real.",
        "talent that's scattered or going unused, or skill being used to spin and manipulate. watch for tricks, including your own.",
    ],
    [
        "the high priestess",
        "a woman in blue sits between a black pillar and a white one, a half-hidden scroll in her lap and a crescent moon at her feet, a veil of pomegranates behind her.",
        "trust what you quietly know. not everything needs saying yet; listen before you act.",
        "you're tuning out your gut, or something is being kept hidden. get some quiet and check in with yourself.",
    ],
    [
        "the empress",
        "a crowned woman lounges on cushions in a ripe field of wheat, a heart-shaped shield with the venus symbol beside her and a waterfall running through the trees behind.",
        "abundance and care. things you've tended are growing; make, nurture, and let yourself enjoy it.",
        "creative block, or giving so much care to others (or smothering them) that you run dry. look after yourself first.",
    ],
    [
        "the emperor",
        "a stern, bearded ruler sits on a stone throne carved with rams' heads, armour under his robe, holding a sceptre and an orb in front of bare red mountains.",
        "structure and steady leadership. set the rules, keep the plan, take responsibility.",
        "control gone rigid or bossy, or the reverse, no discipline at all. power is being misused or missing.",
    ],
    [
        "the hierophant",
        "a religious figure in a triple crown sits between two pillars, one hand raised in blessing, while two monks kneel before him over a pair of crossed keys.",
        "tradition, institutions, mentors. there's value in learning the established way first.",
        "questioning the rulebook and doing it your own way, or feeling boxed in by conventions that don't fit.",
    ],
    [
        "the lovers",
        "a naked man and woman stand under a huge angel in the sun. behind her is a tree with a serpent coiled in it; behind him, a tree of flames.",
        "a real connection, and a choice that lines up with your values. choose with your whole self.",
        "something's out of sync: values clashing, a relationship off balance, or a choice you keep putting off.",
    ],
    [
        "the chariot",
        "an armoured figure stands in a stone chariot under a starry canopy, pulled by a black sphinx and a white one, with no reins in sight.",
        "willpower wins. hold two pulling forces together and drive straight at the goal.",
        "no direction, or being pulled two ways at once. you've lost the wheel; stop and pick a heading.",
    ],
    [
        "strength",
        "a woman in white, an infinity sign over her head and flowers in her hair, calmly closes the jaws of a lion.",
        "quiet courage. patience and gentleness tame more than force does.",
        "self-doubt, low energy, or raw feelings getting the better of you. be kind to yourself and rebuild.",
    ],
    [
        "the hermit",
        "an old man in a grey cloak stands alone on a snowy peak, holding a staff and a lantern with a six-pointed star inside.",
        "step back and look inward. some answers only show up in solitude.",
        "withdrawn too long and getting lonely, or refusing the time alone you actually need.",
    ],
    [
        "wheel of fortune",
        "a great lettered wheel turns in the sky with a sphinx on top, a snake sliding down one side and a jackal-headed figure rising on the other, a winged creature reading in each corner.",
        "things are turning. luck, cycles and change you can't fully control, mostly in your favour.",
        "a run of bad luck, or fighting a change that's already happening. it turns back eventually.",
    ],
    [
        "justice",
        "a crowned figure in red sits between two pillars, holding an upright sword in one hand and scales in the other.",
        "fairness, truth and consequences. you'll get out what you put in, so act with integrity.",
        "something unfair, dishonest, or unaccounted for. own your part rather than dodging it.",
    ],
    [
        "the hanged man",
        "a man hangs upside down by one foot from a living wooden beam, other leg crossed behind, hands behind his back, his face calm and his head glowing.",
        "pause. letting go and looking at things upside down shows you what pushing never would.",
        "stalling for the sake of it, or making sacrifices that go nowhere. the pause is over; decide.",
    ],
    [
        "death",
        "a skeleton in black armour rides a white horse, carrying a black banner with a white rose. a king lies fallen while a bishop, a girl and a child face him; the sun rises between two towers.",
        "an ending that makes room for something new. rarely literal; it's about transformation.",
        "clinging to what's already over. resisting the change keeps you stuck in the in-between.",
    ],
    [
        "temperance",
        "a winged angel stands with one foot on land and one in a pool, pouring water between two cups. a path winds toward a crown of light on the hills.",
        "balance and patience. blend things slowly and find the middle way.",
        "excess, impatience, or a life lopsided toward one thing. recalibrate before it tips over.",
    ],
    [
        "the devil",
        "a horned, bat-winged figure crouches on a pedestal holding a downturned torch, a naked man and woman chained to it below. the chains hang loose around their necks.",
        "attachment, habits, or something you feel trapped by. look closely: the chains are loose.",
        "breaking free. you're seeing the hold something had on you and starting to slip out of it.",
    ],
    [
        "the tower",
        "lightning strikes a tall tower on a rocky peak, knocking off its crown. flames burst from the windows and two people fall headfirst.",
        "sudden upheaval. something built on shaky ground comes down so the truth can come out.",
        "a near miss, or dodging a shake-up that has to happen. delaying it tends to make it bigger.",
    ],
    [
        "the star",
        "a naked woman kneels by a pool under one big eight-pointed star and seven small ones, pouring water from two jugs, one into the pool and one onto the land.",
        "hope and healing after a rough stretch. things are calmer now; let yourself believe in it.",
        "running low on hope or faith in yourself. it's still there, just harder to see right now.",
    ],
    [
        "the moon",
        "a moon with a face shines between two towers. a dog and a wolf howl up at it, and a crayfish crawls out of a pool onto a winding path.",
        "uncertainty and illusion. things aren't fully clear; go slowly and trust your intuition.",
        "the fog lifts. confusion clears, secrets surface, and fears turn out smaller than they looked.",
    ],
    [
        "the sun",
        "a huge smiling sun beams over a naked child on a white horse, who carries a red banner in front of a wall lined with sunflowers.",
        "joy, success and warmth. things are good, so enjoy it out loud.",
        "the sun is behind a cloud: a dip in confidence or expectations set too high. still good, just dimmer.",
    ],
    [
        "judgement",
        "an angel blows a flagged trumpet from the clouds, and grey figures rise from coffins floating on water, arms raised to answer it.",
        "a wake-up call. take stock honestly, forgive what's past, and answer whatever's calling you.",
        "ignoring the call, or judging yourself so harshly you can't move. listen, then go easier on yourself.",
    ],
    [
        "the world",
        "a dancer wrapped in a sash holds two wands inside a large oval wreath, a winged creature in each of the four corners.",
        "completion. a cycle is finished and whole; celebrate before the next one starts.",
        "almost there, but loose ends or shortcuts keep it from closing. finish properly.",
    ],
];

const WANDS: Entry[] = [
    [
        "ace of wands",
        "a hand reaches out of a cloud gripping a sprouting wooden wand, a castle on a hill in the distance.",
        "a spark: a new idea, project or burst of energy. start while it's hot.",
        "false starts, delays, or a spark that won't catch. motivation is low; don't force it yet.",
    ],
    [
        "two of wands",
        "a man on a castle rampart holds a small globe and a staff, gazing out over the sea, a second staff fixed to the wall beside him.",
        "planning the bigger move. you've got a base; now decide how far you want to go.",
        "playing it safe out of fear of the unknown, or plans that never leave the drawing board.",
    ],
    [
        "three of wands",
        "a man stands on a cliff with his back to us, three staves planted around him, watching ships sail across a golden sea.",
        "momentum and expansion. what you sent out is coming back; keep looking ahead.",
        "delays and setbacks on the plan. ships are late; adjust rather than abandon.",
    ],
    [
        "four of wands",
        "four staves hung with a garland of flowers frame two figures waving bouquets, a castle behind them.",
        "celebration and homecoming. a milestone worth marking with your people.",
        "friction at home or a celebration on hold. things feel in transition rather than settled.",
    ],
    [
        "five of wands",
        "five young men swing staves at each other in what could be a fight or a game.",
        "competition and clashing ideas. healthy if everyone's playing, tiring if they're not.",
        "the fight winds down, or you keep avoiding a conflict that needs to happen.",
    ],
    [
        "six of wands",
        "a rider crowned with laurels on a white horse carries a staff with a wreath, a crowd walking alongside him.",
        "a win, and people notice. enjoy the recognition, you earned it.",
        "recognition that doesn't come, or ego getting ahead of the work. don't need the applause.",
    ],
    [
        "seven of wands",
        "a man on high ground braces with one staff against six more rising from below. he's wearing two different shoes.",
        "stand your ground. you're being challenged, but you hold the high ground.",
        "worn down and close to giving in. pick which fights are actually worth it.",
    ],
    [
        "eight of wands",
        "eight staves fly diagonally through a clear sky over open countryside, nobody in sight.",
        "speed. news arrives, things move fast, act while it's flowing.",
        "delays and frustration, or rushing so much it all scatters. slow down to go faster.",
    ],
    [
        "nine of wands",
        "a man with a bandaged head leans on his staff, eyeing something warily, eight staves standing behind him like a fence.",
        "nearly there. you're tired and a bit guarded, but one more push does it.",
        "exhausted and defensive, ready to drop it all. rest, or ask for help.",
    ],
    [
        "ten of wands",
        "a man hunches forward hugging ten heavy staves, struggling toward a town in the distance.",
        "carrying too much. it's nearly done, but this load isn't sustainable.",
        "time to put some of it down, by delegating and saying no, before it breaks you.",
    ],
    [
        "page of wands",
        "a young man in a tunic patterned with salamanders stands in a desert, looking up at the leaves on his staff, pyramids behind.",
        "curiosity and new enthusiasm. explore the idea; good news might be on its way.",
        "lots of ideas, little follow-through. impatience or lack of direction stalls it.",
    ],
    [
        "knight of wands",
        "a knight in a salamander tunic rides a rearing horse across the desert, staff in hand.",
        "energy, passion and action. go on the adventure.",
        "all charge, no plan. impulsive, hot-headed, starting things you won't finish.",
    ],
    [
        "queen of wands",
        "a queen in yellow sits on a throne carved with lions, holding a staff and a sunflower, a black cat at her feet.",
        "confident, warm and magnetic. lead with your energy and people follow.",
        "self-doubt, jealousy, or running yourself ragged trying to be everything to everyone.",
    ],
    [
        "king of wands",
        "a king sits on a throne decorated with lions and salamanders, holding a flowering staff, a small salamander at his feet.",
        "big-picture vision and bold leadership. take charge and set the direction.",
        "impulsive, overbearing, or expecting too much of everyone. vision without patience.",
    ],
];

const CUPS: Entry[] = [
    [
        "ace of cups",
        "a hand from a cloud holds a cup overflowing in five streams, a dove dropping a wafer into it above a pond of water lilies.",
        "an opening of the heart: new love, compassion, feelings flowing freely.",
        "feelings bottled up or blocked. you're holding back, or running on empty.",
    ],
    [
        "two of cups",
        "a young man and woman exchange cups, a winged lion's head rising over a staff between them.",
        "a real connection, romantic or not. mutual respect, give and take.",
        "a connection out of balance: miscommunication, distance, or one side giving more.",
    ],
    [
        "three of cups",
        "three women dance in a circle raising their cups, fruit and pumpkins of the harvest at their feet.",
        "friendship and celebration. get together with your people.",
        "overdoing it, gossip, or feeling like the odd one out of the group.",
    ],
    [
        "four of cups",
        "a young man sits under a tree with arms crossed, staring at three cups, ignoring a fourth offered to him by a hand from a cloud.",
        "apathy or navel-gazing. you might be missing something good being offered.",
        "snapping out of the slump and noticing what's in front of you again.",
    ],
    [
        "five of cups",
        "a figure in a black cloak mourns over three spilled cups, not seeing the two still standing behind; a bridge crosses the river beyond.",
        "grief and regret. the loss is real, but it's not everything you have.",
        "acceptance. you turn around, see what's left, and start moving on.",
    ],
    [
        "six of cups",
        "a boy hands a smaller girl a cup full of white flowers in an old village courtyard, more flower-filled cups around them.",
        "nostalgia, kindness and simple joys. an old memory or old friend resurfaces.",
        "stuck in the past or looking at it through rose-tinted glasses. time to come back to now.",
    ],
    [
        "seven of cups",
        "a dark silhouette faces seven cups floating in clouds, filled with a castle, jewels, a wreath, a snake, a dragon, a head and a veiled glowing figure.",
        "too many options and daydreams. not every shiny one is real.",
        "clarity. you cut through the fantasies and actually choose.",
    ],
    [
        "eight of cups",
        "a cloaked figure with a staff walks away from eight stacked cups toward the mountains under an eclipsed moon.",
        "walking away from something that no longer fills you up, to look for more.",
        "afraid to leave, or drifting without knowing what you're looking for.",
    ],
    [
        "nine of cups",
        "a well-fed man sits contentedly with arms crossed, nine cups lined up on a draped bench behind him.",
        "the wish card. satisfaction, comfort, getting what you wanted.",
        "you got it and it's still not enough, or the contentment is just for show.",
    ],
    [
        "ten of cups",
        "a couple raise their arms to a rainbow of ten cups while two children dance beside them, a cosy house in the distance.",
        "harmony and happiness at home. the good, settled kind of love.",
        "tension at home, or a picture-perfect ideal that doesn't match the real thing.",
    ],
    [
        "page of cups",
        "a young man in a floral tunic stands by the sea, looking at a fish poking its head out of the cup in his hand.",
        "a playful surprise: creative ideas, intuition, a sweet message. stay open.",
        "moody, sulky, or escaping into daydreams. creative energy that's blocked.",
    ],
    [
        "knight of cups",
        "a knight in a winged helmet rides a calm white horse at walking pace, holding a cup out in front of him.",
        "romance, charm and following your heart. an invitation or offer.",
        "moody or unrealistic, all feeling and no follow-through. watch for disappointment.",
    ],
    [
        "queen of cups",
        "a queen sits at the edge of the sea, gazing into an ornate closed cup with angel handles.",
        "compassion and emotional depth. care for others from a steady place.",
        "losing yourself in other people's feelings. set boundaries and refill your own cup.",
    ],
    [
        "king of cups",
        "a king sits on a stone throne floating on a rough sea, holding a cup and a sceptre, a ship and a leaping fish behind him.",
        "calm under pressure. feel it all, and still stay balanced and kind.",
        "moodiness, manipulation, or emotions pushed down until they leak out sideways.",
    ],
];

const SWORDS: Entry[] = [
    [
        "ace of swords",
        "a hand from a cloud holds an upright sword through a crown hung with an olive and a palm branch, above jagged mountains.",
        "clarity and breakthrough. the truth cuts through; say it plainly.",
        "confusion and muddled thinking. get the facts straight before deciding.",
    ],
    [
        "two of swords",
        "a blindfolded woman in white sits with two swords crossed over her chest, a rocky sea and a crescent moon behind her.",
        "a stalemate. you're avoiding a hard choice by refusing to look at it.",
        "the stalemate cracks: the blindfold slips and the truth comes out, though it can feel overwhelming.",
    ],
    [
        "three of swords",
        "a red heart pierced by three swords hangs in a grey sky full of rain.",
        "heartbreak and painful truth. it hurts, and it's honest.",
        "healing. you're releasing the hurt and starting to forgive.",
    ],
    [
        "four of swords",
        "a knight's effigy lies on a tomb with hands in prayer, three swords on the wall above and one beneath him, a stained-glass window nearby.",
        "rest. recover, think, take the break before you need it.",
        "restless and burnt out, or waking up and slowly getting back into it.",
    ],
    [
        "five of swords",
        "a smug man gathers up swords while two beaten figures walk off toward the sea under a torn-up sky.",
        "winning at any cost, and noticing the cost. is this fight worth it?",
        "making peace after a fight. making amends, or finally letting it go.",
    ],
    [
        "six of swords",
        "a ferryman poles a boat carrying a cloaked woman and a child toward a far shore, six swords standing upright in the boat.",
        "moving on. leaving rough water for calmer water, even if it's sad.",
        "stuck in place, or unfinished business pulling you back.",
    ],
    [
        "seven of swords",
        "a man tiptoes away from a camp grinning, arms full of five swords, two left stuck in the ground behind him.",
        "sneaking, strategy, or going it alone. someone may not be playing straight.",
        "coming clean, or getting caught. the scheme falls apart.",
    ],
    [
        "eight of swords",
        "a blindfolded woman, loosely bound, stands in muddy ground hemmed in by eight swords, a castle on the hill behind her.",
        "feeling trapped, mostly by your own thinking. the way out is closer than it looks.",
        "taking off the blindfold. letting go of the story that kept you stuck.",
    ],
    [
        "nine of swords",
        "a person sits up in bed with their head in their hands, nine swords hung across the black wall behind them.",
        "anxiety and 3am worry. the fear is louder than the reality.",
        "the worst of the worry is lifting. talk to someone; it helps.",
    ],
    [
        "ten of swords",
        "a man lies face-down under a black sky with ten swords in his back, a thin strip of dawn on the horizon.",
        "rock bottom, a painful ending. it's over, and that's the good news.",
        "getting back up. recovery starts, as long as you stop reliving it.",
    ],
    [
        "page of swords",
        "a young person holds a sword upright on a windswept hill, clouds and birds swirling overhead.",
        "curious and sharp-eyed. ask questions, learn fast, speak up.",
        "all talk and no follow-through, or gossip and words thrown around carelessly.",
    ],
    [
        "knight of swords",
        "a knight charges at full gallop with his sword raised, the trees and clouds whipped by the wind.",
        "ambitious and fast-moving. charge at it with full focus.",
        "reckless and restless, rushing in without thinking about who gets hurt.",
    ],
    [
        "queen of swords",
        "a queen sits in profile on a throne carved with butterflies, sword upright in one hand, the other hand raised, a single bird high above.",
        "clear-headed and direct. honest boundaries and no nonsense.",
        "sharp turning cold or bitter. honesty used as a weapon.",
    ],
    [
        "king of swords",
        "a king sits facing straight ahead on a high throne, holding his sword slightly tilted, clouds and a few birds behind.",
        "clear thinking and fair authority. decide with your head.",
        "cold, controlling, or using intellect to manipulate. power without fairness.",
    ],
];

const PENTACLES: Entry[] = [
    [
        "ace of pentacles",
        "a hand from a cloud holds out a large gold pentacle over a garden of lilies, a hedge archway leading out to the mountains.",
        "a new opportunity with something real attached: money, a job, a solid start.",
        "a missed or poorly planned opportunity. look before you invest.",
    ],
    [
        "two of pentacles",
        "a young man dances while juggling two pentacles in a loop shaped like an infinity sign, ships riding big waves behind him.",
        "juggling priorities and adapting on the fly. you're keeping it all up.",
        "overcommitted and disorganised. something's about to drop.",
    ],
    [
        "three of pentacles",
        "a stonemason on a bench works on a church arch while a monk and a person holding the plans talk it over with him.",
        "teamwork and good craft. everyone's skills fit together.",
        "the team isn't aligned. poor communication, sloppy work, or going it alone.",
    ],
    [
        "four of pentacles",
        "a man sits clutching a pentacle to his chest, another on his crown and two under his feet, a city behind him.",
        "security and saving. holding on to what you've built.",
        "holding on too tight, or the opposite, spending freely and loosening your grip.",
    ],
    [
        "five of pentacles",
        "two ragged figures, one on crutches, trudge through the snow past a lit stained-glass church window.",
        "hardship and feeling left out in the cold. help is closer than you think.",
        "recovery. the hard stretch is ending and support turns up.",
    ],
    [
        "six of pentacles",
        "a merchant holding scales drops coins into the hands of two kneeling beggars.",
        "generosity, giving and receiving. share what you can.",
        "help with strings attached, debt, or a one-sided arrangement. check the balance.",
    ],
    [
        "seven of pentacles",
        "a farmer leans on his hoe, looking at seven pentacles growing on a leafy bush.",
        "patience and long-term investment. take stock of what you're growing.",
        "impatience, or effort that isn't paying off. is this still worth tending?",
    ],
    [
        "eight of pentacles",
        "a craftsman at his bench carves a pentacle, six finished ones hung up beside him, a town in the distance.",
        "practice and craft. head down, get better, one piece at a time.",
        "cutting corners, or perfectionism that stops anything shipping.",
    ],
    [
        "nine of pentacles",
        "an elegant woman in a robe of flowers stands in a vineyard heavy with grapes, a falcon resting on her gloved hand.",
        "self-sufficiency. you built this, now enjoy it.",
        "working too hard to enjoy any of it, or comfort that's just on the surface.",
    ],
    [
        "ten of pentacles",
        "an old man in a patterned robe sits with two dogs under an archway while a family stands nearby, ten pentacles laid out over the scene.",
        "lasting security and legacy. family, roots, building for the long run.",
        "money troubles or family disputes. what was meant to last starts to wobble.",
    ],
    [
        "page of pentacles",
        "a young man stands in a green field, holding a pentacle up and studying it intently.",
        "a new venture or skill. study it, plan it, make it real.",
        "procrastination and big plans with no first step.",
    ],
    [
        "knight of pentacles",
        "a knight sits on a heavy black horse standing perfectly still, holding a pentacle and looking at a freshly ploughed field.",
        "steady, reliable work. routine gets it done.",
        "stuck in a rut: boring, stagnant, or so cautious you never move.",
    ],
    [
        "queen of pentacles",
        "a queen sits on a throne in a lush garden, a pentacle resting in her lap, a rabbit in the corner.",
        "practical care. a comfortable home, a steady life, looking after people.",
        "neglecting yourself, or work and home life badly out of balance.",
    ],
    [
        "king of pentacles",
        "a king in a robe covered in grapes sits on a throne carved with bulls, holding a pentacle and a sceptre, his castle behind.",
        "wealth and steady leadership. abundance built through discipline.",
        "greed, stubbornness, or chasing status over substance.",
    ],
];

const SUITS: [string, Entry[]][] = [
    ["wands", WANDS],
    ["cups", CUPS],
    ["swords", SWORDS],
    ["pentacles", PENTACLES],
];

export const CARDS: Card[] = [
    ...MAJOR.map(([name, scene, upright, reversed]) => ({
        name,
        arcana: "major arcana",
        scene,
        upright,
        reversed,
    })),
    ...SUITS.flatMap(([suit, entries]) =>
        entries.map(([name, scene, upright, reversed]) => ({
            name,
            arcana: suit,
            scene,
            upright,
            reversed,
        })),
    ),
];
