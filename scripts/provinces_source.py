"""
Source of truth for src/data/provinces.json.

Run:  python3 -I scripts/provinces_source.py

Each province: id, name, region, island, three clues (hardest first), a fact,
optional aliases (accepted in Hard mode), and an approximate lat/lon used only
to place its tile on the hex map.
"""
import json, math, os

R = {
    "CAR": "Cordillera Administrative Region",
    "I": "Ilocos Region",
    "II": "Cagayan Valley",
    "III": "Central Luzon",
    "IVA": "CALABARZON",
    "MIM": "MIMAROPA",
    "V": "Bicol Region",
    "VI": "Western Visayas",
    "NIR": "Negros Island Region",
    "VII": "Central Visayas",
    "VIII": "Eastern Visayas",
    "IX": "Zamboanga Peninsula",
    "X": "Northern Mindanao",
    "XI": "Davao Region",
    "XII": "SOCCSKSARGEN",
    "XIII": "Caraga",
    "BARMM": "BARMM",
    "SULU": "Sulu (no region since 2024)",
}

def P(id, name, region, island, lat, lon, clues, fact, aliases=None):
    assert len(clues) == 3
    return dict(id=id, name=name, region=R[region], island=island, clues=clues, fact=fact,
                aliases=aliases or [], lat=lat, lon=lon)

L, V, M = "Luzon", "Visayas", "Mindanao"

PROVINCES = [
    # ---------------- Cordillera ----------------
    P("abra", "Abra", "CAR", L, 17.6, 120.75, [
        "Tingguian (Itneg) communities live in its upland villages",
        "A landlocked province between Ilocos Sur and the Cordillera peaks",
        "Its capital is Bangued",
    ], "Abra is a landlocked province tucked between the Ilocos coast and the Cordillera mountains."),
    P("apayao", "Apayao", "CAR", L, 18.0, 121.2, [
        "The Isnag people call its river valleys home",
        "Its old-growth forests make it one of Luzon's greenest provinces",
        "Northernmost province of the Cordillera; its capital is Kabugao",
    ], "Apayao became its own province in 1995, when the old Kalinga-Apayao was split in two."),
    P("benguet", "Benguet", "CAR", L, 16.45, 120.65, [
        "Visitors pick strawberries at farms in La Trinidad",
        "Mt. Pulag, the highest peak in Luzon, rises here",
        "Baguio, the 'Summer Capital of the Philippines', sits in its mountains",
    ], "Baguio's Panagbenga Flower Festival fills the city with floats every February."),
    P("ifugao", "Ifugao", "CAR", L, 16.85, 121.15, [
        "Its Hudhud chants are recognized by UNESCO as intangible heritage",
        "Its capital is Lagawe",
        "Home of the Banaue Rice Terraces",
    ], "The Ifugao rice terraces were carved into the mountains by hand, without machines."),
    P("kalinga", "Kalinga", "CAR", L, 17.45, 121.4, [
        "The Chico River winds through its mountains",
        "Its capital is Tabuk City",
        "Apo Whang-Od tattoos visitors by hand in the village of Buscalan",
    ], "Whang-Od, a mambabatok (traditional tattoo artist), appeared on the cover of Vogue Philippines in 2023."),
    P("mountain-province", "Mountain Province", "CAR", L, 17.05, 121.0, [
        "The stone-walled rice terraces of Maligcong are here",
        "Hanging coffins cling to the cliffs of Sagada",
        "A province literally named after mountains; its capital is Bontoc",
    ], "Sagada's hanging coffins are a centuries-old Igorot burial tradition.", ["Mt. Province", "Mt Province"]),

    # ---------------- Ilocos ----------------
    P("ilocos-norte", "Ilocos Norte", "I", L, 18.2, 120.6, [
        "Rows of wind turbines line the coast of its town of Bangui",
        "Paoay Church, a UNESCO-listed 'earthquake baroque' church, stands here",
        "Its capital is Laoag City",
    ], "Paoay Church's massive side buttresses were built to help it survive earthquakes."),
    P("ilocos-sur", "Ilocos Sur", "I", L, 17.25, 120.45, [
        "Known for its orange-crusted empanada and garlicky longganisa",
        "Kalesas roll down the cobblestones of Calle Crisologo",
        "Its capital, Vigan, is a UNESCO World Heritage City",
    ], "Vigan was named one of the New7Wonders Cities in 2015."),
    P("la-union", "La Union", "I", L, 16.6, 120.35, [
        "The Ma-Cho Temple looks over the sea from its capital",
        "Its capital is the City of San Fernando",
        "Surfers flock to the waves of San Juan, 'Elyu' for short",
    ], "La Union was created in 1850 by uniting towns taken from neighboring provinces, hence its name.", ["Elyu"]),
    P("pangasinan", "Pangasinan", "I", L, 15.95, 120.35, [
        "Its name means 'place where salt is made'",
        "Pilgrims crowd the Minor Basilica of Our Lady of Manaoag",
        "Home of the Hundred Islands and Dagupan's famous bangus",
    ], "Pangasinan is one of the most populous provinces in the Philippines."),

    # ---------------- Cagayan Valley ----------------
    P("batanes", "Batanes", "II", L, 20.45, 121.95, [
        "Ivatan farmers wear the vakul, a headgear woven from palm fiber",
        "Thick-walled stone houses are built to survive typhoons",
        "The northernmost province of the Philippines",
    ], "Batanes has the smallest population of any Philippine province."),
    P("cagayan", "Cagayan", "II", L, 18.0, 121.75, [
        "Fossils from Callao Cave revealed a new human species, Homo luzonensis",
        "Pancit batil patong is a Tuguegarao specialty",
        "Its capital is Tuguegarao City",
    ], "Homo luzonensis was described in 2019 from fossils found in Callao Cave in Peñablanca."),
    P("isabela", "Isabela", "II", L, 16.95, 122.0, [
        "The Northern Sierra Madre Natural Park covers much of its Pacific coast",
        "One of the country's top corn-producing provinces",
        "Its capital is Ilagan; Santiago and Cauayan are also its cities",
    ], "Isabela is the second-largest province in the Philippines by land area, after Palawan."),
    P("nueva-vizcaya", "Nueva Vizcaya", "II", L, 16.35, 121.1, [
        "The Dalton Pass links it to the central plains",
        "Its town of Kasibu is known for sweet citrus",
        "Its capital is Bayombong",
    ], "Dalton Pass saw some of the fiercest fighting in the Philippines in 1945, near the end of WWII."),
    P("quirino", "Quirino", "II", L, 16.3, 121.55, [
        "The Aglipay Caves draw spelunkers to its hills",
        "Its capital is Cabarroguis",
        "Named after Elpidio Quirino, the sixth President",
    ], "Quirino was carved out of Nueva Vizcaya and became a full province in 1971."),

    # ---------------- Central Luzon ----------------
    P("aurora", "Aurora", "III", L, 15.95, 121.6, [
        "Ditumabo 'Mother Falls' cascades through its forest",
        "Spanish soldiers held out for 337 days in the Siege of Baler",
        "Named after First Lady Aurora Quezon; its capital is Baler",
    ], "The Spanish garrison at Baler kept fighting until 1899, unaware that Spain had already given up the islands."),
    P("bataan", "Bataan", "III", L, 14.6, 120.45, [
        "Mt. Mariveles anchors the southern tip of its peninsula",
        "A giant cross, the Dambana ng Kagitingan, crowns Mt. Samat",
        "The WWII Death March began here in 1942",
    ], "Bataan fell on April 9, 1942, a date now honored as Araw ng Kagitingan (Day of Valor)."),
    P("bulacan", "Bulacan", "III", L, 14.9, 121.0, [
        "Pastillas de leche from San Miguel are a favorite pasalubong",
        "Revolutionaries once hid in the caves of Biak-na-Bato here",
        "The First Philippine Republic was inaugurated at Barasoain Church",
    ], "The Malolos Constitution of 1899 was the first republican constitution in Asia."),
    P("nueva-ecija", "Nueva Ecija", "III", L, 15.6, 121.0, [
        "The Philippine Rice Research Institute is in its Science City of Muñoz",
        "Its capital is Palayan City",
        "Known as the 'Rice Granary of the Philippines'",
    ], "Its capital is literally named after palay, unhusked rice."),
    P("pampanga", "Pampanga", "III", L, 15.05, 120.65, [
        "Mt. Arayat rises alone from its flat rice plains",
        "Its capital hosts a Giant Lantern Festival every December",
        "Called the 'Culinary Capital of the Philippines', birthplace of sisig",
    ], "Lahar from the 1991 Mt. Pinatubo eruption buried much of the town of Bacolor."),
    P("tarlac", "Tarlac", "III", L, 15.45, 120.55, [
        "A monastery on its Mt. Resurrection keeps a relic said to be from the True Cross",
        "The Capas National Shrine honors prisoners from the Death March",
        "Ninoy Aquino was born in its town of Concepcion",
    ], "Tarlac is called the 'melting pot' of Central Luzon, where Kapampangan, Ilocano, Pangasinan and Tagalog are all spoken."),
    P("zambales", "Zambales", "III", L, 15.3, 120.1, [
        "Agoho trees that look like pines line Anawangin Cove",
        "Its carabao mangoes are prized as some of the sweetest anywhere",
        "Home of the Subic Bay Freeport, beside Olongapo City",
    ], "Mt. Tapulao, also called High Peak, is the tallest mountain in the Zambales range."),

    # ---------------- CALABARZON ----------------
    P("batangas", "Batangas", "IVA", L, 13.85, 121.05, [
        "Strong kapeng barako coffee is its pride",
        "Its town of Taal is known for balisong (butterfly) knives",
        "Taal Volcano sits inside a lake here",
    ], "Taal Volcano Island has its own crater lake, so it is a lake within an island within a lake."),
    P("cavite", "Cavite", "IVA", L, 14.3, 120.85, [
        "Tagaytay's ridge, with its view of Taal Volcano, is in this province",
        "Called the 'Historical Capital of the Philippines'",
        "Independence was proclaimed from the Aguinaldo house in Kawit",
    ], "The Philippine flag was first officially raised in Kawit on June 12, 1898."),
    P("laguna", "Laguna", "IVA", L, 14.2, 121.35, [
        "Los Baños is famous for its buko pie",
        "Boatmen shoot the rapids on the way to Pagsanjan Falls",
        "José Rizal was born here, in the town of Calamba",
    ], "Laguna de Bay, which the province is named after, is the largest lake in the Philippines."),
    P("quezon", "Quezon", "IVA", L, 14.0, 122.0, [
        "Known for colorful kiping decorations every May",
        "Famous for lambanog and pancit habhab",
        "Its capital is Lucena City",
    ], "The Pahiyas Festival in Lucban honors San Isidro Labrador."),
    P("rizal", "Rizal", "IVA", L, 14.6, 121.25, [
        "Angono is called the 'Art Capital of the Philippines'",
        "Pilgrims walk to Antipolo's cathedral every May",
        "Named after the national hero, José Rizal",
    ], "The Angono petroglyphs are among the oldest known artworks in the Philippines."),

    # ---------------- MIMAROPA ----------------
    P("marinduque", "Marinduque", "MIM", L, 13.4, 121.95, [
        "This heart-shaped island sits near the geographic center of the archipelago",
        "Its capital is Boac",
        "Masked Moriones roam its streets during Holy Week",
    ], "Moriones wear carved masks of Roman soldiers and re-enact the story of Longinus."),
    P("occidental-mindoro", "Occidental Mindoro", "MIM", L, 13.1, 120.85, [
        "Its capital is Mamburao",
        "Mts. Iglit-Baco National Park protects the tamaraw",
        "Apo Reef, one of the world's largest coral reef systems, lies off its coast",
    ], "The tamaraw, a small wild buffalo, lives only on the island of Mindoro.", ["Mindoro Occidental"]),
    P("oriental-mindoro", "Oriental Mindoro", "MIM", L, 13.05, 121.3, [
        "Mangyan children still learn their ancient syllabic script here",
        "Its capital is Calapan City",
        "Puerto Galera's beaches are a short ferry ride from Batangas",
    ], "The Hanunuo and Buhid Mangyan scripts are declared National Cultural Treasures.", ["Mindoro Oriental"]),
    P("palawan", "Palawan", "MIM", L, 9.8, 118.75, [
        "The Tubbataha Reefs belong to this province",
        "Divers and island-hoppers flock to El Nido and Coron",
        "Home of the Puerto Princesa Underground River",
    ], "The Puerto Princesa Underground River was named one of the New7Wonders of Nature."),
    P("romblon", "Romblon", "MIM", L, 12.5, 122.3, [
        "Its island of Sibuyan is nicknamed the 'Galápagos of Asia'",
        "Its capital town shares the province's name",
        "Known as the 'Marble Capital of the Philippines'",
    ], "Romblon's marble is carved into statues, tabletops and souvenirs sold across the country."),

    # ---------------- Bicol ----------------
    P("albay", "Albay", "V", L, 13.2, 123.6, [
        "Its capital is Legazpi City",
        "The bell tower of the Cagsawa Ruins still stands here",
        "Home of Mayon Volcano, famous for its near-perfect cone",
    ], "The Cagsawa church was buried by Mayon's eruption in 1814; only the bell tower remains."),
    P("camarines-norte", "Camarines Norte", "V", L, 14.1, 122.85, [
        "Its sweet Formosa pineapples are a pasalubong favorite",
        "The white sand Calaguas Islands are part of it",
        "Its capital is Daet",
    ], "Daet is home to the first monument ever built in honor of José Rizal, finished in 1898."),
    P("camarines-sur", "Camarines Sur", "V", L, 13.6, 123.3, [
        "Lake Buhi is home to the sinarapan, one of the world's tiniest fish",
        "The islands of Caramoan have hosted many TV survival shows",
        "Naga City celebrates the Peñafrancia Festival every September",
    ], "Camarines Sur is the largest province in the Bicol Region by area.", ["CamSur", "Cam Sur"]),
    P("catanduanes", "Catanduanes", "V", L, 13.75, 124.25, [
        "Puraran Beach has a surf break nicknamed 'Majestic'",
        "Its capital is Virac",
        "Called the 'Land of the Howling Winds' for its typhoons",
    ], "Catanduanes is one of the country's top producers of abacá fiber."),
    P("masbate", "Masbate", "V", L, 12.3, 123.6, [
        "The islands of Ticao and Burias are part of it",
        "This island province in Bicol is known for its cattle ranches",
        "Hosts the Rodeo Masbateño, the 'Rodeo Capital of the Philippines'",
    ], "Masbate's rodeo features events like lassoing and carabao riding."),
    P("sorsogon", "Sorsogon", "V", L, 12.9, 124.0, [
        "Bulusan Volcano and its crater lake are here",
        "Its Kasanggayahan Festival celebrates the province's founding",
        "Donsol is famous for swimming with whale sharks",
    ], "Whale sharks, called butanding, are the largest fish in the world."),

    # ---------------- Western Visayas ----------------
    P("aklan", "Aklan", "VI", V, 11.6, 122.3, [
        "Weavers here make delicate piña fabric from pineapple leaves",
        "Its capital, Kalibo, hosts the Ati-Atihan, 'mother of all festivals'",
        "Boracay's White Beach is part of this province",
    ], "Boracay was closed to tourists for six months in 2018 so it could be rehabilitated."),
    P("antique", "Antique", "VI", V, 11.2, 122.0, [
        "Mt. Madja-as, its highest peak, appears in old Panay legends",
        "Its capital is San Jose de Buenavista",
        "Its Binirayan Festival recalls the arrival of ten Bornean datus",
    ], "It's pronounced an-TEE-keh, not like antique furniture."),
    P("capiz", "Capiz", "VI", V, 11.45, 122.7, [
        "Its capital, Roxas City, is the birthplace of President Manuel Roxas",
        "Called the 'Seafood Capital of the Philippines'",
        "Shares its name with the shells used in translucent windows and lanterns",
    ], "Capiz shells come from the windowpane oyster."),
    P("guimaras", "Guimaras", "VI", V, 10.6, 122.6, [
        "Trappist monks here sell mango jams and preserves",
        "It celebrates the Manggahan Festival every May",
        "Small island province across the strait from Iloilo City, famous for sweet mangoes",
    ], "Guimaras strictly controls mangoes brought in from elsewhere to keep its orchards pest-free."),
    P("iloilo", "Iloilo", "VI", V, 10.95, 122.5, [
        "Miagao Church, a UNESCO site, has a carved coconut tree on its facade",
        "La Paz batchoy noodle soup was born here",
        "Its capital city hosts the Dinagyang Festival every January",
    ], "Dinagyang is held in honor of the Santo Niño."),

    # ---------------- Negros Island Region ----------------
    P("negros-occidental", "Negros Occidental", "NIR", V, 10.4, 123.0, [
        "The Ruins, the shell of an old mansion in Talisay, glow at sunset",
        "Known as the 'Sugarbowl of the Philippines'",
        "Its capital, Bacolod, holds the smiling-mask MassKara Festival",
    ], "MassKara began in 1980 to lift people's spirits during a time of crisis.", ["Negros Occ"]),
    P("negros-oriental", "Negros Oriental", "NIR", V, 9.6, 123.1, [
        "The marine sanctuary of Apo Island is a model for protecting coral reefs",
        "The Twin Lakes, Balinsasayao and Danao, sit in its highlands",
        "Its capital, Dumaguete, is called the 'City of Gentle People'",
    ], "Silliman University in Dumaguete was founded in 1901 by American missionaries.", ["Negros Or"]),
    P("siquijor", "Siquijor", "NIR", V, 9.2, 123.55, [
        "The turquoise pools of Cambugahay Falls are here",
        "A centuries-old balete tree in Lazi has a spring at its roots",
        "Island famous for tales of healers, witches and love potions",
    ], "Folk healers gather on Siquijor during Holy Week to prepare traditional herbal remedies."),

    # ---------------- Central Visayas ----------------
    P("bohol", "Bohol", "VII", V, 9.85, 124.15, [
        "Known for its peanut kisses and calamay",
        "Home of a sanctuary for the tarsier, one of the world's smallest primates",
        "More than a thousand Chocolate Hills dot its interior",
    ], "The Chocolate Hills get their name because their grass turns brown in the dry season."),
    P("cebu", "Cebu", "VII", V, 10.35, 123.85, [
        "Dried mangoes are its best-known pasalubong",
        "Magellan's Cross stands in its capital city",
        "Home of the Sinulog Festival",
    ], "Sinulog's dance steps are said to follow the current (sulog) of a river."),

    # ---------------- Eastern Visayas ----------------
    P("biliran", "Biliran", "VIII", V, 11.6, 124.45, [
        "Ulan-Ulan and Tinago are just two of its many waterfalls",
        "Its capital is Naval",
        "A small island province joined to Leyte by a short bridge",
    ], "Biliran was a sub-province of Leyte until it became a full province in 1992."),
    P("eastern-samar", "Eastern Samar", "VIII", V, 11.6, 125.4, [
        "Calicoan Island's surf breaks face the open Pacific",
        "Its capital is Borongan City",
        "Magellan's fleet first landed in the Philippines at its Homonhon Island",
    ], "Magellan's expedition reached Homonhon in March 1521.", ["E. Samar"]),
    P("leyte", "Leyte", "VIII", V, 11.0, 124.8, [
        "Its Pintados Festival celebrates tattooed warriors of old",
        "Its capital is Tacloban City",
        "MacArthur's 'I shall return' landing in 1944 is remembered at Palo",
    ], "The Battle of Leyte Gulf in 1944 is considered one of the largest naval battles in history."),
    P("northern-samar", "Northern Samar", "VIII", V, 12.4, 124.7, [
        "Giant rock formations on Biri Island face the Pacific",
        "Its capital is Catarman",
        "The province on the northern tip of Samar island",
    ], "Biri's dramatic rock formations were carved by powerful Pacific waves.", ["N. Samar"]),
    P("samar", "Samar", "VIII", V, 11.8, 125.0, [
        "Sohoton Natural Bridge spans a river in its town of Basey",
        "Its capital is Catbalogan City",
        "Shares its name with the country's third-largest island",
    ], "The San Juanico Bridge connects Samar to Leyte across a narrow strait.", ["Western Samar"]),
    P("southern-leyte", "Southern Leyte", "VIII", V, 10.3, 125.1, [
        "Divers come to Sogod Bay to see whale sharks",
        "Its capital is Maasin City",
        "Limasawa island is honored as the site of the first Easter Mass in 1521",
    ], "The first Easter Mass in the Philippines was held on March 31, 1521.", ["S. Leyte"]),

    # ---------------- Zamboanga Peninsula ----------------
    P("zamboanga-del-norte", "Zamboanga del Norte", "IX", M, 8.3, 123.0, [
        "Its capital is famous for Spanish-style bottled sardines",
        "Its capital is Dipolog City",
        "José Rizal spent his exile in its city of Dapitan",
    ], "During his Dapitan exile, Rizal built a school, a clinic and a water system."),
    P("zamboanga-del-sur", "Zamboanga del Sur", "IX", M, 7.8, 123.4, [
        "Tricycles in its capital lean backward to climb the steep streets",
        "Its southern coast faces Illana Bay",
        "Its capital is Pagadian City",
    ], "Pagadian's tilted tricycles are built that way because much of the city sits on hills."),
    P("zamboanga-sibugay", "Zamboanga Sibugay", "IX", M, 7.8, 122.6, [
        "The newest of the three Zamboanga provinces",
        "Its capital is Ipil",
        "Its name pairs Zamboanga with the Sibugay River",
    ], "Zamboanga Sibugay was carved out of Zamboanga del Sur in 2001."),

    # ---------------- Northern Mindanao ----------------
    P("bukidnon", "Bukidnon", "X", M, 8.0, 125.0, [
        "Vast pineapple plantations cover its high plateau",
        "Its Kaamulan Festival celebrates its indigenous tribes",
        "Its capital is Malaybalay City",
    ], "Mt. Dulang-dulang and Mt. Kitanglad, two of the country's highest peaks, are in Bukidnon."),
    P("camiguin", "Camiguin", "X", M, 9.17, 124.72, [
        "This island is said to have more volcanoes than towns",
        "It holds a Lanzones Festival every October",
        "Home of the Sunken Cemetery and the sandbar called White Island",
    ], "Camiguin is often called the 'Island Born of Fire' because of its volcanoes."),
    P("lanao-del-norte", "Lanao del Norte", "X", M, 8.0, 123.85, [
        "Its capital is Tubod",
        "Maria Cristina Falls powers a big share of Mindanao's electricity",
        "Iligan, the 'City of Majestic Waterfalls', sits on its coast",
    ], "Maria Cristina Falls feeds hydroelectric plants that supply much of Mindanao."),
    P("misamis-occidental", "Misamis Occidental", "X", M, 8.35, 123.7, [
        "Mt. Malindang Natural Park rises behind its coast",
        "Ozamiz City guards an old Spanish stone fort called the Cotta",
        "Its capital is Oroquieta City",
    ], "The Cotta of Ozamiz was built by the Spanish in the 1750s to guard against raids."),
    P("misamis-oriental", "Misamis Oriental", "X", M, 8.6, 124.8, [
        "Filipino fighters defeated American troops at Macahambus Hill in 1900",
        "Rafters ride the whitewater of the Cagayan de Oro River",
        "Its capital is Cagayan de Oro, the 'City of Golden Friendship'",
    ], "The Battle of Macahambus Hill was one of the few Filipino victories in the Philippine-American War."),

    # ---------------- Davao Region ----------------
    P("davao-de-oro", "Davao de Oro", "XI", M, 7.5, 126.0, [
        "Its capital is Nabunturan",
        "Gold-rush town Diwalwal sits on Mt. Diwata",
        "Formerly Compostela Valley, renamed in 2019 for its gold",
    ], "The province voted to rename itself from Compostela Valley to Davao de Oro in 2019.", ["Compostela Valley", "ComVal"]),
    P("davao-del-norte", "Davao del Norte", "XI", M, 7.45, 125.7, [
        "Its city of Tagum holds a big band-and-music festival called Musikahan",
        "Its capital is Tagum City",
        "The Island Garden City of Samal belongs to it",
    ], "Tagum is nicknamed the 'Palm City of the Philippines'."),
    P("davao-del-sur", "Davao del Sur", "XI", M, 6.9, 125.35, [
        "Mt. Apo, the highest peak in the Philippines, rises on its border",
        "A center for the endangered Philippine Eagle is found here",
        "Davao City's Kadayawan Festival celebrates the harvest every August",
    ], "The Philippine Eagle, found in Mindanao's forests, is the national bird of the Philippines."),
    P("davao-occidental", "Davao Occidental", "XI", M, 6.2, 125.6, [
        "The newest province in the Davao Region, created in 2013",
        "Its capital is Malita",
        "Its Sarangani Islands lie near the border with Indonesia",
    ], "Davao Occidental was formed in 2013 from the southern part of Davao del Sur."),
    P("davao-oriental", "Davao Oriental", "XI", M, 7.0, 126.3, [
        "Mt. Hamiguitan, a UNESCO site, has a forest of bonsai-sized trees",
        "Its capital is Mati City",
        "Pusan Point, the easternmost tip of the Philippines, is here",
    ], "Being the easternmost point, Pusan Point is among the first places in the country to see the sunrise."),

    # ---------------- SOCCSKSARGEN ----------------
    P("cotabato", "Cotabato", "XII", M, 7.2, 124.9, [
        "Asik-Asik Falls pours straight out of a wall of greenery",
        "Its capital is Kidapawan City",
        "Often called 'North Cotabato', though its official name is shorter",
    ], "The province's official name is simply Cotabato, though many still call it North Cotabato.", ["North Cotabato"]),
    P("sarangani", "Sarangani", "XII", M, 5.9, 125.3, [
        "Its capital is Alabel",
        "Boxing legend Manny Pacquiao represented it in Congress",
        "Named after the bay it wraps around, next to General Santos City",
    ], "Sarangani Bay is known for its rich marine life, including dolphins and whale sharks."),
    P("south-cotabato", "South Cotabato", "XII", M, 6.3, 124.85, [
        "T'boli weavers at Lake Sebu make t'nalak cloth from abacá",
        "Its capital is Koronadal City",
        "General Santos, the 'Tuna Capital of the Philippines', is at its southern edge",
    ], "T'boli weavers say t'nalak patterns come to them in their dreams."),
    P("sultan-kudarat", "Sultan Kudarat", "XII", M, 6.6, 124.3, [
        "Its town of Kalamansig faces the Moro Gulf",
        "Its capital is Isulan",
        "Named after a 17th-century sultan who resisted the Spanish",
    ], "Sultan Muhammad Dipatuan Kudarat led the Maguindanao resistance against Spain in the 1600s."),

    # ---------------- Caraga ----------------
    P("agusan-del-norte", "Agusan del Norte", "XIII", M, 9.0, 125.5, [
        "Lake Mainit, said to be the country's deepest lake, lies on its border",
        "Its capital is Cabadbaran City",
        "Ancient balangay boats were unearthed in its city of Butuan",
    ], "Butuan's balangay boats, some over 1,000 years old, are among the oldest watercraft found in Southeast Asia."),
    P("agusan-del-sur", "Agusan del Sur", "XIII", M, 8.4, 125.9, [
        "Its capital is Prosperidad",
        "The vast Agusan Marsh is a protected wetland of world importance",
        "Lolong, one of the largest crocodiles ever caught, came from Bunawan",
    ], "Lolong measured about 6.17 meters and was recognized by Guinness as the largest crocodile in captivity."),
    P("dinagat-islands", "Dinagat Islands", "XIII", M, 10.1, 125.6, [
        "Its capital is San Jose",
        "It became a province in 2006",
        "Island province just north of Surigao, rich in nickel",
    ], "Dinagat's soil is rich in nickel and chromite, which shapes its unusual plant life.", ["Dinagat"]),
    P("surigao-del-norte", "Surigao del Norte", "XIII", M, 9.75, 125.6, [
        "Sohoton Cove has a lagoon of stingless jellyfish",
        "Its capital is Surigao City",
        "Surfers come for Cloud 9 on the island of Siargao",
    ], "Siargao is often called the 'Surfing Capital of the Philippines'."),
    P("surigao-del-sur", "Surigao del Sur", "XIII", M, 8.7, 126.1, [
        "Its capital is Tandag City",
        "Tinuy-an Falls in Bislig is called the 'Niagara of the Philippines'",
        "The impossibly blue Enchanted River flows in Hinatuan",
    ], "Tinuy-an Falls is about 95 meters wide, one of the widest waterfalls in the country."),

    # ---------------- BARMM ----------------
    P("basilan", "Basilan", "BARMM", M, 6.55, 122.0, [
        "Yakan weavers here make brightly patterned cloth",
        "Rubber plantations cover much of the island",
        "Its capital is Isabela City; it lies just across the strait from Zamboanga City",
    ], "The Yakan people are known for their geometric weaving and colorful costumes."),
    P("lanao-del-sur", "Lanao del Sur", "BARMM", M, 7.85, 124.3, [
        "Okir carvings decorate its royal torogan houses",
        "Lake Lanao, the country's second-largest lake, is here",
        "Its capital is the Islamic City of Marawi",
    ], "Maranao means 'people of the lake', after Lake Lanao."),
    P("maguindanao-del-norte", "Maguindanao del Norte", "BARMM", M, 7.2, 124.25, [
        "Its capital is Datu Odin Sinsuat",
        "Its coast looks out on Illana Bay",
        "The northern half of the old Maguindanao, split in 2022",
    ], "Maguindanao was divided into del Norte and del Sur after a plebiscite in 2022."),
    P("maguindanao-del-sur", "Maguindanao del Sur", "BARMM", M, 6.95, 124.55, [
        "Its capital is Buluan",
        "Much of the Liguasan Marsh lies within it",
        "The southern half of the old Maguindanao, split in 2022",
    ], "The Liguasan Marsh is one of the largest wetlands in Mindanao."),
    P("sulu", "Sulu", "SULU", M, 6.0, 121.0, [
        "Its Tausug name means 'people of the current'",
        "Its capital is Jolo",
        "Islands where the once-powerful Sultanate of Sulu ruled",
    ], "In 2024 the Supreme Court ruled that Sulu is not part of BARMM, since its voters had rejected joining."),
    P("tawi-tawi", "Tawi-Tawi", "BARMM", M, 5.1, 119.95, [
        "Its capital is Bongao",
        "The oldest mosque in the Philippines stands on its island of Simunul",
        "The southernmost province of the Philippines",
    ], "The Sheik Karimul Makhdum Mosque in Simunul was first built in 1380."),
]


def place_tiles(items, step=0.62, lat0=20.8, lon0=118.4):
    """Snap lat/lon to an offset hex grid, nudging collisions to the nearest free cell."""
    taken = {}
    # Place from north to south so neighbors stay in order.
    for p in sorted(items, key=lambda p: (-p["lat"], p["lon"])):
        row = round((lat0 - p["lat"]) / (step * 0.866))
        col = round((p["lon"] - lon0) / step - (0.5 if row % 2 else 0))
        best = None
        for r in range(row - 3, row + 4):
            for c in range(col - 3, col + 4):
                if (c, r) in taken or c < 0 or r < 0:
                    continue
                x = c + (0.5 if r % 2 else 0)
                d = math.hypot(x - (col + (0.5 if row % 2 else 0)), (r - row) * 0.866)
                if best is None or d < best[0]:
                    best = (d, c, r)
        _, c, r = best
        taken[(c, r)] = p["id"]
        p["tile"] = {"col": c, "row": r}
    return items


def main():
    ids = [p["id"] for p in PROVINCES]
    assert len(ids) == 82, len(ids)
    assert len(set(ids)) == 82
    place_tiles(PROVINCES)
    out = [{k: v for k, v in p.items() if k not in ("lat", "lon")} for p in PROVINCES]
    path = os.path.join(os.path.dirname(__file__), "..", "src", "data", "provinces.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"wrote {len(out)} provinces")


if __name__ == "__main__":
    main()
