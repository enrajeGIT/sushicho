// ============================================================
//  SUSHI NETA — Données de l'encyclopédie
// ------------------------------------------------------------
//  Pour ajouter une espèce : copier un bloc { ... }, et placer
//  les images dans  images/poissons/<id>.jpg  et
//  images/nigiris/<id>.jpg  (le champ "id" sert de nom de fichier).
//  Si une image manque, le site affiche automatiquement le kanji.
// ============================================================

const CATEGORIES = {
  thon:        "Thons & poissons rouges",
  gras:        "Poissons à chair grasse",
  hikarimono:  "Hikarimono (poissons brillants)",
  shiromi:     "Shiromi (poissons blancs)",
  anguille:    "Anguilles",
  crustace:    "Crustacés",
  coquillage:  "Coquillages",
  cephalopode: "Céphalopodes",
  oeufs:       "Œufs & oursin",
  autre:       "Autres"
};

const NETA = [

  // ---------- THONS & POISSONS ROUGES ----------
  {
    id: "maguro", kanji: "鮪", romaji: "Maguro (akami)",
    fr: "Thon rouge (chair maigre)", en: "Bluefin tuna (lean)",
    cat: "thon",
    gout: "La partie maigre du thon rouge, d'un rouge rubis profond. Saveur franche et légèrement ferreuse, presque carnée, avec une acidité délicate. Texture dense, lisse et fondante, c'est le neta de référence dans tout sushi-ya.",
    regions: ["Ōma (Aomori) — le thon le plus prisé du Japon, pêché à la ligne", "Détroit de Tsugaru et côte de Sanriku", "Méditerranée et golfe de Gascogne", "Atlantique nord (Boston, Irlande)"]
  },
  {
    id: "chutoro", kanji: "中トロ", romaji: "Chūtoro",
    fr: "Thon mi-gras", en: "Medium fatty tuna",
    cat: "thon",
    gout: "Prélevé entre le dos et le ventre du thon, le chūtoro marie la profondeur de l'akami et le gras de l'ōtoro. Équilibre remarquable entre saveur de viande rouge et douceur beurrée ; beaucoup d'amateurs le considèrent comme la coupe idéale.",
    regions: ["Ōma et détroit de Tsugaru (Aomori)", "Katsuura (Wakayama)", "Thons d'Atlantique et de Méditerranée"]
  },
  {
    id: "otoro", kanji: "大トロ", romaji: "Ōtoro",
    fr: "Thon très gras (ventre)", en: "Fatty tuna belly",
    cat: "thon",
    gout: "La partie la plus grasse du ventre, marbrée comme un bœuf wagyu. Fond littéralement sur la langue en libérant une richesse beurrée et umami, presque sucrée. Une bouchée opulente, à réserver en fin de repas pour ne pas saturer le palais.",
    regions: ["Thons hivernaux d'Ōma (Aomori)", "Toi (Hokkaidō)", "Méditerranée (Espagne, Malte) — thons d'engraissement"]
  },
  {
    id: "katsuo", kanji: "鰹", romaji: "Katsuo",
    fr: "Bonite à ventre rayé", en: "Skipjack tuna",
    cat: "thon",
    gout: "Chair rouge sombre au goût prononcé, plus rustique que le thon. Servie traditionnellement en tataki (saisie à la flamme de paille) avec gingembre, ail et ciboule qui équilibrent son caractère. Deux saisons : la bonite de printemps, légère, et celle d'automne, grasse et profonde.",
    regions: ["Kōchi (Shikoku) — capitale historique du katsuo", "Kyūshū et Sanriku selon la migration", "Pacifique ouest tropical"]
  },
  {
    id: "sake", kanji: "鮭", romaji: "Sāmon / Sake",
    fr: "Saumon", en: "Salmon",
    cat: "thon",
    gout: "Chair orange, grasse, douce et fondante, sans amertume : la porte d'entrée idéale dans l'univers du sushi. Le saumon servi cru est presque toujours d'élevage, sélectionné pour sa richesse en gras. Délicieux aussi légèrement snacké au chalumeau (aburi).",
    regions: ["Norvège — le principal fournisseur des sushi-ya", "Chili et Écosse (élevage)", "Hokkaidō — saumons sauvages du Pacifique (plutôt cuits ou marinés)"]
  },

  // ---------- POISSONS À CHAIR GRASSE ----------
  {
    id: "hamachi", kanji: "魬", romaji: "Hamachi",
    fr: "Sériole jeune (élevage)", en: "Young yellowtail",
    cat: "gras",
    gout: "Sériole d'élevage récoltée jeune : chair ivoire rosé, grasse, souple et fondante, au goût doux légèrement lacté. Sa richesse constante toute l'année en fait l'un des neta les plus populaires hors du Japon.",
    regions: ["Kagoshima et Ehime — grandes zones d'aquaculture", "Mer intérieure de Seto", "Kyūshū"]
  },
  {
    id: "buri", kanji: "鰤", romaji: "Buri",
    fr: "Sériole du Japon (adulte)", en: "Adult yellowtail",
    cat: "gras",
    gout: "La même espèce que le hamachi, mais sauvage et adulte. En hiver, le « kan-buri » engraisse pour la migration : chair puissante, très grasse, au goût profond et légèrement fumé. Un incontournable de la saison froide au Japon.",
    regions: ["Himi (Toyama) — le kan-buri le plus réputé", "Sado (Niigata) et mer du Japon", "Hokuriku en hiver"]
  },
  {
    id: "kanpachi", kanji: "間八", romaji: "Kanpachi",
    fr: "Sériole couronnée", en: "Greater amberjack",
    cat: "gras",
    gout: "Cousine plus élégante du hamachi : chair translucide, plus ferme et croquante, moins grasse, avec une saveur nette et raffinée. Son équilibre entre texture et douceur en fait un favori des connaisseurs en été.",
    regions: ["Kagoshima — première zone de production", "Kyūshū et Shikoku", "Izu et Ogasawara pour le sauvage"]
  },
  {
    id: "shimaaji", kanji: "縞鯵", romaji: "Shima-aji",
    fr: "Carangue dentue", en: "Striped jack / White trevally",
    cat: "gras",
    gout: "Considéré comme le sommet des poissons « aji » : chair nacrée aux reflets rosés, ferme et croquante, gras élégant et umami intense. Le sauvage de grande taille atteint des prix considérables dans les grands comptoirs de Tokyo.",
    regions: ["Îles d'Izu et Ogasawara (sauvage)", "Kyūshū (élevage de qualité)", "Mer intérieure de Seto"]
  },

  // ---------- HIKARIMONO ----------
  {
    id: "saba", kanji: "鯖", romaji: "Saba",
    fr: "Maquereau", en: "Mackerel",
    cat: "hikarimono",
    gout: "Poisson bleu par excellence : chair grasse, juteuse, au goût iodé affirmé. Très périssable, il est presque toujours travaillé (salé puis vinaigré) avant d'être servi. Les maquereaux d'automne et d'hiver, gorgés de gras, sont les meilleurs.",
    regions: ["Seki (Ōita) — le légendaire seki-saba pêché à la ligne", "Matsuwa (Kanagawa)", "Norvège — maquereaux gras d'importation"]
  },
  {
    id: "shimesaba", kanji: "締め鯖", romaji: "Shime-saba",
    fr: "Maquereau mariné au vinaigre", en: "Vinegar-cured mackerel",
    cat: "hikarimono",
    gout: "Maquereau salé puis mariné au vinaigre de riz : la chair blanchit en surface, se raffermit et gagne une acidité élégante qui dompte le gras. L'équilibre sel-vinaigre est une signature de chaque chef. Sublime avec un trait de gingembre.",
    regions: ["Préparation traditionnelle d'Edo (Tokyo)", "Kansai — version pressée en battera", "Maquereaux de Seki (Ōita) et de Norvège"]
  },
  {
    id: "aji", kanji: "鯵", romaji: "Aji",
    fr: "Chinchard", en: "Horse mackerel",
    cat: "hikarimono",
    gout: "Plus léger que le maquereau : chair claire, fine et souple, au gras discret et à l'umami net. Servi avec ciboule et gingembre râpé qui soulignent sa fraîcheur marine. L'un des hikarimono les plus accessibles pour débuter.",
    regions: ["Nagasaki et Kyūshū — premières zones de pêche", "Misaki (Kanagawa)", "Mer intérieure de Seto ; meilleur en été"]
  },
  {
    id: "iwashi", kanji: "鰯", romaji: "Iwashi",
    fr: "Sardine", en: "Sardine",
    cat: "hikarimono",
    gout: "Chair argentée très grasse, fondante, presque crémeuse quand elle est de saison, avec un goût iodé prononcé. Extrêmement fragile, elle n'est servie crue que d'une fraîcheur irréprochable — un luxe discret des bons comptoirs en été.",
    regions: ["Kujūkuri (Chiba) — sardines réputées", "Baie de Tokyo et Pacifique", "Hokkaidō en été"]
  },
  {
    id: "sanma", kanji: "秋刀魚", romaji: "Sanma",
    fr: "Balaou du Pacifique", en: "Pacific saury",
    cat: "hikarimono",
    gout: "Le « poisson-sabre d'automne » : chair grasse et brillante au goût franc, légèrement amer, qui évoque immédiatement l'automne japonais. Cru en sushi lorsqu'il est très frais, avec gingembre et ciboule, il offre une richesse comparable à la sardine avec plus de caractère.",
    regions: ["Hokkaidō (Nemuro) — premiers arrivages d'août", "Côte de Sanriku en automne", "Pacifique nord-ouest"]
  },
  {
    id: "kohada", kanji: "小鰭", romaji: "Kohada",
    fr: "Alose tachetée (jeune)", en: "Gizzard shad",
    cat: "hikarimono",
    gout: "Le neta emblématique du sushi d'Edo : petit poisson argenté salé et vinaigré, à la chair ferme et au goût iodé-acidulé complexe. Sa préparation, très technique, est réputée révéler le niveau d'un chef. Une bouchée d'anthologie pour les amateurs.",
    regions: ["Baie de Tokyo — tradition edomae", "Kyūshū (Saga, Kumamoto)", "Mer intérieure de Seto"]
  },
  {
    id: "sayori", kanji: "細魚", romaji: "Sayori",
    fr: "Demi-bec du Japon", en: "Japanese halfbeak",
    cat: "hikarimono",
    gout: "Poisson fin et effilé comme une aiguille d'argent : chair translucide, délicate et élégante, à la saveur subtilement sucrée avec une pointe d'amertume raffinée. Un neta de printemps très apprécié pour sa beauté visuelle.",
    regions: ["Mer intérieure de Seto", "Baie d'Ishikari (Hokkaidō)", "Chiba et baie de Tokyo au printemps"]
  },

  // ---------- SHIROMI ----------
  {
    id: "tai", kanji: "鯛", romaji: "Tai / Madai",
    fr: "Dorade japonaise", en: "Red sea bream",
    cat: "shiromi",
    gout: "Le roi des poissons blancs au Japon, symbole de fête. Chair rosée translucide, ferme et élastique, au goût délicat, doux et légèrement sucré, avec un umami qui s'épanouit après quelques jours de maturation. Souvent servi avec la peau ébouillantée (matsukawa).",
    regions: ["Naruto (Tokushima) — dorades des tourbillons", "Akashi (Hyōgo)", "Ehime — première région d'élevage", "Meilleur au printemps (sakura-dai)"]
  },
  {
    id: "hirame", kanji: "平目", romaji: "Hirame",
    fr: "Cardeau hirame (flet japonais)", en: "Olive flounder",
    cat: "shiromi",
    gout: "Le poisson plat noble de l'hiver : chair blanche translucide, ferme et fine, au goût très pur, presque austère, qui révèle toute sa profondeur avec quelques jours de maturation. Souvent servi avec ponzu et momiji-oroshi plutôt qu'avec soja.",
    regions: ["Aomori — première zone de pêche", "Jōban (Fukushima, Ibaraki)", "Mer du Japon ; pleine saison en hiver (kan-birame)"]
  },
  {
    id: "engawa", kanji: "縁側", romaji: "Engawa",
    fr: "Muscle de nageoire de flet", en: "Flounder fin muscle",
    cat: "shiromi",
    gout: "Le muscle qui actionne la nageoire du hirame : rare (quatre petites bandes par poisson), croquant, gras et intensément savoureux. Son contraste entre texture ferme et richesse fondante en fait un des morceaux les plus recherchés. Superbe légèrement passé au chalumeau.",
    regions: ["Issu des hirame d'Aomori et de Jōban", "Version abordable : flétan du Groenland (Atlantique nord)"]
  },
  {
    id: "karei", kanji: "鰈", romaji: "Karei",
    fr: "Limande / plie du Japon", en: "Righteye flounder",
    cat: "shiromi",
    gout: "Cousin estival du hirame : chair blanche fine, ferme et rebondissante, au goût léger et élégant. Le shiroshita-karei d'Ōita, pêché dans des eaux mêlées de sources sous-marines, est considéré comme le sommet de l'espèce.",
    regions: ["Hiji (Ōita) — le fameux shiroshita-karei", "Ōhara (Chiba)", "Mer du Japon et Hokkaidō ; meilleur en été"]
  },
  {
    id: "suzuki", kanji: "鱸", romaji: "Suzuki",
    fr: "Bar japonais", en: "Japanese sea bass",
    cat: "shiromi",
    gout: "Le poisson blanc de l'été : chair claire, souple et juteuse, au parfum frais légèrement herbacé. Traditionnellement servi en arai (tranches raffermies à l'eau glacée) qui accentue son croquant. Un shiromi lumineux et désaltérant.",
    regions: ["Baie de Tokyo — tradition edomae", "Mer intérieure de Seto (Akashi)", "Estuaires de tout l'archipel ; pleine saison en été"]
  },
  {
    id: "kinmedai", kanji: "金目鯛", romaji: "Kinmedai",
    fr: "Béryx long (dorade œil d'or)", en: "Splendid alfonsino",
    cat: "shiromi",
    gout: "Poisson des profondeurs à la robe écarlate et à l'œil doré : chair blanc rosé, moelleuse et grasse, d'une douceur voluptueuse. Souvent servi avec la peau snackée au chalumeau qui libère un gras parfumé irrésistible.",
    regions: ["Shimoda et péninsule d'Izu (Shizuoka)", "Chōshi (Chiba)", "Fosses du Pacifique au large de Kantō ; meilleur en hiver"]
  },
  {
    id: "nodoguro", kanji: "喉黒", romaji: "Nodoguro / Akamutsu",
    fr: "Bar à gorge noire", en: "Blackthroat seaperch",
    cat: "shiromi",
    gout: "Surnommé le « toro des poissons blancs » : chair d'une richesse en gras exceptionnelle, fondante et sucrée, à l'umami profond. Poisson de luxe de la mer du Japon, souvent servi aburi pour faire perler son gras. Une bouchée mémorable.",
    regions: ["Shimane et Yamaguchi — mer du Japon", "Ishikawa et Niigata", "Meilleur de l'automne à l'hiver"]
  },
  {
    id: "isaki", kanji: "伊佐木", romaji: "Isaki",
    fr: "Grondeur japonais", en: "Chicken grunt",
    cat: "shiromi",
    gout: "Poisson blanc du début d'été, au gras étonnamment généreux pour un shiromi : chair blanc rosé, souple et juteuse, au goût doux et rond. Les spécimens de mai-juin, avant la ponte, sont surnommés « isaki de la pluie des prunes ».",
    regions: ["Mer intérieure de Seto", "Kyūshū (Nagasaki)", "Péninsules d'Izu et de Bōsō ; pleine saison en été"]
  },
  {
    id: "fugu", kanji: "河豚", romaji: "Fugu",
    fr: "Poisson-globe", en: "Pufferfish",
    cat: "shiromi",
    gout: "Le plus célèbre des poissons à licence : chair translucide, très ferme et élastique, au goût d'une pureté extrême, presque minérale. En sushi, souvent accompagné de ponzu et ciboule. Sa préparation est strictement réservée à des chefs certifiés en raison de la toxine de ses viscères.",
    regions: ["Shimonoseki (Yamaguchi) — capitale du fugu", "Mer intérieure de Seto", "Élevage à Nagasaki et Kumamoto ; saison hivernale"]
  },

  // ---------- ANGUILLES ----------
  {
    id: "unagi", kanji: "鰻", romaji: "Unagi",
    fr: "Anguille japonaise (eau douce)", en: "Freshwater eel",
    cat: "anguille",
    gout: "Toujours servie cuite : grillée et laquée à la sauce tare sucrée-salée (kabayaki). Chair grasse, moelleuse, presque fondante, au parfum fumé caramélisé. Riche et réconfortante, c'est traditionnellement le plat des grandes chaleurs d'été.",
    regions: ["Lac Hamana (Shizuoka) — berceau de l'élevage", "Kagoshima et Aichi — premières régions productrices", "Stocks sauvages devenus rares (espèce menacée)"]
  },
  {
    id: "anago", kanji: "穴子", romaji: "Anago",
    fr: "Congre japonais", en: "Conger eel",
    cat: "anguille",
    gout: "Le pendant marin et edomae de l'unagi : mijoté puis nappé de tsume (réduction sucrée), il est plus léger, plus délicat et moins gras que l'anguille d'eau douce. Texture aérienne qui s'effondre en bouche — un final classique du repas de sushi.",
    regions: ["Baie de Tokyo (Haneda) — tradition edomae", "Akashi et mer intérieure de Seto", "Tsushima (Nagasaki)"]
  },

  // ---------- CRUSTACÉS ----------
  {
    id: "ebi", kanji: "海老", romaji: "Ebi",
    fr: "Crevette cuite", en: "Cooked shrimp",
    cat: "crustace",
    gout: "La crevette pochée puis ouverte en papillon, familière de tous les plateaux : chair ferme et rebondissante, saveur douce et sucrée, sans aucune agressivité. Un neta rassurant, parfait pour les débutants et les enfants.",
    regions: ["Élevages d'Asie du Sud-Est (vannamei, black tiger)", "Argentine — crevette rouge sauvage", "Japon : petites pêcheries côtières"]
  },
  {
    id: "amaebi", kanji: "甘海老", romaji: "Amaebi",
    fr: "Crevette nordique (crue)", en: "Sweet shrimp",
    cat: "crustace",
    gout: "Littéralement « crevette sucrée » : servie crue, elle offre une texture collante, presque crémeuse, et une douceur sucrée remarquable qui se développe quelques jours après la pêche. Souvent deux pièces par nigiri, parfois coiffées de leurs œufs bleus.",
    regions: ["Mer du Japon : Toyama, Ishikawa, Niigata", "Hokkaidō", "Atlantique nord : Canada, Groenland, Norvège"]
  },
  {
    id: "botanebi", kanji: "牡丹海老", romaji: "Botan ebi",
    fr: "Crevette botan", en: "Botan shrimp",
    cat: "crustace",
    gout: "La grande sœur luxueuse de l'amaebi, nommée d'après la pivoine : chair épaisse, dense et croquante, à la fois sucrée et profondément umami. Une seule pièce suffit à couvrir le riz. Sa tête, grillée ou en soupe miso, est un délice à part entière.",
    regions: ["Baie de Toyama", "Hokkaidō (Rumoi, Mashike)", "Pacifique nord (Canada, Alaska)"]
  },
  {
    id: "kurumaebi", kanji: "車海老", romaji: "Kuruma ebi",
    fr: "Crevette kuruma (tigrée du Japon)", en: "Japanese tiger prawn",
    cat: "crustace",
    gout: "La crevette noble du sushi edomae, juste pochée pour être servie tiède : chair ferme et croquante, parfum intense de crustacé, douceur élégante et robe rayée spectaculaire. À mi-chemin entre cru et cuit, c'est un sommet de l'art du sushi-ya.",
    regions: ["Mer intérieure de Seto", "Kyūshū (Kumamoto, Ōita) — élevage traditionnel", "Baie de Tokyo historiquement"]
  },
  {
    id: "shako", kanji: "蝦蛄", romaji: "Shako",
    fr: "Squille (crevette-mante)", en: "Mantis shrimp",
    cat: "crustace",
    gout: "Un neta d'initié au physique étrange : pochée puis badigeonnée de tsume, la squille offre une chair souple au goût marin profond, entre crevette et crabe, avec une légère amertume noble. Les femelles pleines d'œufs, au début de l'été, sont les plus prisées.",
    regions: ["Koshiba, baie de Tokyo — tradition edomae", "Oshoro (Hokkaidō)", "Mer intérieure de Seto (Okayama)"]
  },
  {
    id: "zuwaigani", kanji: "楚蟹", romaji: "Zuwai-gani",
    fr: "Crabe des neiges", en: "Snow crab",
    cat: "crustace",
    gout: "Chair blanche filandreuse, juteuse et délicatement sucrée, à l'arôme marin raffiné. En sushi, la chair de pattes est montée en nigiri ou en gunkan, parfois liée au corail. Les crabes de la mer du Japon (Echizen, Matsuba) sont un luxe hivernal absolu.",
    regions: ["Echizen (Fukui) et Matsuba (Tottori, Hyōgo)", "Hokkaidō et mer d'Okhotsk", "Canada et Alaska pour l'importation ; saison : hiver"]
  },
  {
    id: "tarabagani", kanji: "鱈場蟹", romaji: "Taraba-gani",
    fr: "Crabe royal du Kamtchatka", en: "Red king crab",
    cat: "crustace",
    gout: "Le géant des crabes : pattes énormes à la chair dense, charnue et juteuse, plus puissante et plus sucrée que le crabe des neiges. Une bouchée spectaculaire et généreuse, parfois légèrement grillée pour exalter son parfum.",
    regions: ["Mer d'Okhotsk et Hokkaidō (Wakkanai, Abashiri)", "Kamtchatka (Russie)", "Mer de Béring (Alaska)"]
  },

  // ---------- COQUILLAGES ----------
  {
    id: "hotate", kanji: "帆立", romaji: "Hotate",
    fr: "Coquille Saint-Jacques", en: "Scallop",
    cat: "coquillage",
    gout: "La noix de pétoncle géant du Japon : crue, elle est soyeuse, fondante et remarquablement sucrée, avec un umami rond qui plaît à tous. L'un des coquillages les plus accessibles et les plus aimés, superbe aussi en aburi au chalumeau.",
    regions: ["Hokkaidō (lac Saroma, Okhotsk) — premier producteur", "Baie de Mutsu (Aomori)", "Sanriku (Iwate, Miyagi)"]
  },
  {
    id: "akagai", kanji: "赤貝", romaji: "Akagai",
    fr: "Arche de Broughton (coque sanguine)", en: "Ark shell",
    cat: "coquillage",
    gout: "Coquillage rouge orangé emblématique de l'edomae : chair croquante et élastique, parfum marin intense et finale légèrement sucrée. Le claquement du coquillage sur la planche avant service est un rituel des comptoirs traditionnels. Son manteau (himo) se déguste aussi.",
    regions: ["Yuriage (Miyagi) — la référence absolue", "Baie de Tokyo historiquement", "Mer intérieure de Seto et Kyūshū"]
  },
  {
    id: "hokkigai", kanji: "北寄貝", romaji: "Hokkigai",
    fr: "Mactre de Sakhaline", en: "Surf clam",
    cat: "coquillage",
    gout: "Coquillage nordique à la pointe violacée qui rosit à la cuisson : généralement blanchi quelques secondes, il devient croquant, juteux et nettement sucré. Un goût marin franc et une jolie mâche, très populaire à Hokkaidō.",
    regions: ["Tomakomai (Hokkaidō) — premier port de pêche", "Aomori et Sanriku", "Canada pour l'importation (surf clam)"]
  },
  {
    id: "tsubugai", kanji: "螺", romaji: "Tsubu-gai",
    fr: "Bulot du Japon", en: "Whelk",
    cat: "coquillage",
    gout: "Gastéropode des mers froides servi cru : chair très croquante, presque craquante sous la dent, au goût marin pur et à la douceur discrète. Un neta de texture par excellence, apprécié des amateurs de coquillages fermes.",
    regions: ["Hokkaidō (Okhotsk) — principale origine", "Aomori et mer du Japon nord", "Sanriku"]
  },
  {
    id: "mirugai", kanji: "海松貝", romaji: "Mirugai",
    fr: "Panope du Japon", en: "Gaper clam / Geoduck",
    cat: "coquillage",
    gout: "Le grand siphon d'un coquillage fouisseur : ébouillanté puis pelé, il offre un croquant spectaculaire, une saveur iodée profonde et une douceur persistante. Un des coquillages les plus chers et les plus recherchés des connaisseurs.",
    regions: ["Baie de Mikawa (Aichi)", "Baie de Tokyo (Kisarazu, Chiba)", "Panope du Pacifique importée du Canada et des États-Unis"]
  },
  {
    id: "awabi", kanji: "鮑", romaji: "Awabi",
    fr: "Ormeau", en: "Abalone",
    cat: "coquillage",
    gout: "Le coquillage le plus prestigieux : cru, il est ferme et croquant avec un parfum d'algue raffiné ; cuit à la vapeur de saké (mushi-awabi), il devient tendre et libère un umami extraordinaire, souvent accompagné d'une sauce à son propre foie.",
    regions: ["Péninsule de Bōsō (Chiba) — pêche des ama", "Sanriku (Iwate)", "Îles d'Izu ; pleine saison en été"]
  },
  {
    id: "kaki", kanji: "牡蠣", romaji: "Kaki",
    fr: "Huître", en: "Oyster",
    cat: "coquillage",
    gout: "En sushi, souvent en gunkan, crue avec ponzu ou brièvement pochée : chair laiteuse, grasse et charnue, au goût marin puissant, entre crème et iode. Les huîtres d'hiver, gorgées de glycogène, sont d'une rondeur incomparable.",
    regions: ["Hiroshima — premier producteur du Japon", "Sanriku (Miyagi)", "Akkeshi (Hokkaidō) — huîtres réputées toute l'année"]
  },

  // ---------- CÉPHALOPODES ----------
  {
    id: "ika", kanji: "烏賊", romaji: "Ika",
    fr: "Calmar / seiche", en: "Squid",
    cat: "cephalopode",
    gout: "Chair blanc nacré, dense et légèrement collante, à la douceur sucrée qui s'intensifie avec un quadrillage au couteau. Selon la saison : sumi-ika ferme et élégant, aori-ika épais et intensément sucré (le roi des calmars), yari-ika fin et tendre. Souvent servi avec sel et sudachi.",
    regions: ["Hakodate (Hokkaidō) — ville du calmar", "Yobuko (Saga) — calmar vivant translucide", "Mer du Japon et côtes de tout l'archipel"]
  },
  {
    id: "tako", kanji: "蛸", romaji: "Tako",
    fr: "Poulpe", en: "Octopus",
    cat: "cephalopode",
    gout: "Généralement poché ou massé puis cuit : tranches aux bords violets, texture ferme et rebondissante, goût doux et umami discret. Le poulpe d'Akashi, musclé par les courants du détroit, est réputé pour sa saveur profonde. Parfois servi en sakura-ni, mijoté fondant.",
    regions: ["Akashi (Hyōgo) — le poulpe légendaire", "Kujūkuri et Sajima (Kantō)", "Afrique de l'Ouest (Mauritanie, Maroc) pour l'importation"]
  },
  {
    id: "hotaruika", kanji: "蛍烏賊", romaji: "Hotaru-ika",
    fr: "Calmar luciole", en: "Firefly squid",
    cat: "cephalopode",
    gout: "Minuscule calmar bioluminescent servi entier, blanchi : une bouchée entière d'océan, où le corps tendre libère des viscères crémeux, riches et doux-amers. Un délice printanier éphémère, souvent en gunkan avec une sauce miso vinaigrée (sumiso).",
    regions: ["Baie de Toyama — remontées spectaculaires au printemps", "Hyōgo (mer du Japon)", "Saison très courte : mars à mai"]
  },

  // ---------- ŒUFS & OURSIN ----------
  {
    id: "ikura", kanji: "いくら", romaji: "Ikura",
    fr: "Œufs de saumon", en: "Salmon roe",
    cat: "oeufs",
    gout: "Grosses billes orange marinées au soja ou au sel : elles éclatent en bouche en libérant un jus riche, salin et umami, adouci par une rondeur grasse. Servi en gunkan, souvent avec une pointe de concombre ou de shiso. Un festival de texture.",
    regions: ["Hokkaidō — saumons d'automne", "Sanriku (Iwate, Miyagi)", "Alaska et Russie pour l'importation"]
  },
  {
    id: "tobiko", kanji: "飛子", romaji: "Tobiko",
    fr: "Œufs de poisson volant", en: "Flying fish roe",
    cat: "oeufs",
    gout: "Minuscules œufs orange vif au croquant pétillant caractéristique, salés et légèrement fumés. Moins riches que l'ikura, ils apportent surtout une texture crépitante joyeuse. Souvent teintés au wasabi (vert) ou à l'encre de seiche (noir) dans les rolls.",
    regions: ["Kyūshū (mer de Chine orientale)", "Taïwan et Indonésie — principales origines", "Pérou"]
  },
  {
    id: "kazunoko", kanji: "数の子", romaji: "Kazunoko",
    fr: "Œufs de hareng", en: "Herring roe",
    cat: "oeufs",
    gout: "Bloc d'œufs doré à la texture unique : un croquant crépitant, presque caoutchouteux, qui craque sous la dent en cascade. Saumuré puis dessalé, son goût est subtil et marin. Symbole de prospérité, incontournable du Nouvel An japonais.",
    regions: ["Hokkaidō (Rumoi) — tradition du hareng", "Alaska et Colombie-Britannique (Canada)", "Mer d'Okhotsk"]
  },
  {
    id: "uni", kanji: "雲丹", romaji: "Uni",
    fr: "Oursin (gonades)", en: "Sea urchin",
    cat: "oeufs",
    gout: "Les langues d'oursin, du jaune pâle à l'orange soutenu : texture crémeuse fondante et goût unique, à la fois sucré, iodé et profondément umami, avec une pointe d'amertume marine. Clivant mais culte : le bafun-uni, intense, et le murasaki-uni, plus délicat.",
    regions: ["Rishiri et Rebun (Hokkaidō) — le sommet absolu", "Sanriku (Iwate)", "Hokuriku et Kyūshū ; importations de Californie et du Chili"]
  },

  // ---------- AUTRES ----------
  {
    id: "tamago", kanji: "玉子", romaji: "Tamago",
    fr: "Omelette japonaise", en: "Sweet omelet",
    cat: "autre",
    gout: "L'omelette sucrée-salée montée couche par couche, parfois enrichie de crevette ou de poisson mixés dans la tradition edomae. Moelleuse, dense et parfumée au dashi, elle se déguste souvent en fin de repas — on dit qu'elle révèle, à elle seule, le savoir-faire d'une maison.",
    regions: ["Préparée dans chaque sushi-ya (pas de pêche !)", "Tradition edomae : tamago au shiba-ebi de la baie de Tokyo"]
  }
];
