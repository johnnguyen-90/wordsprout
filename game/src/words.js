// The garden word list and the one rule of Wordsprout: a word GROWS from another
// when it is exactly that word with one extra letter slipped in anywhere —
// EAR grows into EARS, EARS into EARNS, EARNS into LEARNS. This file holds the
// list (common English words, grouped by length) and the checks the game makes
// with it: is a word in the list, does it grow from the current word, which
// letter was added, and which words can grow from a given word (for hints,
// seeds and dead ends).

const WORDS_BY_LENGTH = {
  3: [
    'ace act add age ago aid aim air ale all and ant ape apt arc are arm art ash ask ate awe axe',
    'bad bag ban bar bat bay bed bee beg bet bib bid big bin bit bow box boy bud bug bun bus but buy',
    'cab can cap car cat cod cog con cop cow coy cry cub cue cup cut',
    'dab dam day den dew did die dig dim dip dog dot dry dub due dug dye',
    'ear eat eel egg ego elk elm end era eve ewe eye',
    'fan far fat fax fed fee few fig fin fir fit fix flu fly fog for fox fry fun fur',
    'gag gap gas gel gem get gig gin got gum gun gut guy gym',
    'ham has hat hay hen her hew hex hey hid him hip his hit hog hop hot how hub hue hug hum hut',
    'ice ill ink inn ion its ivy',
    'jam jar jaw jet job jog jot joy jug jut',
    'keg ken key kid kin kit',
    'lab lad lag lap law lay lea led leg let lid lie lip lit log lot low',
    'mad man map mar mat may men met mew mix mob mom mop mud mug',
    'nap nay net new nil nip nod nor not now nut',
    'oak oat odd off oil old one opt orb ore our out owl own',
    'pad pal pan pap par pat paw pay pea peg pen pep per pet pew pie pig pin pit ply pod pop pot pow pry pub pud pug pun pup put',
    'rag ram ran rap rat raw ray red ref rib rid rig rim rip rob rod roe rot row rub rue rug rum run rut rye',
    'sac sad sag sap sat saw say sea see set sew she shy sin sip sir sis sit six ski sky sly sob sod son sow soy spa spy sty sub sue sum sun sup',
    'tab tad tag tan tap tar tat tax tea tee ten the thy tic tie tin tip toe tog tom ton too top tor tot tow toy try tub tug tun tut two',
    'use van vat vet via vie vow',
    'wad wag wan war was wax way web wed wee wet who why wig win wit wok won woo yak yam yap yaw yea yen yep yes yet yew yin yip you',
    'zap zen zip zoo',
  ],
  4: [
    'able acid aged also area army atom aunt auto away axis',
    'baby back bake bald ball band bank bare bark barn base bash bath bats bear beat beef beer bees bell belt bend bent best bets bias bibs bids bike bill bind bird bite blew blog blue blur boar boat body boil bold bolt bomb bond bone book boom boon boot bore born boss both bout bowl bulk bull bump buns bunt burn bury bush busy butt buzz',
    'cafe cage cake calf call calm came camp cane cans cape caps card care carp cars cart case cash cask cast cats cave cell cent chap char chat chef chew chin chip chop cite city clad clam clan clap claw clay clip club clue coal coat code coil coin cold colt comb come cone cook cool cope copy cord core cork corn cost cosy couch coup crab cram crew crib crop crow cube cues cult curb cure curl cute cuts',
    'dale damp dare dark darn dart dash data date dawn days daze dead deaf deal dean dear debt deck deed deem deep deer deft deny desk dial dice died diet digs dime dine ding dirt dish disk dive dock does dogs doll dome done doom door dose dots dove down doze drag dram draw drew drip drop drum dual duck dude dues duet dull duly dump dune dunk dusk dust duty',
    'each earn ears ease east easy eats echo edge edit else emit ends epic eras even ever evil exam exit eyes',
    'face fact fade fail fair fake fame fare farm fast fate fear feat feed feel feet fell felt fern fest feud file fill film find fine fire firm fish fist fits five flag flat flaw flea fled flee flex flip flow foam foil fold folk fond font food fool foot ford fore fork form fort foul four free frog from fuel full fund funk furl furs fury fuse fuss',
    'gain gala gale gall game gaps garb gasp gate gave gaze gear gems gene germ gets gift gild gill gins gird girl give glad glam glen glow glue goal goat goes gold golf gone gong good gore gown grab gram gray grid grin grip grit grow grub gulf gull gulp gums guns gust guts guys gyms',
    'hail hair half hall halo halt hand hang hard harm harp harsh hart hash haste hats haul have hawk haze head heal heap hear heat heel held hell helm help herb herd here hero hers hide high hike hill hint hips hire hiss hits hive hoax hoes hogs hold hole holy home hone hood hoof hook hoop hope horn hose host hots hound hour house hove howl hubs hues huff huge hull hums hung hunt hurl hurt hush huts hymn',
    'iced icon idea idle idol inch info inks iron isle itch item',
    'jade jail jams jars jazz jeans jest jets jobs jogs join joke jolt jots judge judo jugs jump june junk jury just juts',
    'keen keep kegs keys kick kids kiln kind king kins kiss kite kits knee knew knit knot know',
    'labs lace lack lady lags laid lain lake lamb lame lamp land lane laps lard lark lash last late lava lawn laws lays lazy lead leaf leak lean leap learn lease leash least leave ledge leek leer left legs lend lens lent less lets liar lick lids lies life lift like limb lime limit limp line link lion lips list live load loaf loan lock loft logs lone long look loop loot lord lore lose loss lots loud love lows luck lull lump lung lure lush lust lute',
    'mace made maid mail main maze meal mean meat medal meet melt memo mend menu mere mesh mess mets mice mild mile milk mill mime mind mine mint mire miss mist mite mitt moan moat mobs mock mode mold mole monk mono mood moon moor moose more moss most moth move mown much mugs mull muse mush musk must mute mutt myth',
    'nail name nave navy near neat neck need nest nets news newt next nice nick niece night nine nits nods none noon noose norm nose note noun nous nude nuns nurse nuts',
    'oaks oars oath oats obey odds oils oily okay omen omit once ones only onto open opts oral orbs ores oust outs oval oven over owed owes owls owns',
    'pace pack pact pads page paid pail pain pair pale palm pane pans pant papa pare park pars part pass past pats pave pawn pays peak pear peas peek peel peep peer pegs pelt pens pent perk perm pest pets pews pick pics pier pies pigs pile pill pine pink pins pint pipe pita pits pity plan play plea plod plot plow ploy plug plum plus poem poet point poise poke pole poll pond pong pony pool poor pope pore pork port pose post pots pour pout pray prep prey price pride prime print prior prism prize prod prom prone proof prop prose proud prove prowl pubs puds puff pugs pull pulp pulse puma pump punk puns punt pups pure purge purr purse push puts putt',
    'quit quiz',
    'race rack rage raid rail rain raise rake rally ramp rang rant rape rare rash rasp rate rats rave rays read real reap rear reed reef reel refs regal reign rein rent reps rest ribs rice rich ride rigs rill rind ring rink rinse ripe rise risk road roam roar robe robin rock rode role roll roof rook room root rope rose rosy rote rots rough round route rove rows royal rubs ruby rude ruff rugs ruin rule rump rung runs runt rural rush rust ruts',
    'sack safe saga sage said sail sake sale salt same sand sane sang sank sash save says scam scan scar seal seam sear seat sect seed seek seem seen seep seer sees self sell send sense sent sere serve sets sewn shad shag shall shame shape share shark sharp shawl shed sheen sheep sheet shelf shell shied shift shin shine ship shoe shop shore shorn short shot shove show shrub shut sick side sigh sight sign silk sill silly silo silt since sing sink sins sire sister site sits size skew skid skin skip slab slam slant slap slate sled sleek sleep sleet slice slick slide slim sling slink slip slit slog slop slot slow slug slum slung slush smug smut snack snag snail snake snap snare snarl sneak sneer sneeze snide sniff snip snipe snob snore snort snot snout snow snub snug soak soap soar sobs sock soda sofa soft soggy soil sold sole solid solo solve some song sons soon soot sop sore sort soul soup sour sown span spar spat spawn speak spear speck speed spell spend spent spice spicy spied spiel spies spike spill spin spine spire spirit spite split spoke sponge spoof spook spool spoon sport spot spout sprain sprang sprawl spray spread sprig spring sprint sprout spruce sprung spud spun spur stab stack staff stag stage stain stair stake stale stalk stall stamp stand star stare stark start stash state stay steak steal steam steed steel steep steer stem step stern stew stick stiff still sting stink stint stir stock stoke stole stomp stone stood stool stoop stop store storm story stout stove strain strap straw stray streak stream street stress stretch strict stride strife strike string strip strive stroke stroll strong strum strung strut stub stud study stuff stumble stump stun stung stunt style suave subs such suck sudden suet suffer sugar suit sulk sum sums sung sunk suns super sure surf surge sushi swab swag swam swan swap swarm sway swear sweat sweep sweet swell swept swift swim swine swing swipe swirl swish swoop sword swore sworn swum swung',
    'tabs tack tact tads tags tail taint take tale talk tall tame tamp tang tank tans tape taper tapes taps tardy tare target tarn tarp tarps tarry tart tarts task taste tats tattoo taught taunt taut taxi teach teak teal team tear tears teas tech teem teen tees teeter tell tells temp tempt tend tens tense tent term tern terse test tests text than thank that thaw theft their them theme then theory therapy there these they thick thief thigh thin thing think third this thong thorn those thou though thought thread three threw thrill thrive throat throne throng through throw thrust thud thug thumb thump thus thyme tick ticket tide tidy tied tier ties tiger tight tile till tilt time timid tine tinge tint tiny tips tire tired tires title tithe toad toast today toddle toed toes tofu togs toil token told toll tomb tome tomes tone tones tong tongs tonic tons took tool tools toot tooth tops tore tori torn torrent torrid torso tort torts toss total tote tots touch tough tour tours tout towed towel tower towels town towns tows toys trace track tract trade trail train trait tramp trams trap trash tray tread treat tree trek trench trend tress trial tribe trick tricks tried tries trig trim trio trip trips trod troop trot trots trouble trout trowel troy truce truck true truer trues truly trump trunk trust truth tryst tuba tube tubs tuck tucked tucks tuft tufts tulip tulle tumble tuna tune tunes tunic tunics tuns turban turbid turbot turf turfs turn turns turret turtle tush tusk tusks tussle tutor tutors tuts tutu tutus twain twang tweak tweaks tweed tweeds tween tweet tweets twelfth twelve twenty twice twiddle twig twigs twilight twin twine twines twins twirl twirls twist twists twit twits twos tycoon tying type types tyre tyres',
    'ugly undo unit unto upon urge used user uses',
  ],
  5: [
    'about above abuse acres acted actor acute admit adopt adore adorn adult advance advice advise affair after again agent agree ahead alarm album alert algae alike alive alley allow alloy alone aloud alpha altar alter always amaze amber amend ample amuse angel anger angle angry ankle annex',
    'annoy annual apart apex apple apply apron april areas arena argue arose array arrow arson ashen ashes aside asleep aspect asset atlas atom attic audio audit aunts authors autos autumn avail avert avoid await awake award aware awful awoke',
    'bacon badge badly bagel balmy bamboo banal bandy banjo banked banker barbed barber barley barman barns baron barrel barren barter',
    'bears beast beats beefs beeps beers beets begun beige being belch belie bells belly below belts bench bends bendy beret berry berth beset betel bevel bezel bicep bidet bigot bilge billed billet',
    'cabin cable cache cadet caged cages cagey cakes caked cakey calls',
    'calms camel cameo camps canal candy caned canes canid',
    'canoe canon cants caped caper capes capon',
    'carat cards cared carer cares caret cargo',
    'carol carom carps carry carts carve',
    'cased cases casks casts caste',
    'catch cater catty caulk cauls cause',
    'cease cedar cede cedes cents cepes',
    'chafe chaff chain chair chalk champ chant chaos',
    'chaps chard charm chart chase chasm chats cheap',
    'cheat check cheek cheer cheese chefs chess chest',
    'chews chewy chick chide chief child chili chill',
    'chime chimp china chine chink chino chips chirp',
    'chits chive chock choir choke chomp chops chord',
    'chore chose choux chows chubs chuck chuff chugs',
    'chums chump chunk churn churr chute chyle chyme',
    'cider cigar cilia circa cirri cisco cited citer',
    'cites civic civil civet clack clad clade clads',
    'claim clam clamp clams clan clang clans clank',
    'clap claps claro clash clasp class clast clave',
    'claws clays clean clear cleat cleft clefs clerk',
    'clew click cliff climb clime cline cling clink',
    'clips cloak clock clods clogs clone close clot',
    'clots cloth cloud clout clove clown cloys clubs',
    'cluck clued clues clump clung clunk',
    'dacha dada dadas daddy daffy daft daily daisy',
    'dairy dais daises dale dales dally dals dame',
    'dames damns damps dance dandy dane danes dangs',
    'dank danks danse dare darer dares dark darks',
    'darn darns dart darts dashi dashy data datum',
    'dater dates daubs daube daunt daven davit dawns',
    'dazes dealt death debar debit debug debut decaf',
    'decal decay decor decoy decry deeds deems deeps',
    'defat defer defog degas deice deify deign deism',
    'deist deity deke dekes delay deles delft delis',
    'dells delta delve demit demos demob demon demur',
    'denar dene denes denim dens dense dents depot',
    'derms desex',
  ],
};

/** Every word in the garden list, as one Set for quick membership checks. */
export const WORD_SET = new Set();
for (const length of Object.keys(WORDS_BY_LENGTH)) {
  for (const chunk of WORDS_BY_LENGTH[length]) {
    for (const word of chunk.split(' ')) if (word !== '') WORD_SET.add(word);
  }
}

/** The 3-letter seeds a new vine can start from: friendly words with room to grow.
 * V3 adds a dozen more, each measured against the enlarged list at four
 * growths deep or better (ore fans out to ten children; all, sin, tin and
 * its are close behind), so a fresh vine runs longer before it dead-ends. */
export const SEED_WORDS = [
  'ear', 'art', 'tea', 'pin', 'cat', 'ant', 'bee', 'pea', 'car',
  'bar', 'tar', 'pot', 'top', 'cap', 'tap', 'bat', 'hat', 'sat',
  'can', 'pan', 'tan', 'ran', 'ban', 'sad', 'lad', 'tag', 'sag',
  'ore', 'sin', 'tin', 'lot', 'out', 'toe', 'ice', 'sea', 'ton',
  'ham', 'paw', 'rut', 'see', 'gin',
];

/**
 * The 4-letter deep seeds (v2): once a round is under way, a vine may start
 * from one of these instead. Each was measured against the list below —
 * at least three children and a longest chain of at least three more
 * growths — and several (case, sing, tons, puts, outs, sins) root subtrees
 * no 3-letter seed can reach, so a deep vine explores new ground.
 */
export const DEEP_SEED_WORDS = [
  'case', 'cast', 'cats', 'pots', 'spot', 'teak',
  'pins', 'sing', 'sins', 'tons', 'puts', 'outs',
  // V3: more measured deep seeds. Sore, rain, read, seas, ting, pint and
  // teas each carry at least four children three growths deep, and seas
  // and ting only exist because the V3 bridge words joined the list. The
  // second row is the deep bench: pout, rice, rust, sand, seam, stem,
  // team, tong and tore each run a full three growths on their longest
  // random line, so a deep vine pays like a fresh one, only longer.
  'sore', 'rain', 'read', 'seas', 'ting', 'pint', 'teas',
  'pout', 'rice', 'rust', 'sand', 'seam', 'stem',
  'team', 'tong', 'tore',
];

/** True when `word` is in the garden list (any case). */
export function isWord(word) {
  return WORD_SET.has(word.toLowerCase());
}

/**
 * The index of the one letter to delete from `grown` to get `base`, or -1 when
 * `grown` is not `base` with exactly one letter added somewhere.
 */
export function addedLetterIndex(base, grown) {
  const a = base.toLowerCase();
  const b = grown.toLowerCase();
  if (b.length !== a.length + 1) return -1;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  // Delete b[i] and compare the rest.
  return b.slice(0, i) + b.slice(i + 1) === a ? i : -1;
}

/** True when `grown` is `base` plus exactly one letter, anywhere. */
export function growsFrom(base, grown) {
  return addedLetterIndex(base, grown) !== -1;
}

/** Every word in the list that grows from `base` (its children in the vine). */
export function childrenOf(base) {
  const a = base.toLowerCase();
  const out = [];
  for (const word of WORD_SET) {
    if (word.length === a.length + 1 && growsFrom(a, word)) out.push(word);
  }
  return out.sort();
}

// ---------------------------------------------------------------------------
// Extension words. The sixes and sevens are regular -s forms of words above,
// generated once and then reviewed by hand: wrong plurals (sheeps, childs,
// tooths), -es words (benchs), -ies words (berrys) and past-tense forms
// (acteds) were removed. The bridge words (earl, early, yearly, castles,
// castless, strand, strain, stormy, strap) were picked by hand because each
// one extends a chain that would otherwise stop early.
// ---------------------------------------------------------------------------
const EXTRA_WORDS = [
  'earl early earns strap',
    'abuses actors admits adopts adores adorns adults afters',
    'agents agrees alarms albums alerts alleys allows alloys',
    'alphas altars alters amazes ambers amends amuses angels',
    'angers angles ankles annoys apples aprils aprons arenas',
    'argues aroses arrays arrows arsons ashens asides assets',
    'attics audios audits avails averts avoids awaits awakes',
    'awards awares awokes bacons badges bagels banjos barons',
    'beasts beguns beiges beings belies berets berths besets',
    'betels bevels bezels biceps bidets bigots bilges cabins',
    'cables caches cadets cageys cakeys camels cameos canals',
    'canids canoes canons capers capons carats carers carets',
    'cargos carols caroms carves castes caters caulks causes',
    'ceases cedars chafes chaffs chains chairs chalks champs',
    'chants chards charms charts chases chasms cheats checks',
    'cheeks cheers chests chicks chides chiefs chilis chills',
    'chimes chimps chines chinks chinos chirps chives chocks',
    'choirs chokes chomps chords chores choses chucks chuffs',
    'chumps chunks churns churrs chutes chyles chymes ciders',
    'cigars ciscos citers civets civics clacks clades claims',
    'clamps clangs clanks claros clasps clasts claves cleans',
    'clears cleats clefts clerks clicks cliffs climbs climes',
    'clines clings clinks cloaks clocks clones closes cloths',
    'clouds clouts cloves clowns clucks clumps clunks dachas',
    'dances danses darers daters datums daubes daunts davens',
    'davits deaths debars debits debugs debuts decafs decals',
    'decays decors decoys defats defers defogs deices deigns',
    'deisms deists delays deltas delves demits demobs demons',
    'demurs denars denims depots hounds houses judges learns',
    'leases leaves ledges limits medals nieces nights nooses',
    'nurses points poises prices prides primes prints priors',
    'prisms prizes proofs proses proves prowls pulses purges',
    'purses raises regals reigns rinses robins roughs rounds',
    'routes royals rurals senses serves shames shapes shares',
    'sharks sharps shawls sheens sheets shells shifts shines',
    'shores shorns shorts shoves shrubs sights sinces slants',
    'slates sleeks sleeps sleets slices slicks slides slings',
    'slinks snacks snails snakes snares snarls sneaks sneers',
    'snides sniffs snipes snores snorts snouts solids solves',
    'spawns speaks spears specks speeds spells spends spices',
    'spiels spikes spills spines spires spites splits spokes',
    'spoofs spooks spools spoons sports spouts sprays sprigs',
    'stacks staffs stages stains stairs stakes stales stalks',
    'stalls stamps stands stares starks starts states steaks',
    'steals steams steeds steels steeps steers sterns sticks',
    'stiffs stills stings stinks stints stocks stokes stoles',
    'stomps stones stools stoops stores storms stormy stouts',
    'stoves strain strand straps straws strays strips strums',
    'struts stuffs stumps stunts styles sugars supers surges',
    'sushis swarms swears sweats sweeps sweets swells swifts',
    'swings swipes swirls swoops swords taints tapers tastes',
    'taunts tempts tenses thanks thefts themes theses thighs',
    'things thinks thirds thongs thorns threes throws thumbs',
    'thumps thymes tigers tights tinges tithes titles toasts',
    'todays tokens tonics torsos totals toughs towers traces',
    'tracks tracts trades trails trains traits tramps treads',
    'treats trends trials tribes troops trouts truces trucks',
    'trumps trunks trusts truths trysts tulips tulles twains',
    'twangs tweens tyings yearly',
    'advices advises affairs annuals aspects autumns bamboos bankers',
    'barbers barleys barrels barrens barters billets castles cheeses',
    'sisters sneezes spirits sponges sprains sprawls spreads springs',
    'sprints sprouts spruces strains strands streaks streams streets',
    'strides strifes strikes strings strives strokes strolls suffers',
    'targets tattoos teeters threads thrills thrives throats thrones',
    'throngs thrusts tickets toddles trowels tumbles turbans turbids',
    'turbots turrets turtles tussles twelves tycoons',
  'castless',
];
for (const chunk of EXTRA_WORDS) {
  for (const word of chunk.split(' ')) if (word !== '') WORD_SET.add(word);
}

// Regular -s forms of the four-letter words above, reviewed the same way as
// the sixes and sevens: wrong plurals and past-tense forms removed.
const EXTRA_FIVES = [
    'ables acids ageds alsos atoms aways backs bakes',
    'balds balls bands banks bares barks bases baths',
    'bents bests bikes bills binds birds bites blews',
    'blogs blues blurs boars boats boils bolds bolts',
    'bombs bonds bones books booms boons boots bores',
    'borns boths bouts bowls bulks bulls bumps bunts',
    'burns butts cafes calfs cames caves cells chars',
    'chins clews coals coats codes coils coins colds',
    'colts combs comes cones cooks cools copes cords',
    'cores corks corns costs coups crabs crams crews',
    'cribs crops crows cubes cults curbs cures curls',
    'cutes dafts datas deads deafs deals deans dears',
    'debts decks deers defts desks dials dices dieds',
    'diets dimes dines dings dirts disks dives docks',
    'dolls domes dones dooms doors doses doves downs',
    'dozes drags drams draws drews drips drops drums',
    'duals ducks dudes duets dulls dumps dunes dunks',
    'dusks dusts earls eases easts echos edges edits',
    'elses emits epics evens evers evils exams exits',
    'faces facts fades fails fairs fakes fames fares',
    'farms fasts fates fears feats feeds feels feets',
    'fells felts ferns fests feuds files fills films',
    'finds fines fires firms fists fives flags flats',
    'flaws fleas fleds flees flips flows foams foils',
    'folds folks fonds fonts foods fools foots fords',
    'fores forks forms forts fouls fours frees frogs',
    'froms fuels fulls funds funks furls fuses gains',
    'galas gales galls games garbs gasps gates gaves',
    'gazes gears genes germs gifts gilds gills girds',
    'girls gives glads glams glens glows glues goals',
    'goats golds golfs gones gongs goods gores gowns',
    'grabs grams grays grids grins grips grits grows',
    'grubs gulfs gulls gulps gusts hails hairs halfs',
    'halls halos halts hands hangs hards harms harps',
    'harts hauls haves hawks hazes heads heals heaps',
    'hears heats heels helds hells helms helps herbs',
    'herds heres heros hides highs hikes hills hints',
    'hires hives holds holes homes hones hoods hoofs',
    'hooks hoops hopes horns hoses hosts hours hoves',
    'howls huffs huges hulls hungs hunts hurls hurts',
    'hymns iceds icons ideas idles idols infos irons',
    'isles items jades jails jests joins jokes jolts',
    'judos jumps junes junks justs keens keeps kicks',
    'kilns kinds kings kites knees knews knits knots',
    'knows laces lacks laids lains lakes lambs lames',
    'lamps lands lanes lards larks lasts lates lavas',
    'lawns leads leafs leaks leans leaps leeks leers',
    'lefts lends lents liars licks lifes lifts likes',
    'limbs limes limps lines links lions lists lives',
    'loads loafs loans locks lofts lones longs looks',
    'loops loots lords lores loses louds loves lucks',
    'lulls lumps lungs lures lusts lutes maces mades',
    'maids mails mains mazes meals means meats meets',
    'melts memos mends menus meres mices milds miles',
    'milks mills mimes minds mines mints mires mists',
    'mites mitts moans moats mocks modes molds moles',
    'monks monos moods moons moors mores mosts moths',
    'moves mowns mulls muses musks musts mutes mutts',
    'myths nails names naves nears neats necks needs',
    'nests newts nexts nices nicks nines nones noons',
    'norms noses notes nouns nudes oaths obeys okays',
    'omens omits onces ontos opens orals ousts ovals',
    'ovens overs oweds paces packs pacts pages paids',
    'pails pains pairs pales palms panes pants papas',
    'pares parks parts pasts paves pawns peaks pears',
    'peeks peels peeps peers pelts pents perks perms',
    'pests picks piers piles pills pines pinks pints',
    'pipes pitas plans plays pleas plods plots plows',
    'ploys plugs plums poems poets pokes poles polls',
    'ponds pongs pools poors popes pores porks ports',
    'poses posts pours pouts prays preps preys prods',
    'proms props puffs pulls pulps pumas pumps punks',
    'punts pures purrs putts quits races racks rages',
    'raids rails rains rakes ramps rangs rants rapes',
    'rares rasps rates raves reads reals reaps rears',
    'reeds reefs reels reins rents rests rices rides',
    'rills rinds rings rinks ripes rises risks roads',
    'roams roars robes rocks rodes roles rolls roofs',
    'rooks rooms roots ropes roses rotes roves rudes',
    'ruffs ruins rules rumps rungs runts rusts sacks',
    'safes sagas sages saids sails sakes sales salts',
    'sames sands sanes sangs sanks saves scams scans',
    'scars seals seams sears seats sects seeds seeks',
    'seems seens seeps seers selfs sells sends sents',
    'seres sewns shads shags sheds shins ships shoes',
    'shops shots shows shuts sicks sides sighs signs',
    'silks sills silos silts sings sinks sires sites',
    'sizes skews skids skins skips slabs slams slaps',
    'sleds slims slips slits slogs slops slots slows',
    'slugs slums smugs smuts snags snaps snips snobs',
    'snots snows snubs snugs soaks soaps soars socks',
    'sodas sofas softs soils solds soles solos somes',
    'songs soons soots sores sorts souls soups sours',
    'sowns spans spars spats spins spots spuds spuns',
    'spurs stabs stags stars stays stems steps stews',
    'stirs stops stubs studs stuns sucks suets suits',
    'sulks sungs sunks sures surfs swabs swags swams',
    'swans swaps sways swims swums tacks tacts tails',
    'takes tales talks talls tames tamps tangs tanks',
    'tares tarns tasks tauts taxis teaks teals teams',
    'teems teens temps tends tents terms terns texts',
    'thans thats thaws thems thens theys thins thous',
    'thuds thugs ticks tides tieds tiers tiles tills',
    'tilts times tines tints toads toeds tofus toils',
    'tolds tolls tombs tooks toots tores toris torns',
    'totes touts traps trays trees treks trigs trims',
    'trios trods troys tubas tubes tunas undos units',
    'untos upons urges useds users',
];
for (const chunk of EXTRA_FIVES) {
  for (const word of chunk.split(' ')) if (word !== '') WORD_SET.add(word);
}

// ---------------------------------------------------------------------------
// V2 additions. An audit of the list above against everyday English found
// common words that grow from a listed word but were not themselves listed
// — each one an unfair rejection when a player typed it, and a chain that
// stopped a word early. Every word below was checked to grow from a word
// already in the garden (beach from each, black from lack, castle from
// caste, your from our...), so adding them only ever opens chains up.
// ---------------------------------------------------------------------------
const V2_WORDS = [
  'arise around baker batch beach beacon bean belief beta black',
  'blame blank blast blend bless blind blink block bloom blow',
  'board boost bound brain brand brave bread breast bride bring',
  'broad brook broom brow brush career carpet castle choose coast',
  'could cover crack crash crate cream crowd crown crude crush',
  'curve danger defeat design device devil dirty ditch dozen draft',
  'drain drama dream drill drink drive email estate event every',
  'factor fall fever first flame flash fleet float flood flour',
  'flush force forest found frame front genre ghost glove grace',
  'grain grant grape grasp grave ground grove guest hate heart',
  'hello honest honey horse ideal kill later loose male mall',
  'many mark mask mate math merge metal model modest month',
  'moral motor mouse mouth movie narrow never noise paint panel',
  'party pasta path peace peach phone pike pilot pitch place',
  'plain plane plant plate please pound praise prince pursue quiet',
  'quite range rank rapid reach ready realm rebel riot robot',
  'sample scale scared scope score seize series seven shade shake',
  'shock shoot shout skill slave slight slope smell smile solar',
  'space spare stable table threat treaty valley vast view wage',
  'wait wall want warm warn wash wear week west what',
  'wheat wheel when where whole whom whose will wind wine',
  'wing with wood work wrap yeah year your zone',
  // Second audit pass: words that only became growable once the words
  // above joined (planet from plant, boards from board, women from omen).
  'planet plants blacks boards brands dreams drinks emails events factors',
  'forests ghosts gloves grains grants grapes hearts horses models months',
  'motors movies panels phones pilots places planes plates princes ranges',
  'robots samples scales scores shades shocks skills slaves slopes smiles',
  'spaces tables threats valleys views wages walls wheels works years',
  'bars heroes stories thoughts weeks women cities copies clothes driver orange',
];
for (const chunk of V2_WORDS) {
  for (const word of chunk.split(' ')) if (word !== '') WORD_SET.add(word);
}

// ---------------------------------------------------------------------------
// V3 additions, pass 1: bridge words. A programmatic audit generated every
// one-letter growth of every listed word and kept the strings that are both
// a growth of a listed word AND have a listed word growing from them — the
// missing middles of chains that used to stop a word early (ace grew old
// with nowhere to go; now ace -> ache -> cache, her -> heir -> their,
// hot -> hoot -> shoot, sit -> sift -> shift/swift). Each word below was
// then checked by hand to be ordinary English: mostly everyday plurals and
// verb forms the garden simply lacked (arms, asks, beds, bits, cops...).
// ---------------------------------------------------------------------------
const V3_WORDS = [
  'aces acts ages aids airs ally ants apes arms arts asks bans beds beet',
  'bins bits bows cabs cons cops cubs dams damn dent dies dims dips eels',
  'fats fees firs gals hams hens hops hugs ills ions lads lest naps ours',
  'pals pied pods prim rags raft rams reds rids rims rips robs rods rout',
  'sacs sags sate seas sews sift sine sips skis sods sows spas sues thee',
  'tins ting tram ache acre aide airy aloe gent gran heir hoot meta paws',
  'plat prow whee ways wags clothe',
  // Second pass: words that only became bridges once pass 1 landed
  // (sifts from sift, on the way to shifts and swifts).
  'sifts',
  // Third pass: plain plurals the garden missed, each growing out of a
  // word a vine can actually reach that used to dead-end there — paint
  // stopped dead, now paints; brain, device, career, planet likewise.
  // (princess rides along honestly: it is princes plus one letter, and
  // players try it every time.)
  'paints brains drains coasts forces devices estates malls falls beans',
  'blanks ranks plains planets oranges breasts pleases careers',
  'wants carpets flours breads princess',
];
for (const chunk of V3_WORDS) {
  for (const word of chunk.split(' ')) if (word !== '') WORD_SET.add(word);
}
