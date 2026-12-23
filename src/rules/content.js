// Everything written by hand. Generators mix these.
export const NUM=['no','one','two','three','four','five','six','seven','eight','nine','ten'];
export const cap=s=>s[0].toUpperCase()+s.slice(1);

export const CLIENTS=['Count Wobble','Captain Soup','Grandma Voltage','The Lake Monster Fan Club','The Museum of Spoons','Mayor Pickle','A very tall child','The Night Bakery','Duchess Marmalade','Two raccoons in a coat','The Moon Tourist Board','Uncle Thunder','The Quiet Choir','Professor Gravy','A suspicious pigeon','The Upside-Down Hotel','Lord Biscuit','The Fog Company','Aunt Catastrophe','The Haunted Launderette','Baroness Socks','The Left Shoe Society','Dr. Elbow','The Tiny Opera','Inspector Custard','The Volcano Café','A retired wizard','The Goose Union','Madame Sideways','The Midnight Zoo','Old Mr. Trombone','The Cloud Farmers','Sister Turbo','The Invisible Circus','Colonel Pudding','The Whale Taxi Firm','Princess Gravel','The Library of Lost Hats','A ghost named Kevin','The Lighthouse Band','Baby Magnus, aged 1','The Swamp Yacht Club','Cousin Hazard','The Royal Nap Society','The Honest Pirates'];

// Items must have a drawing in ui/art.js
export const ITEMS=[['spoon','spoons'],['teapot','teapots'],['ladder','ladders'],['goose','geese'],['trumpet','trumpets'],['cake','cakes'],['boot','boots'],['umbrella','umbrellas'],['fish','fish'],['candle','candles'],['cactus','cacti'],['balloon','balloons'],['bell','bells'],['skull','skulls'],['lamp','lamps'],['key','keys']];
export const many=(id,n)=>{const i=ITEMS.find(x=>x[0]===id);return n===1?i[0]:i[1]};
export const a=w=>(/^[aeiou]/i.test(w)?'an ':'a ')+w;

export const LIGHT=['yellow','white','pink'],DARK=['blue','red','green','purple'];
export const HATS=['top hat','party hat','bowler','crown'];
export const EXTRAS=['moustache','tail','bow tie','wings','monocle'];
export const SITTERS=['my uncle','our founder','my best goose','the ghost upstairs','my landlord','our mascot','the late Queen of Eels','my twin','the thing in the pond','our goalkeeper','my first wife','the family monster','the man from my dream','our head chef','my lawyer','the bridge troll'];

export const STREETS=['Elm Street','Goose Lane','Harbour Road','Pudding Hill','Fog Row','Lantern Way','Thistle Yard','Owl Crescent','Damp Avenue','Kettle Close','Moat View','Trombone Mews'];
export const FEES=['Smiling fee','Air','Parking (horse)','Thinking time','Fee for this bill','Moonlight tax','Staff snacks','Good vibes','Mystery','Chair rental','Applause','Worry charge'];

export const EVENTS=['Fencing','Soup','Cannon practice','A long nap','Choir','Goose feeding','Dentist','Archery','Pudding','Yodelling','Pirate tax meeting','Hat fitting','Cave tour','Judo','Tea with the enemy','Moat swimming','Ghost inspection','Poetry','Volcano visit','Knife juggling','Apologies','Accordion lesson','Duck racing','Portrait sitting','Spoon polishing','Tightrope'];
export const EXTRA_EVENTS=['Networking','Surprise tango','Feedback session','More soup','Team building','Free bungee jump','Karaoke','A quick chat','Interpretive dance','Second lunch','Staring contest'];
export const WEAR=[['boots','slippers'],['a raincoat','a bathrobe'],['a helmet','a wig'],['gloves','mittens'],['a cape','an apron'],['goggles','an eyepatch'],['armour','pyjamas'],['bells','a scarf']];

export const GUESTS=['Ivy','Boris','Fern','Otto','Pip','Greta','Hugo','Mabelline','Vlad','Nettie','Oskar','Dot','Rufus','Celeste','Gunther','Wilma','Ezra','Bram','Lottie','Ignatz','Olive','Klaus','Petra','Monty'];
export const CRASHERS=['Steve?','A horse','Some guy','The cook','Nobody','Big Lenny','A coat','The band','My mum','A bishop','Also Steve','A mannequin'];
export const FEUDS=['They once shared a boat.','You know why.','There was a duel.','The soup incident.','They both invented the same hat.','He owes her a horse.','We only have one ambulance.','Remember the wedding.'];

export const BEASTS=['Greater Sofa Moth','Whispering Eel','Lesser Doom Hen','Velvet Crab','Moon Badger','Patient Wolf','Singing Slug','Damp Phoenix','Alpine Squid','Marble Toad','Midnight Yak','Glass Otter','Umbrella Bat','Thunder Vole','Reluctant Shark','Paper Bear','Clockwork Newt','Swamp Peacock','Formal Lizard','Shy Kraken'];
export const FACT_NUM=[['has # teeth','Teeth'],['lays # eggs a year','Eggs a year'],['sleeps # hours a day','Sleep, hours a day'],['weighs # pounds','Weight, pounds'],['can jump # feet','Jump, feet'],['lives for # years','Lifespan, years'],['has # known cousins','Known cousins'],['blinks # times a day','Blinks a day'],['was discovered # years ago','Discovered, years ago'],['travels in groups of #','Group size']];
export const FACT_EAT=['socks','thunder','cold soup','ivy','old letters','gravel','candles','pears','other hats','moss','buttons','regret'];
export const FACT_FEAR=['umbrellas','jazz','ladders','the colour beige','Tuesdays','mirrors','geese','applause','stairs','soap','small talk','the moon'];
export const MADE_UP=['Is legally a bird in France','Can do your taxes','Invented the sandwich','Once ran for mayor','Speaks fluent Dutch','Is mostly made of bees','Holds a pilot\'s licence','Has never lost at chess','Is your cousin','Was on the moon first','Can smell the future','Owns a small hotel'];
export const HUSH=[['the smell','Smells of hot pennies'],['the lawsuit','Is being sued by a zoo'],['the bite','Bites. Often. Hard.'],['the bald spot','Has a large bald spot'],['the divorce','Is recently divorced'],['the incident','Ate a lighthouse in 1974']];

export const ODD=[n=>`${cap(NUM[n])} eyes. Yes, ${NUM[n]}.`,n=>`${cap(NUM[n])} eyes. We counted.`,n=>`${cap(NUM[n])} eyes. It's a family thing.`,n=>`${cap(NUM[n])} eyes`,n=>`${cap(NUM[n])} eyes, please`,n=>`Eyes: ${NUM[n]}`];
export const THATS_ALL=["That's everything.",'Nothing else, thanks.',"That's all of it.",'And nothing more.','No extras.'];

export const HAPPY=['is delighted.','wept, in a good way.','has framed it.','told the whole pub.','is doing a small dance.','says it is "acceptable", which is huge.','kissed the envelope.','will name a goat after you.','has stopped shouting.','sent a single perfect potato.','rang the bell of joy.','is showing it to strangers.','says you may live.','has already lost it, but loved it.','hugged the postman.','is speechless. Finally.'];
export const ANGRY={ // by kind, by sort of mistake. # is filled in with what went wrong.
  any:{numbers:['has counted it four times. So has their lawyer.','can count, it turns out.','is standing outside with an abacus.'],missing:['noticed the gap at once.','is staring at where it should be.','would like the rest of it.'],extra:['asked who invited that.','did not order that, and it is looking at them.','is reading it aloud, slowly, in court.'],mixup:['got it backwards and now walks backwards in protest.','says it is right, but for somebody else.','is having a very confusing evening.'],ps:['wrote that P.S. for a reason.','has underlined the P.S. and sent it back with a brick.','says nobody ever reads to the end.']}};
export const WALKED=['got tired of waiting.','has gone to your rival.','fell asleep in the lobby, then left.','left a note. It is just a frown.','grew old, and left.'];
