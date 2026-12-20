// Builds data/questions.json from compact text. Run: node seed.js  (overwrites the file)
const fs = require('fs');
const D = { E: 'easy', M: 'medium', H: 'hard' };
const RAW = `
#Kenyan/History
E|In which year did Kenya gain independence?|1963|1960|1957|1970|Kenya became independent on 12 December 1963.
E|Who was Kenya's first president?|Jomo Kenyatta|Daniel arap Moi|Mwai Kibaki|Tom Mboya|Kenyatta served from 1964 until his death in 1978.
E|Which holiday on 1 June marks Kenya's internal self-rule?|Madaraka Day|Jamhuri Day|Mashujaa Day|Labour Day|Madaraka means "responsibility" and honours 1 June 1963.
E|Mashujaa Day is celebrated on which date?|20 October|12 December|1 June|27 August|It was formerly called Kenyatta Day.
M|Which uprising fought British colonial rule in Kenya in the 1950s?|Mau Mau|Harambee|Nyayo|Jubilee|The Mau Mau uprising ran from 1952 to 1960.
M|Which Kenyan woman won the Nobel Peace Prize in 2004?|Wangari Maathai|Lupita Nyong'o|Grace Ogot|Charity Ngilu|She founded the Green Belt Movement and planted millions of trees.
M|In which year was Kenya's current Constitution promulgated?|2010|2002|2013|2007|It was signed at Uhuru Park on 27 August 2010.
M|The independence constitution talks were held in which city?|London|Nairobi|Paris|Addis Ababa|The Lancaster House conferences took place in 1960 and 1962.
H|Which minister was shot dead on Moi Avenue, Nairobi in July 1969?|Tom Mboya|Pio Gama Pinto|J.M. Kariuki|Robert Ouko|Mboya was a leading independence-era politician.
H|In which year did the failed coup attempt against President Moi take place?|1982|1978|1992|1969|Air force soldiers staged it on 1 August 1982.
H|Who was Kenya's Prime Minister at independence in 1963?|Jomo Kenyatta|Oginga Odinga|Tom Mboya|Daniel arap Moi|Kenya became a republic in 1964 and Kenyatta became president.
#Kenyan/Geography
E|What is the capital city of Kenya?|Nairobi|Mombasa|Kisumu|Nakuru|Nairobi's name comes from a Maasai phrase for "cool water".
E|Which is Kenya's highest mountain?|Mount Kenya|Mount Elgon|Mount Longonot|Kilimanjaro|At 5,199 m it is the second highest mountain in Africa.
E|Which ocean borders Kenya's coast?|Indian Ocean|Atlantic Ocean|Pacific Ocean|Arctic Ocean|Mombasa is the main port on that coast.
M|Which Kenyan lake is the world's largest permanent desert lake?|Lake Turkana|Lake Naivasha|Lake Nakuru|Lake Baringo|It is nicknamed the Jade Sea for its colour.
M|Which park is famous for the Great Wildebeest Migration in Kenya?|Maasai Mara|Tsavo East|Amboseli|Nairobi National Park|Herds cross the Mara River from Tanzania's Serengeti.
M|The equator passes near which Kenyan town?|Nanyuki|Eldoret|Kisii|Voi|Nanyuki sits almost exactly on the equator.
M|Which island town on the Kenyan coast is a UNESCO World Heritage site?|Lamu|Malindi|Kilifi|Watamu|Lamu Old Town is one of the oldest Swahili settlements.
H|Which is Kenya's largest county by area?|Turkana|Marsabit|Wajir|Mandera|Turkana covers about 68,000 square kilometres.
H|Which Kenyan city is Kenya's second largest?|Mombasa|Kisumu|Nakuru|Eldoret|Mombasa is also the country's oldest major city.
#Kenyan/Politics
E|How many counties does Kenya have?|47|42|8|50|The 47 counties were created by the 2010 Constitution.
E|Who was sworn in as Kenya's 5th president in 2022?|William Ruto|Raila Odinga|Uhuru Kenyatta|Musalia Mudavadi|He was sworn in on 13 September 2022.
E|What is Kenya's national motto?|Harambee|Uhuru|Umoja|Nyayo|Harambee means "all pull together".
M|What are the two houses of Kenya's Parliament?|National Assembly and Senate|House of Lords and Commons|Senate and Congress|Majlis and Council|Senators represent counties.
M|Who is the elected head of a Kenyan county government?|Governor|Senator|MCA|Chief|Governors serve five-year terms.
M|Which colour on the Kenyan flag stands for the people?|Black|Red|Green|Yellow|Red is for blood, green for land, white for peace.
H|In which year was the first multiparty election held after the one-party era?|1992|1997|2002|1988|The law banning other parties was repealed in December 1991.
H|Who was Kenya's third president?|Mwai Kibaki|Uhuru Kenyatta|Daniel arap Moi|William Ruto|Kibaki served from 2002 to 2013.
#Kenyan/Sheng & Language
E|In Sheng, what does "mulla" mean?|Money|Food|Friend|Car|"Mulla" is also the name of a Kenyan music group, Camp Mulla.
E|In Sheng, what is a "mathree"?|A public minibus|A phone|A house|A police officer|Matatus are Nairobi's famous colourful minibuses.
E|"Niaje" is a Sheng greeting meaning what?|How are you|Goodbye|Thank you|I am hungry|A common reply is "Poa".
E|What is "maji" in Swahili?|Water|Fire|Bread|Meat|Maji also appears in "Maji ya Chai".
E|What does "Karibu" mean in Swahili?|Welcome|Goodbye|Sorry|Please|It is the first word many visitors learn.
M|In Sheng, what is a "mbogi"?|A group of friends|A vegetable seller|A motorbike|A party|The word comes from the Swahili for vegetables.
M|In Sheng, what does "dem" mean?|Girl|Boy|Father|Teacher|"Buda" is Sheng for father.
M|What does "Asante sana" mean?|Thank you very much|Good morning|See you later|You are welcome|"Sana" means "very".
H|What is "nane" in Swahili numbers?|Eight|Nine|Six|Four|"Tisa" is nine.
H|What does "kesho" mean in Swahili?|Tomorrow|Yesterday|Today|Now|"Jana" is yesterday.
#Kenyan/Food
E|Which maize and beans dish is a Kenyan staple?|Githeri|Jollof|Fufu|Injera|Githeri is often cooked with potatoes and carrots.
E|What is Kenya's stiff maize-flour staple called?|Ugali|Chapati|Mandazi|Pilau|Ugali is eaten with sukuma wiki or meat.
E|What does "nyama choma" mean?|Roasted meat|Fried fish|Boiled eggs|Stewed beans|It is a social meal enjoyed across Kenya.
M|Mukimo is a mash of potatoes, greens and what?|Maize|Rice|Cassava|Millet|It is a Central Kenya favourite.
M|Which fried sweet dough snack is flavoured with cardamom?|Mandazi|Samosa|Bhajia|Kaimati|Mandazi is a classic tea-time snack.
M|Which spiced rice dish is popular on the Kenyan coast?|Pilau|Githeri|Matoke|Ugali|Pilau gets its aroma from pilau masala.
H|What does "sukuma wiki" literally mean?|Stretch the week|Push the day|Green leaf|Hungry man|The cheap collard greens help stretch a weekly budget.
H|Which Lake Victoria fish is commonly served fried with ugali?|Tilapia|Salmon|Cod|Haddock|Kisumu's fish stalls are famous for it.
#Kenyan/Music
E|Which Kenyan band sang "Melanin"?|Sauti Sol|Camp Mulla|Elani|Just a Band|Sauti Sol is a four-member group from Nairobi.
E|How many members does Sauti Sol have?|4|3|5|6|The members are Bien, Chimano, Savara and Polycarp.
M|Jua Cali is a pioneer of which Kenyan genre?|Genge|Benga|Taarab|Mugithi|Genge blends Sheng rap with local rhythms.
M|Who is the rapper behind the hit "Teargas"?|Khaligraph Jones|Octopizzo|Nyashinski|Rekless|Khaligraph is nicknamed the OG.
M|Nyashinski was once part of which group?|Kleptomaniax|Sauti Sol|Camp Mulla|Just a Band|He later returned with the album "Malaika".
M|Which band was led by Benga legend D.O. Misiani?|Shirati Jazz|Les Wanyika|Orchestra Virunga|Super Mazembe|Misiani is called the king of Benga.
H|Who is widely credited with the song "Malaika" in Kenya?|Fadhili William|Daudi Kabaka|John Nzenze|Joseph Kamaru|Miriam Makeba and Boney M later made it famous worldwide.
H|Gengetone is best described as?|Sheng hip-hop with dancehall beats|Slow coastal acoustic music|Guitar-driven benga|Choral gospel|It rose in the late 2010s from Nairobi estates.
#Kenyan/Sports & Celebrities
E|Which Kenyan marathoner ran under two hours in Vienna in 2019?|Eliud Kipchoge|David Rudisha|Geoffrey Kamworor|Wilson Kipsang|It was not an official record because of pacers.
E|David Rudisha is a world record holder in which event?|800m|100m|Marathon|High jump|He set the 800m record at London 2012.
E|Kenya's national football team is nicknamed?|Harambee Stars|Black Stars|Super Eagles|Indomitable Lions|Their home ground is Nyayo or Kasarani.
M|Kenya's rugby sevens team is called?|Shujaa|Simbas|Chui|Morans|Shujaa won the 2016 Singapore Sevens.
M|Which Kenyan won 1500m Olympic gold in 1968?|Kipchoge Keino|Henry Rono|Paul Tergat|Moses Kiptanui|Keino also won steeplechase gold in 1972.
M|Pamela Jelimo won 2008 Olympic gold in which event?|800m|1500m|5000m|Marathon|She was the first African woman to win a Golden League jackpot.
M|Which Kenyan actress won an Oscar for "12 Years a Slave"?|Lupita Nyong'o|Sarah Hassan|Lenana Marete|Maqbul Mohammed|She won Best Supporting Actress in 2014.
H|Which club has won the most Kenyan Premier League titles?|Gor Mahia|AFC Leopards|Tusker FC|Ulinzi Stars|Gor Mahia is nicknamed K'Ogalo.
H|The Mashemeji Derby is between AFC Leopards and which club?|Gor Mahia|Tusker|Sofapaka|Bandari|It is Kenya's biggest football rivalry.
#Kenyan/TV & Comedy
E|Which comedian hosts the Churchill Show?|Daniel Ndambuki (Churchill)|Eric Omondi|Njugush|Jalang'o|The show started as stand-up in 2009.
E|Which actor plays the title role in "Papa Shirandula"?|Charles Bukeko|Eric Omondi|Daniel Ndambuki|Henry Desagu|The show is a Citizen TV comedy.
M|Which media house owns Citizen TV?|Royal Media Services|Nation Media Group|Standard Group|Mediamax|Citizen TV is one of Kenya's most watched channels.
M|"Inspekta Mwala" is a Kenyan show about?|A police inspector|A village chief|A matatu driver|A doctor|It is a long-running comedy-drama.
M|Njugush is a popular Kenyan comedian married to which fellow content creator?|Celestine Ndinda (Wakavinye)|Mammito|Milly Chebby|Sandra Dacha|Their sketches and family videos are hugely popular.
#African/History
E|Who was South Africa's first democratically elected president?|Nelson Mandela|Thabo Mbeki|Jacob Zuma|F.W. de Klerk|He took office in 1994.
E|Which African country was never formally colonised and defeated Italy at Adwa in 1896?|Ethiopia|Liberia|Egypt|Morocco|Adwa remains a symbol of African resistance.
M|Which was the first sub-Saharan African country to gain independence from colonial rule (1957)?|Ghana|Nigeria|Kenya|Senegal|Kwame Nkrumah led it to independence.
M|Which African empire's ruler Mansa Musa was famed for wealth?|Mali Empire|Zulu Kingdom|Ashanti Empire|Aksum|He made a famous pilgrimage to Mecca in 1324.
M|Which city was the capital of the ancient Kingdom of Kush?|Meroë|Carthage|Timbuktu|Great Zimbabwe|Its pyramids are in modern Sudan.
M|Who led the Zulu Kingdom to its greatest expansion?|Shaka|Cetshwayo|Dingane|Moshoeshoe|Shaka ruled from 1816 to 1828.
H|Which Burkinabé president, called "Africa's Che Guevara," was killed in 1987?|Thomas Sankara|Patrice Lumumba|Kwame Nkrumah|Samora Machel|He renamed Upper Volta to Burkina Faso.
H|Which was Africa's first independent republic established by freed slaves?|Liberia|Sierra Leone|Ghana|Gambia|Liberia declared independence in 1847.
H|Who was the first Prime Minister of the Congo, killed in 1961?|Patrice Lumumba|Mobutu Sese Seko|Joseph Kasa-Vubu|Laurent Kabila|He is a hero of African independence.
#African/Culture
E|Which African country is the home of Nollywood?|Nigeria|Ghana|Kenya|Egypt|Nollywood is one of the largest film industries in the world by volume.
E|What is "jollof rice" famous for in West Africa?|A debated favourite dish|A national flag|A musical instrument|A dance|Nigeria and Ghana love to argue over the best jollof.
M|Which is the largest country in Africa by area?|Algeria|DR Congo|Sudan|Libya|Algeria overtook Sudan after South Sudan split off.
M|Which river is the longest in Africa?|Nile|Congo|Niger|Zambezi|It flows about 6,650 km into the Mediterranean.
M|Which desert covers much of North Africa?|Sahara|Kalahari|Namib|Gobi|It is the largest hot desert in the world.
M|In which country is the Vodun festival (Fête du Vodoun) celebrated?|Benin|Kenya|Egypt|Zambia|Benin is considered the birthplace of Vodun.
M|Which dish of fermented flatbread is Ethiopia's national dish base?|Injera|Fufu|Chapati|Bunny chow|Injera is made from teff.
H|Which Tanzanian archipelago is famous for spices and Stone Town?|Zanzibar|Lamu|Pemba|Mafia|Stone Town is a UNESCO World Heritage Site.
H|What is the traditional Ghanaian woven cloth called?|Kente|Kitenge|Ankara|Shweshwe|Kente comes from the Ashanti people.
H|Which language family does Swahili belong to?|Bantu|Semitic|Cushitic|Nilotic|Swahili has many Arabic loanwords.
#African/Music
E|Amapiano originated in which country?|South Africa|Nigeria|Ghana|Tanzania|It grew in Gauteng townships around 2012.
E|Burna Boy and Wizkid are from which country?|Nigeria|Ghana|South Africa|Kenya|Both are global Afrobeats stars.
E|Diamond Platnumz is a star of which genre?|Bongo Flava|Amapiano|Highlife|Soukous|Bongo Flava comes from Tanzania.
M|Who is known as the "Father of Afrobeat"?|Fela Kuti|King Sunny Ade|Femi Kuti|Sunny Ade|Fela founded the Afrika 70 band and the Shrine.
M|Which Burna Boy album won the 2021 Grammy for Best Global Music Album?|Twice as Tall|African Giant|Love, Damini|I Told Them|Burna Boy was the first Nigerian solo act to win that award.
M|Who sang "Jerusalema," a 2019 global dance hit?|Master KG|Black Coffee|DJ Maphorisa|Kabza De Small|It sparked a worldwide dance challenge.
M|Which South African DJ is known for "Drive" and "Superman"?|Black Coffee|DJ Maphorisa|Prince Kaybee|Major League|He won a Grammy in 2022.
H|Which genre is Soukous associated with?|Congo|Mali|Sudan|Egypt|Rumba from the Congos evolved into soukous.
H|Who is the Malian singer known as the "Golden Voice of Africa"?|Salif Keita|Youssou N'Dour|Angélique Kidjo|Ali Farka Touré|He is an albino musician from Mali.
H|Which Senegalese singer sang "7 Seconds" with Neneh Cherry?|Youssou N'Dour|Baaba Maal|Ismael Lo|Cheikh Lo|It was a huge 1994 European hit.
#African/Nollywood & Leaders
E|Who is Nigeria's president elected in 2023?|Bola Tinubu|Muhammadu Buhari|Goodluck Jonathan|Atiku Abubakar|He was sworn in on 29 May 2023.
M|Who was Tanzania's first president?|Julius Nyerere|Ali Hassan Mwinyi|Benjamin Mkapa|John Magufuli|He was called Mwalimu, meaning teacher.
M|Which Nigerian actress directed the film "Lionheart"?|Genevieve Nnaji|Omotola Jalade|Funke Akindele|Mercy Johnson|Genevieve directed "Lionheart", Netflix's first Nigerian original film.
M|Who was Ghana's first president?|Kwame Nkrumah|Jerry Rawlings|John Kufuor|Nana Akufo-Addo|Ghana became independent in 1957.
H|Who became Africa's first elected female head of state in 2006?|Ellen Johnson Sirleaf|Joyce Banda|Samia Suluhu|Sahle-Work Zewde|She led Liberia and won the Nobel Peace Prize in 2011.
H|Which Nigerian film "Lionheart" was the first Nigerian Netflix original directed by?|Genevieve Nnaji|Kunle Afolayan|Kemi Adetiba|Mo Abudu|It premiered in 2018.
#Worldwide/Science
E|What planet is known as the Red Planet?|Mars|Venus|Jupiter|Mercury|Its colour comes from iron oxide dust.
E|How many continents are there?|7|5|6|8|They are Africa, Antarctica, Asia, Australia, Europe, North America and South America.
E|What gas do plants absorb from the air?|Carbon dioxide|Oxygen|Nitrogen|Helium|They release oxygen in return.
E|What is H2O commonly known as?|Water|Salt|Hydrogen peroxide|Ammonia|Two hydrogen atoms bond with one oxygen.
M|What is the hardest natural substance?|Diamond|Gold|Quartz|Iron|It scores 10 on the Mohs scale.
M|Which planet has the most prominent rings?|Saturn|Mars|Earth|Mercury|Its rings are mostly ice particles.
M|What is the largest organ of the human body?|Skin|Liver|Heart|Lungs|Skin covers about 2 square metres in adults.
M|What is the speed of light, roughly?|300,000 km per second|30,000 km per second|3,000 km per second|3 million km per second|Light takes about 8 minutes to reach Earth from the Sun.
H|What is the powerhouse of the cell?|Mitochondria|Nucleus|Ribosome|Golgi body|Mitochondria produce ATP.
H|Which scientist developed the theory of general relativity?|Albert Einstein|Isaac Newton|Niels Bohr|Galileo|It was published in 1915.
H|What is the lightest element?|Hydrogen|Helium|Lithium|Oxygen|Hydrogen has atomic number 1.
#Worldwide/History
E|Who was the first person to walk on the Moon?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|John Glenn|He stepped out of Apollo 11 in 1969.
E|Which ancient civilisation built the pyramids of Giza?|Egyptians|Romans|Greeks|Aztecs|The Great Pyramid is about 4,500 years old.
M|In which year did World War II end?|1945|1939|1950|1918|Japan's surrender came in September 1945.
M|Who was the first emperor of Rome?|Augustus|Julius Caesar|Nero|Constantine|He ruled from 27 BC.
M|Which wall fell in 1989, symbolising the end of the Cold War division of Germany?|Berlin Wall|Great Wall|Hadrian's Wall|Wailing Wall|Germany reunited in 1990.
H|Which ship sank on its maiden voyage in 1912?|Titanic|Lusitania|Bismarck|Mayflower|It struck an iceberg in the North Atlantic.
H|Who led the Haitian Revolution against French rule?|Toussaint Louverture|Simon Bolivar|Jean-Jacques Dessalines|Henri Christophe|Haiti became independent in 1804.
H|Which empire did Genghis Khan found?|Mongol Empire|Ottoman Empire|Persian Empire|Roman Empire|It became the largest contiguous land empire.
#Worldwide/Sports
E|How many players are on a football (soccer) team on the pitch?|11|9|10|12|That includes the goalkeeper.
E|Which country won the 2022 FIFA World Cup?|Argentina|France|Brazil|Croatia|Lionel Messi finally lifted the trophy in Qatar.
E|How often are the Summer Olympics held?|Every 4 years|Every 2 years|Every 3 years|Every 5 years|Paris hosted them in 2024.
M|In which sport would you perform a slam dunk?|Basketball|Volleyball|Tennis|Rugby|Michael Jordan made it iconic.
M|Which tennis player has won the most Grand Slam men's singles titles (24)?|Novak Djokovic|Roger Federer|Rafael Nadal|Pete Sampras|He passed Nadal's 22 in 2023.
M|Which country hosted the 2010 FIFA World Cup?|South Africa|Brazil|Germany|Kenya|It was the first World Cup on African soil.
H|Which athlete holds the 100m world record of 9.58s?|Usain Bolt|Tyson Gay|Yohan Blake|Justin Gatlin|He set it in Berlin in 2009.
H|Who won the first FIFA World Cup in 1930?|Uruguay|Brazil|Argentina|Italy|Uruguay also hosted it.
#Worldwide/General Knowledge
E|How many days are in a leap year?|366|365|364|367|February gets an extra day.
E|What is the largest ocean?|Pacific Ocean|Atlantic Ocean|Indian Ocean|Arctic Ocean|It covers about a third of Earth's surface.
E|Which animal is known as the King of the Jungle?|Lion|Tiger|Elephant|Leopard|Lions actually live on savannas, not jungles.
M|What is the currency of Japan?|Yen|Won|Yuan|Ringgit|The symbol is ¥.
M|Which is the tallest mountain on Earth above sea level?|Mount Everest|K2|Kilimanjaro|Denali|It is 8,849 m high.
M|How many strings does a standard guitar have?|6|4|5|8|Bass guitars usually have 4.
H|Which is the smallest country in the world?|Vatican City|Monaco|San Marino|Liechtenstein|It covers about 0.44 square kilometres.
H|Which language has the most native speakers?|Mandarin Chinese|English|Spanish|Hindi|Over 900 million people speak it natively.
#Movies & TV/Hollywood
E|Which film features the character Simba?|The Lion King|Madagascar|Tarzan|Jungle Book|The Lion King was released in 1994.
E|Who plays Iron Man in the Marvel films?|Robert Downey Jr.|Chris Evans|Chris Hemsworth|Mark Ruffalo|He first played Tony Stark in 2008.
E|Which wizard school does Harry Potter attend?|Hogwarts|Beauxbatons|Durmstrang|Ilvermorny|The Hogwarts Express leaves from Platform 9 3/4.
M|Which 1997 film had the line "I'm the king of the world!"?|Titanic|Avatar|Gladiator|Jaws|Leonardo DiCaprio said it at the ship's bow.
M|Who directed "Inception"?|Christopher Nolan|Steven Spielberg|James Cameron|Ridley Scott|It premiered in 2010.
M|Which film won Best Picture at the 2020 Oscars, the first non-English winner?|Parasite|1917|Joker|Roma|It is a South Korean film directed by Bong Joon-ho.
H|Which actor played the Joker and won a posthumous Oscar for "The Dark Knight"?|Heath Ledger|Joaquin Phoenix|Jared Leto|Jack Nicholson|He won Best Supporting Actor in 2009.
H|Which is the highest-grossing film of all time (unadjusted)?|Avatar|Avengers: Endgame|Titanic|Star Wars: The Force Awakens|It regained the top spot after a 2022 re-release.
#Movies & TV/Netflix & TV
E|Which Netflix series features a game with green tracksuits?|Squid Game|Money Heist|Dark|Stranger Things|It is a South Korean survival drama.
E|In Money Heist, what colour jumpsuits do the robbers wear?|Red|Blue|Green|Yellow|They wear Dalí masks too.
M|Which Netflix show is set in Hawkins, Indiana?|Stranger Things|Ozark|The Crown|Bridgerton|The kids battle the Upside Down.
M|Which TV show features the Iron Throne?|Game of Thrones|The Witcher|Vikings|Merlin|The books are called A Song of Ice and Fire.
M|Which sitcom is set in a Central Perk cafe?|Friends|Seinfeld|Cheers|How I Met Your Mother|It ran from 1994 to 2004.
H|Who created Breaking Bad?|Vince Gilligan|David Chase|Matthew Weiner|Shonda Rhimes|Bryan Cranston played Walter White.
H|Which show features the character Eleven?|Stranger Things|The OA|Dark|Black Mirror|She is played by Millie Bobby Brown.
#Movies & TV/Nollywood & Quotes
E|Which country's film industry is called Nollywood?|Nigeria|Ghana|Kenya|South Africa|It produces thousands of films a year.
M|Which Nigerian comedy star is known for "Jenifa's Diary"?|Funke Akindele|Mercy Johnson|Omotola Jalade|Rita Dominic|Jenifa became a hit in 2008.
M|Which Nollywood film was Nigeria's 2019 Oscar submission and Netflix's first Nigerian original?|Lionheart|The Wedding Party|King of Boys|Eyimofe|It was directed by Genevieve Nnaji.
M|Who said "May the Force be with you"?|Star Wars characters|Harry Potter|Gandalf|Superman|It is one of cinema's most famous lines.
M|Which movie features the line "Here's looking at you, kid"?|Casablanca|Gone with the Wind|Titanic|Rocky|Humphrey Bogart said it in 1942.
H|Which film includes the quote "Why so serious?"|The Dark Knight|Batman Returns|Joker|Suicide Squad|The Joker says it during the film.
H|Which quote is from The Godfather?|I'm gonna make him an offer he can't refuse|Houston, we have a problem|You can't handle the truth|Show me the money|Marlon Brando's Vito Corleone said it.
#Music/Artists
E|Who is known as the "King of Pop"?|Michael Jackson|Elvis Presley|Prince|Justin Bieber|His album Thriller is the best-selling ever.
E|Which singer released the album "Lemonade"?|Beyoncé|Rihanna|Adele|Taylor Swift|It was released in 2016.
E|Which Nigerian singer is known as "African Giant"?|Burna Boy|Davido|Wizkid|Rema|Burna Boy released the album of the same name in 2019.
M|Which artist sang "Rolling in the Deep"?|Adele|Amy Winehouse|Duffy|Lorde|It was a 2010 smash.
M|Which rapper released the album "The Marshall Mathers LP"?|Eminem|Jay-Z|Drake|Kanye West|It came out in 2000.
M|Which group sang "Dancing Queen"?|ABBA|Bee Gees|Queen|The Carpenters|They are from Sweden.
H|Who sang "Essence" featuring Tems?|Wizkid|Davido|Rema|Fireboy DML|Essence was nominated for a Grammy.
H|Which band released "Bohemian Rhapsody"?|Queen|The Beatles|Led Zeppelin|Pink Floyd|It was released in 1975.
#Music/Finish the Title
E|Finish the song title: "Baby ___" by Justin Bieber|Baby|Love|Girl|Shorty|The 2010 hit was his breakthrough single.
E|Finish the title: "Shape of ___" by Ed Sheeran|You|Me|Love|Hearts|It was released in 2017.
M|Finish the title: "Blinding ___" by The Weeknd|Lights|Dreams|Eyes|Stars|It topped charts in 2020.
M|Which artist released "Thriller"?|Michael Jackson|Prince|Lionel Richie|Stevie Wonder|Its video runs nearly 14 minutes.
M|Finish the title: "Bad ___" by Billie Eilish|Guy|Boy|Girl|Dream|It was released in 2019.
H|Finish the title: "Smells Like Teen ___" by Nirvana|Spirit|Dreams|Love|Hearts|It was released in 1991.
#Music/Decade Hits
E|Which decade did the Beatles dominate?|1960s|1980s|1990s|2000s|They released "Hey Jude" in 1968.
M|Which decade gave us "Billie Jean" and "Like a Virgin"?|1980s|1960s|1970s|2000s|MTV launched in 1981.
M|"Macarena" was a big hit in which decade?|1990s|1970s|1980s|2010s|Los del Río released it in 1993.
M|Which decade is associated with disco and the Bee Gees?|1970s|1950s|1990s|2010s|Saturday Night Fever came out in 1977.
H|"Gangnam Style" topped YouTube views first in which year?|2012|2008|2015|2018|It was the first video to reach one billion views.
H|"Despacito" was a global smash in which year?|2017|2010|2014|2020|It became one of the most streamed songs ever.
#Comedy/Comedians
E|Which Kenyan comedian is famous for the "Wife Material" skits?|Eric Omondi|Trevor Noah|Kevin Hart|Basketmouth|Eric Omondi is one of East Africa's biggest comedy names.
E|Which South African comedian hosted The Daily Show?|Trevor Noah|Loyiso Gola|Kagiso Lediga|Riaad Moosa|He hosted from 2015 to 2022.
E|Which character is played by Rowan Atkinson?|Mr. Bean|Mr. Brown|Mr. Black|Mr. Green|Bean first aired in 1990.
M|Which comedian is called "the funniest man in America" and starred in "Jumanji"?|Kevin Hart|Dave Chappelle|Chris Rock|Eddie Murphy|Kevin Hart also hosts "Cold as Balls".
M|Which Nigerian comedian is known as "Basketmouth"?|Bright Okpocha|Ali Baba|I Go Dye|Bovi|He is one of Africa's top comedians.
M|Which Churchill Show alumnus became a TV host and politician, known as Jalang'o?|Felix Odiwuor|Daniel Ndambuki|Eric Omondi|Henry Desagu|He later became Lang'ata's Member of Parliament.
H|Which stand-up special is "Sticks & Stones" by?|Dave Chappelle|Eddie Murphy|Richard Pryor|Bill Burr|It was released in 2019 on Netflix.
H|Which South African comedian made "Born a Crime" popular as a memoir?|Trevor Noah|Loyiso Gola|Mark Banks|Riaad Moosa|It was published in 2016.
#Comedy/Sitcoms & Funny Facts
M|Which sitcom features the Bluth family?|Arrested Development|Friends|Modern Family|The Office|It first aired in 2003.
E|In "The Office" (US), who is the Regional Manager?|Michael Scott|Dwight Schrute|Jim Halpert|Stanley Hudson|Steve Carell played him.
M|Which sitcom features Sheldon Cooper?|The Big Bang Theory|Friends|Seinfeld|Cheers|It ran for 12 seasons.
M|Which sitcom is about "nothing"?|Seinfeld|Frasier|Cheers|Friends|Jerry Seinfeld and Larry David created it.
M|What is a group of flamingos called?|A flamboyance|A pinkness|A flock of fire|A parade|The word flamboyance fits perfectly.
M|Which animal's fingerprints are almost identical to humans'?|Koala|Chimpanzee|Gorilla|Lemur|Koala prints can confuse crime scenes.
H|Who played the lead in The Fresh Prince of Bel-Air?|Will Smith|Martin Lawrence|Eddie Murphy|Chris Tucker|It aired from 1990 to 1996.
H|Which character says "How you doin'?"|Joey Tribbiani|Chandler Bing|Ross Geller|Gunther|Matt LeBlanc played him.
#Pop Culture/Trending
E|Which app is known for short dance videos?|TikTok|LinkedIn|Zoom|Slack|It launched globally in 2018.
E|What do you call an Instagram video of up to 90 seconds?|Reel|Story|Post|Live|Reels launched in 2020.
E|Which AI chatbot launched by OpenAI in 2022 went viral?|ChatGPT|Alexa|Siri|Cortana|It reached 100 million users in about two months.
M|Which platform did Elon Musk rename "X"?|Twitter|Facebook|Snapchat|Reddit|The rename happened in July 2023.
M|Which singer's "Eras Tour" became the highest-grossing tour ever?|Taylor Swift|Beyoncé|Adele|Harry Styles|It grossed over a billion dollars.
M|Which two films gave us "Barbenheimer" in 2023?|Barbie and Oppenheimer|Avatar and Titanic|Frozen and Moana|Thor and Loki|They opened on the same day, 21 July 2023.
M|What does "GOAT" stand for in sports talk?|Greatest of all time|Go on and try|Great old athlete team|Good only at tennis|Used for Messi, Jordan and Serena.
H|Which singer coined the "Hot Girl Summer" trend?|Megan Thee Stallion|Cardi B|Nicki Minaj|Doja Cat|It trended in 2019.
H|Which app prompts you to post a photo at a random time each day?|BeReal|Clubhouse|Vine|Threads|Its popularity peaked in 2022.
`;
const out = [];
let cat = '', sub = '';
for (const line of RAW.split('\n')) {
  if (!line.trim()) continue;
  if (line[0] === '#') { [cat, sub] = line.slice(1).split('/'); continue; }
  const [d, q, a, w1, w2, w3, fact] = line.split('|');
  out.push({ cat, sub, diff: D[d], q, a, w: [w1, w2, w3], fact });
}
const pick = (arr, n, not) => { const r = []; const a = arr.filter(x => x !== not).sort(() => Math.random() - .5); return a.slice(0, n); };
const AF = `Algeria:Algiers,Angola:Luanda,Benin:Porto-Novo,Botswana:Gaborone,Burkina Faso:Ouagadougou,Burundi:Gitega,Cameroon:Yaoundé,Chad:N'Djamena,Comoros:Moroni,DR Congo:Kinshasa,Egypt:Cairo,Equatorial Guinea:Malabo,Eritrea:Asmara,Eswatini:Mbabane,Ethiopia:Addis Ababa,Gabon:Libreville,Gambia:Banjul,Ghana:Accra,Guinea:Conakry,Kenya:Nairobi,Lesotho:Maseru,Liberia:Monrovia,Libya:Tripoli,Madagascar:Antananarivo,Malawi:Lilongwe,Mali:Bamako,Mauritania:Nouakchott,Mauritius:Port Louis,Morocco:Rabat,Mozambique:Maputo,Namibia:Windhoek,Niger:Niamey,Nigeria:Abuja,Rwanda:Kigali,Senegal:Dakar,Sierra Leone:Freetown,Somalia:Mogadishu,South Africa:Pretoria,South Sudan:Juba,Sudan:Khartoum,Tanzania:Dodoma,Togo:Lomé,Tunisia:Tunis,Uganda:Kampala,Zambia:Lusaka,Zimbabwe:Harare`.split(',').map(s => s.split(':'));
const hard = new Set(['Burundi','Comoros','Eswatini','Equatorial Guinea','Tanzania','Mauritania','Gabon','Togo','Chad','Benin']);
for (const [c, cap] of AF) {
  const dif = ['Kenya','Egypt','Ghana','Nigeria','Ethiopia','Uganda','Morocco','South Africa'].includes(c) ? 'easy' : hard.has(c) ? 'hard' : 'medium';
  out.push({ cat: 'African', sub: 'Countries & Capitals', diff: dif, q: `What is the capital of ${c}?`, a: cap, w: pick(AF.map(x => x[1]), 3, cap), fact: `${cap} is the capital of ${c}.` });
  out.push({ cat: 'African', sub: 'Countries & Capitals', diff: dif === 'easy' ? 'medium' : dif, q: `${cap} is the capital of which country?`, a: c, w: pick(AF.map(x => x[0]), 3, c), fact: `${cap} is the capital of ${c}.` });
}
const WC = `France:Paris,Germany:Berlin,Italy:Rome,Spain:Madrid,Portugal:Lisbon,United Kingdom:London,Ireland:Dublin,Netherlands:Amsterdam,Belgium:Brussels,Switzerland:Bern,Austria:Vienna,Poland:Warsaw,Greece:Athens,Sweden:Stockholm,Norway:Oslo,Finland:Helsinki,Denmark:Copenhagen,Russia:Moscow,Turkey:Ankara,Japan:Tokyo,China:Beijing,India:New Delhi,Thailand:Bangkok,Vietnam:Hanoi,Indonesia:Jakarta,South Korea:Seoul,Australia:Canberra,New Zealand:Wellington,Canada:Ottawa,USA:Washington, D.C.,Mexico:Mexico City,Brazil:Brasília,Argentina:Buenos Aires,Chile:Santiago,Peru:Lima,Colombia:Bogotá,Cuba:Havana,Saudi Arabia:Riyadh,Iran:Tehran,Pakistan:Islamabad`.replace('USA:Washington, D.C.','USA:Washington DC').split(',').map(s => s.split(':'));
for (const [c, cap] of WC) {
  const dif = ['France','Germany','Italy','Japan','China','India','USA','United Kingdom','Spain','Russia'].includes(c) ? 'easy' : ['Australia','Canada','Brazil','Turkey','Switzerland','New Zealand','Pakistan'].includes(c) ? 'hard' : 'medium';
  out.push({ cat: 'Worldwide', sub: 'Capitals', diff: dif, q: `What is the capital of ${c}?`, a: cap, w: pick(WC.map(x => x[1]), 3, cap), fact: `${cap} is the capital of ${c}.` });
}
const EL = `Hydrogen:H,Helium:He,Carbon:C,Nitrogen:N,Oxygen:O,Sodium:Na,Magnesium:Mg,Aluminium:Al,Silicon:Si,Phosphorus:P,Sulfur:S,Chlorine:Cl,Potassium:K,Calcium:Ca,Iron:Fe,Copper:Cu,Zinc:Zn,Silver:Ag,Gold:Au,Mercury:Hg,Lead:Pb,Tin:Sn,Neon:Ne,Argon:Ar`.split(',').map(s => s.split(':'));
for (const [n, s] of EL) out.push({ cat: 'Worldwide', sub: 'Science', diff: ['Gold','Iron','Silver','Sodium','Mercury','Lead','Potassium','Tin'].includes(n) ? 'hard' : 'medium', q: `What is the chemical symbol for ${n}?`, a: s, w: pick(EL.map(x => x[1]), 3, s), fact: `${s} stands for ${n}.` });
const CT = `Mombasa:Mombasa,Kwale:Kwale,Kilifi:Kilifi,Lamu:Lamu,Garissa:Garissa,Wajir:Wajir,Mandera:Mandera,Marsabit:Marsabit,Isiolo:Isiolo,Meru:Meru,Embu:Embu,Kitui:Kitui,Machakos:Machakos,Nyeri:Nyeri,Kiambu:Kiambu,Turkana:Lodwar,West Pokot:Kapenguria,Samburu:Maralal,Trans Nzoia:Kitale,Uasin Gishu:Eldoret,Nandi:Kapsabet,Baringo:Kabarnet,Laikipia:Rumuruti,Nakuru:Nakuru,Narok:Narok,Kajiado:Kajiado,Kericho:Kericho,Bomet:Bomet,Kakamega:Kakamega,Vihiga:Mbale,Bungoma:Bungoma,Busia:Busia,Siaya:Siaya,Kisumu:Kisumu,Homa Bay:Homa Bay,Migori:Migori,Kisii:Kisii,Nyamira:Nyamira,Tana River:Hola,Elgeyo-Marakwet:Iten`.split(',').map(s => s.split(':')).filter(x => x[0] !== x[1]);
for (const [c, h] of CT) out.push({ cat: 'Kenyan', sub: 'Geography', diff: 'hard', q: `What is the county headquarters of ${c} County?`, a: h, w: pick(CT.map(x => x[1]), 3, h), fact: `${h} is the headquarters of ${c} County.` });
out.forEach((x, i) => x.id = 'q' + (i + 1));
fs.writeFileSync(__dirname + '/data/questions.json', JSON.stringify(out, null, 1));
const c = {}; out.forEach(x => c[x.cat] = (c[x.cat] || 0) + 1); console.log(out.length, c);
