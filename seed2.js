// Appends extra categories to data/questions.json (ids x1, x2, ...). Idempotent: skips existing ids/texts.
const fs = require('fs'), F = __dirname + '/data/questions.json';
const D = { E: 'easy', M: 'medium', H: 'hard' };
const RAW = `
#Sports/Football
E|Which country has won the most men's FIFA World Cups?|Brazil|Germany|Italy|Argentina|Brazil has won it five times.
E|Which club is nicknamed the Red Devils?|Manchester United|Liverpool|Arsenal|Bayern Munich|They play at Old Trafford.
M|Who has won the most Ballon d'Or awards?|Lionel Messi|Cristiano Ronaldo|Michel Platini|Johan Cruyff|Messi won his eighth in 2023.
M|Which African country reached the 2022 World Cup semi-finals?|Morocco|Senegal|Cameroon|Ghana|Morocco was the first African team to get that far.
M|Which Egyptian star plays for Liverpool and is nicknamed the Egyptian King?|Mohamed Salah|Sadio Mane|Riyad Mahrez|Victor Osimhen|He joined Liverpool in 2017.
H|Which country hosted the first Africa Cup of Nations in 1957?|Sudan|Egypt|Ghana|Nigeria|Only three teams played in it.
H|Who scored the "Hand of God" goal in 1986?|Diego Maradona|Pele|Zinedine Zidane|Gary Lineker|He scored it against England.
#Sports/Athletics & Other
E|How many rings are on the Olympic flag?|5|4|6|7|They represent the five inhabited continents.
E|In which sport do you score a touchdown?|American football|Basketball|Cricket|Golf|A touchdown is worth six points.
M|How long is a marathon?|42.195 km|40 km|45 km|21 km|The distance was set at the 1908 London Olympics.
M|Which country dominates Olympic and world marathon running?|Kenya and Ethiopia|Japan|Brazil|Canada|Eastern African runners hold most top times.
M|Which sport uses a shuttlecock?|Badminton|Tennis|Squash|Table tennis|Feathered shuttlecocks fly over a 1.55 m net.
M|Who is the Jamaican sprinter nicknamed Lightning Bolt?|Usain Bolt|Asafa Powell|Yohan Blake|Shelly-Ann Fraser-Pryce|He won eight Olympic gold medals.
H|Which sport is played at Wimbledon?|Tennis|Cricket|Golf|Rugby|It is played on grass courts.
H|How many players are on a basketball court per team?|5|6|7|4|A team has five players on the court at once.
H|Which boxer was known as The Greatest?|Muhammad Ali|Mike Tyson|Joe Frazier|George Foreman|He won the 1974 Rumble in the Jungle in Kinshasa.
E|Which sport has a "hole in one"?|Golf|Tennis|Snooker|Bowling|It means sinking the ball from the tee in one stroke.
#General Knowledge/Everyday
E|How many days are in a week?|7|5|6|8|The seven-day week dates back to ancient Babylon.
E|What colour do you get by mixing blue and yellow?|Green|Purple|Orange|Brown|Both are primary colours.
E|How many hours are in a day?|24|12|48|36|Earth rotates once about every 24 hours.
E|Which month has the fewest days?|February|April|June|September|It has 28 days, or 29 in a leap year.
E|How many sides does a hexagon have?|6|5|7|8|Honeycomb cells are hexagons.
M|What is the largest planet in our solar system?|Jupiter|Saturn|Neptune|Earth|Its Great Red Spot is a storm bigger than Earth.
M|Which metal is liquid at room temperature?|Mercury|Iron|Lead|Copper|It is also called quicksilver.
M|How many bones does an adult human have?|206|150|300|180|Babies are born with around 270 bones.
M|What is the longest river in the world by most measures?|Nile|Amazon|Yangtze|Mississippi|Some measurements put the Amazon slightly longer.
M|What is the national language of Brazil?|Portuguese|Spanish|English|French|Brazil was colonised by Portugal.
H|What is the capital of Australia?|Canberra|Sydney|Melbourne|Perth|Canberra was purpose-built as the capital.
H|Which is the only continent with no permanent population?|Antarctica|Australia|Europe|Greenland|Only researchers stay there temporarily.
H|How many players are on a rugby union team on the pitch?|15|11|13|7|Rugby sevens uses seven players.
H|Which number is a dozen dozen called?|Gross|Score|Myriad|Century|A gross is 144.
#General Knowledge/Language & Money
E|What is the currency of Kenya?|Kenyan shilling|Rand|Naira|Cedi|It is divided into 100 cents.
E|What is the currency of the United Kingdom?|Pound sterling|Euro|Dollar|Franc|It is the oldest currency still in use.
M|What is the currency of Nigeria?|Naira|Cedi|Rand|Shilling|The symbol is ₦.
M|What is the currency of South Africa?|Rand|Pula|Kwacha|Birr|It is named after the Witwatersrand.
M|What is the currency of Ghana?|Cedi|Naira|Dalasi|Leone|Cedi means cowry shell.
M|Which language is spoken in Brazil?|Portuguese|Spanish|Brazilian|Italian|It is the largest Portuguese-speaking country.
H|What is the currency of Ethiopia?|Birr|Shilling|Dinar|Pound|It has been used for over a century.
H|What is the currency of Tanzania?|Tanzanian shilling|Kwacha|Birr|Metical|Swahili is the national language there.
#Science & Nature/Space & Earth
E|Which planet do we live on?|Earth|Mars|Venus|Mercury|Earth is the third planet from the Sun.
E|What is the closest star to Earth?|The Sun|Sirius|Polaris|Proxima Centauri|It is about 150 million km away.
E|What force keeps us on the ground?|Gravity|Magnetism|Friction|Wind|Gravity pulls objects towards each other.
M|How many planets are in our solar system?|8|9|7|10|Pluto was reclassified as a dwarf planet in 2006.
M|What is the Earth's largest desert (including polar ones)?|Antarctica|Sahara|Gobi|Arabian|It is a polar desert, with very little precipitation.
M|What gives the sky its blue colour?|Scattering of sunlight|Reflection from oceans|Ozone|Dust|Short blue wavelengths scatter most.
M|What is the boiling point of water at sea level?|100 °C|90 °C|120 °C|80 °C|Water boils at lower temperatures on high mountains.
H|What is the most abundant gas in Earth's atmosphere?|Nitrogen|Oxygen|Carbon dioxide|Argon|It makes up about 78 percent.
H|Which planet spins on its side?|Uranus|Neptune|Saturn|Mars|Its axis is tilted about 98 degrees.
H|What type of rock is formed from cooled lava?|Igneous|Sedimentary|Metamorphic|Marble|Basalt is a common example.
#Science & Nature/Human Body
E|Which organ pumps blood around the body?|Heart|Lungs|Liver|Kidney|It beats about 100,000 times a day.
E|How many senses do humans traditionally have?|5|4|6|7|Sight, hearing, smell, taste and touch.
M|Which vitamin do we get from sunlight?|Vitamin D|Vitamin C|Vitamin A|Vitamin B12|Skin makes it when exposed to UV light.
M|What carries oxygen in red blood cells?|Haemoglobin|Insulin|Collagen|Keratin|It also gives blood its red colour.
H|Which part of the brain controls balance?|Cerebellum|Cortex|Hippocampus|Thalamus|It sits at the back of the skull.
H|What is the smallest bone in the human body?|Stapes|Femur|Hyoid|Patella|It is in the middle ear.
#Animals/Wildlife
E|What is the tallest animal in the world?|Giraffe|Elephant|Camel|Ostrich|A giraffe can reach about 5.5 metres.
E|What is the largest land animal?|African elephant|Rhino|Hippo|Giraffe|Males weigh up to six tonnes.
E|Which animal is known for its black and white stripes?|Zebra|Tiger|Okapi|Badger|No two zebras have the same stripes.
M|Which is the fastest land animal?|Cheetah|Lion|Leopard|Pronghorn|It can reach about 100 km/h in short bursts.
M|What is a baby kangaroo called?|Joey|Cub|Kit|Pup|It lives in its mother's pouch.
M|Which are the Big Five safari animals? Pick the correct set.|Lion, leopard, rhino, elephant, buffalo|Lion, tiger, bear, wolf, fox|Zebra, giraffe, hippo, cheetah, hyena|Gorilla, lion, rhino, croc, eagle|The name comes from the hardest animals to hunt on foot.
M|Which bird cannot fly and is the largest in the world?|Ostrich|Emu|Penguin|Kiwi|It can run at about 70 km/h.
H|How many hearts does an octopus have?|3|1|2|8|Two pump blood to the gills and one to the body.
H|Which mammal lays eggs?|Platypus|Bat|Otter|Pangolin|Echidnas lay eggs too.
H|What is a group of lions called?|Pride|Pack|Herd|Troop|Prides are mostly related females and cubs.
#Technology/Computers & Internet
E|What does "WiFi" let you do?|Connect wirelessly to the internet|Charge a phone|Print photos|Make toast|It uses radio waves.
E|Which company makes the iPhone?|Apple|Samsung|Google|Nokia|The first iPhone launched in 2007.
M|What does "CPU" stand for?|Central Processing Unit|Computer Power Unit|Central Program Unit|Core Peripheral Utility|It is the brain of a computer.
M|Which Kenyan mobile money service launched in 2007?|M-Pesa|Airtel Money|T-Kash|Equitel|It revolutionised payments across Africa.
M|What does "HTTP" stand for?|HyperText Transfer Protocol|High Transfer Text Process|Hyper Tool Transfer Page|Host Text Transport Protocol|It is the web's basic protocol.
M|Who founded Microsoft with Paul Allen?|Bill Gates|Steve Jobs|Mark Zuckerberg|Elon Musk|It was founded in 1975.
H|What does "AI" stand for?|Artificial Intelligence|Automated Internet|Advanced Input|Applied Interface|Chatbots are one popular kind.
H|Which programming language is named after a snake?|Python|Java|Ruby|Swift|It is named after Monty Python.
H|Who invented the World Wide Web?|Tim Berners-Lee|Bill Gates|Steve Wozniak|Vint Cerf|He proposed it in 1989.
E|What is the most-used search engine in the world?|Google|Bing|Yahoo|DuckDuckGo|Its name comes from the maths term googol.
#History/World
E|Which civilisation built Machu Picchu?|Inca|Aztec|Maya|Olmec|It is in the Andes of Peru.
M|Who was the first President of the United States?|George Washington|Abraham Lincoln|Thomas Jefferson|John Adams|He served from 1789 to 1797.
M|In which year did the French Revolution begin?|1789|1799|1776|1815|The Bastille was stormed on 14 July 1789.
M|Which queen ruled Britain for 70 years?|Elizabeth II|Victoria|Elizabeth I|Anne|She reigned from 1952 to 2022.
M|Who was the leader of Nazi Germany?|Adolf Hitler|Otto von Bismarck|Kaiser Wilhelm II|Erwin Rommel|World War II lasted from 1939 to 1945.
H|Which ancient wonder stood at Alexandria?|Lighthouse (Pharos)|Colossus|Hanging Gardens|Temple of Artemis|It guided ships for centuries.
H|Who was the African queen who fought the Romans?|Cleopatra|Nefertiti|Nzinga|Yaa Asantewaa|She ruled Egypt as the last Ptolemaic queen.
H|Which wall separated East and West Berlin?|Berlin Wall|Great Wall|Wailing Wall|Hadrian's Wall|It stood from 1961 to 1989.
H|Who was the first woman to win a Nobel Prize?|Marie Curie|Rosalind Franklin|Mother Teresa|Ada Lovelace|She won in Physics (1903) and Chemistry (1911).
#History/African Leaders
E|Who was South Africa's anti-apartheid leader jailed for 27 years?|Nelson Mandela|Steve Biko|Desmond Tutu|Oliver Tambo|He was freed in 1990.
M|Who was Egypt's president known for nationalising the Suez Canal?|Gamal Abdel Nasser|Anwar Sadat|Hosni Mubarak|Mohamed Morsi|He did so in 1956.
M|Who led Ghana to independence?|Kwame Nkrumah|Jerry Rawlings|Kofi Annan|John Mahama|Ghana was the first sub-Saharan colony to become independent.
H|Which Ugandan president ruled from 1971 to 1979?|Idi Amin|Milton Obote|Yoweri Museveni|Yusuf Lule|He was ousted by Tanzanian forces.
H|Which Zambian leader was the country's first president?|Kenneth Kaunda|Frederick Chiluba|Levy Mwanawasa|Michael Sata|He led from 1964 to 1991.
#Geography/World
E|Which is the largest country in the world by area?|Russia|Canada|China|USA|It spans eleven time zones.
E|Which continent is Kenya in?|Africa|Asia|Europe|South America|Kenya is on the east coast.
M|Which river flows through Cairo?|Nile|Niger|Congo|Zambezi|Cairo sits at the start of the Nile Delta.
M|Which is the largest ocean?|Pacific|Atlantic|Indian|Arctic|It holds more than half of Earth's free water.
M|Which country has the most people (2024 estimates)?|India|China|USA|Indonesia|India passed China in 2023.
M|Which mountain range separates Europe from Asia?|Ural Mountains|Alps|Andes|Himalayas|They run through Russia and Kazakhstan.
H|Which is the world's driest desert (non-polar)?|Atacama|Sahara|Kalahari|Namib|Some of its weather stations have never recorded rain.
H|Which African country has the most pyramids?|Sudan|Egypt|Libya|Ethiopia|Sudan has more than Egypt.
H|Which African lake is the deepest?|Lake Tanganyika|Lake Victoria|Lake Malawi|Lake Turkana|It is the second deepest lake in the world.
H|Which waterfall is known locally as "The Smoke That Thunders"?|Victoria Falls|Niagara Falls|Iguazu Falls|Angel Falls|It is on the border of Zambia and Zimbabwe.
#Food & Drink/Around the World
E|Which country is famous for pizza?|Italy|France|Spain|Greece|Pizza Margherita was named after a queen.
E|Sushi comes from which country?|Japan|China|Thailand|Korea|It is usually made with vinegared rice.
E|Which fruit is known for keeping the doctor away?|Apple|Banana|Orange|Grape|An old saying, "an apple a day".
M|What is the main ingredient of guacamole?|Avocado|Tomato|Pea|Cucumber|It is from Mexico.
M|Which spice is the most expensive by weight?|Saffron|Cinnamon|Vanilla|Cardamom|It comes from crocus flowers.
M|Which West African dish features rice cooked in tomato sauce?|Jollof rice|Fufu|Egusi|Waakye|The jollof wars between Nigeria and Ghana are famous.
M|Which drink is made from coffee beans originating in Ethiopia?|Coffee|Tea|Cocoa|Maté|Ethiopia is the birthplace of coffee.
H|Which country is the biggest producer of tea in Africa?|Kenya|Tanzania|Uganda|Malawi|Kenyan tea is exported worldwide.
H|Which nut is used to make marzipan?|Almond|Peanut|Cashew|Walnut|It is also used in Christmas cakes.
H|Which cheese is traditionally on a Greek salad?|Feta|Cheddar|Gouda|Brie|Feta is made from sheep or goat milk.
#Books & Art/Literature
E|Who wrote "Things Fall Apart"?|Chinua Achebe|Wole Soyinka|Ngugi wa Thiong'o|Chimamanda Adichie|It was published in 1958.
E|Who wrote the Harry Potter books?|J.K. Rowling|Roald Dahl|Stephen King|C.S. Lewis|The series has sold over 500 million copies.
M|Which Kenyan author wrote "Weep Not, Child"?|Ngugi wa Thiong'o|Meja Mwangi|Binyavanga Wainaina|Marjorie Oludhe|It was the first major English novel by an East African.
M|Who wrote "Romeo and Juliet"?|William Shakespeare|Charles Dickens|Jane Austen|Mark Twain|It was written in the 1590s.
M|Which Nigerian writer won the Nobel Prize in Literature in 1986?|Wole Soyinka|Chinua Achebe|Ben Okri|Buchi Emecheta|He was the first African Nobel laureate in literature.
H|Which Kenyan wrote the memoir "One Day I Will Write About This Place"?|Binyavanga Wainaina|Yvonne Owuor|Ngugi wa Thiong'o|Wangari Maathai|He founded Kwani? magazine.
H|Who painted the Mona Lisa?|Leonardo da Vinci|Michelangelo|Raphael|Van Gogh|It hangs in the Louvre in Paris.
H|Who wrote "Americanah"?|Chimamanda Ngozi Adichie|Buchi Emecheta|Tsitsi Dangarembga|Nawal El Saadawi|It was published in 2013.
#Books & Art/Art & Culture
E|Which colours are primary colours (paint)?|Red, yellow, blue|Red, green, blue|Black, white, grey|Orange, green, purple|All other colours can be mixed from them.
M|Which artist painted "Starry Night"?|Vincent van Gogh|Claude Monet|Pablo Picasso|Salvador Dali|He painted it in 1889.
M|The Maasai are known for beaded jewellery from which region?|East Africa|West Africa|North Africa|Southern Africa|Different colours carry different meanings.
H|Which instrument is the Kenyan "nyatiti"?|A lyre|A drum|A flute|A trumpet|It is a traditional Luo eight-string lyre.
H|Which African art form uses wax-print fabric called?|Ankara|Kikoy|Kanga|Dashiki|Ankara prints are popular across West Africa.
`;
const GEN = [
 ['Geography','Capitals of Asia','Japan:Tokyo,China:Beijing,India:New Delhi,Thailand:Bangkok,Vietnam:Hanoi,Indonesia:Jakarta,South Korea:Seoul,Pakistan:Islamabad,Philippines:Manila,Malaysia:Kuala Lumpur,Nepal:Kathmandu,Bangladesh:Dhaka,Iraq:Baghdad,Saudi Arabia:Riyadh,Iran:Tehran', c=>`What is the capital of ${c}?`],
 ['General Knowledge','Currencies','Japan:Yen,India:Rupee,Switzerland:Franc,Russia:Ruble,China:Yuan,Mexico:Peso,Turkey:Lira,Egypt:Egyptian pound,Uganda:Ugandan shilling,Zambia:Kwacha,Botswana:Pula,Morocco:Dirham,Algeria:Dinar,Brazil:Real,Poland:Zloty,South Korea:Won', c=>`What is the currency of ${c}?`],
 ['Geography','Capitals of the Americas & Europe','Canada:Ottawa,Brazil:Brasília,Argentina:Buenos Aires,Chile:Santiago,Peru:Lima,Colombia:Bogotá,Cuba:Havana,Jamaica:Kingston,Norway:Oslo,Sweden:Stockholm,Poland:Warsaw,Portugal:Lisbon,Austria:Vienna,Hungary:Budapest,Czechia:Prague,Ireland:Dublin', c=>`What is the capital of ${c}?`],
];
const data = JSON.parse(fs.readFileSync(F, 'utf8'));
const have = new Set(data.map(q => q.q.toLowerCase())), ids = new Set(data.map(q => q.id));
let n = data.filter(q => q.id[0] === 'x').length, added = 0, cat = '', sub = '';
const add = o => { if (have.has(o.q.toLowerCase())) return; have.add(o.q.toLowerCase()); o.id = 'x' + (++n); data.push(o); added++; };
for (const line of RAW.split('\n')) {
  if (!line.trim()) continue; if (line[0] === '#') { [cat, sub] = line.slice(1).split('/'); continue; }
  const [d, q, a, w1, w2, w3, fact] = line.split('|'); add({ cat, sub, diff: D[d], q, a, w: [w1, w2, w3], fact });
}
const pick = (arr, k, not) => arr.filter(x => x !== not).sort(() => Math.random() - .5).slice(0, k);
for (const [c, s, list, mk] of GEN) {
  const pairs = list.split(',').map(x => x.split(':')), ans = pairs.map(p => p[1]);
  pairs.forEach(([k, a], i) => add({ cat: c, sub: s, diff: i % 3 ? 'medium' : 'easy', q: mk(k), a, w: pick(ans, 3, a), fact: `${a} is the answer for ${k}.` }));
}
fs.writeFileSync(F, JSON.stringify(data, null, 1)); console.log('added', added, 'total', data.length);
