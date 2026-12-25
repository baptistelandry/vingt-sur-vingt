// Suite de la base de faits. Une table qui reprend la même question complète la première.
if (typeof module !== "undefined") Object.assign(globalThis, require("./faits.js"));

/* ---------- Géographie ---------- */
paires("geo", "Dans quel département français se trouve cette préfecture : {} ?", "Quelle est la préfecture de ce département : {} ?", `
2: Marseille=Bouches-du-Rhône; Lille=Nord; Lyon=Rhône; Bordeaux=Gironde; Nice=Alpes-Maritimes
3: Toulouse=Haute-Garonne; Nantes=Loire-Atlantique; Strasbourg=Bas-Rhin; Rennes=Ille-et-Vilaine; Montpellier=Hérault; Dijon=Côte-d'Or
4: Grenoble=Isère; Rouen=Seine-Maritime; Clermont-Ferrand=Puy-de-Dôme; Ajaccio=Corse-du-Sud; Toulon=Var; Orléans=Loiret; Tours=Indre-et-Loire
5: Quimper=Finistère; Metz=Moselle; Limoges=Haute-Vienne; Besançon=Doubs; Amiens=Somme; Poitiers=Vienne; Perpignan=Pyrénées-Orientales; Annecy=Haute-Savoie; Bastia=Haute-Corse; Angers=Maine-et-Loire
6: Arras=Pas-de-Calais; Chambéry=Savoie; Avignon=Vaucluse; Pau=Pyrénées-Atlantiques; La Rochelle=Charente-Maritime; Le Mans=Sarthe; Vannes=Morbihan; Colmar=Haut-Rhin; Caen=Calvados; Troyes=Aube; Nîmes=Gard
7: Angoulême=Charente; Périgueux=Dordogne; Carcassonne=Aude; Épinal=Vosges; Valence=Drôme; Niort=Deux-Sèvres; Blois=Loir-et-Cher; Chartres=Eure-et-Loir; Saint-Brieuc=Côtes-d'Armor; Évreux=Eure; Agen=Lot-et-Garonne; Bourges=Cher
8: Aurillac=Cantal; Cahors=Lot; Rodez=Aveyron; Tarbes=Hautes-Pyrénées; Mâcon=Saône-et-Loire; Nevers=Nièvre; Auxerre=Yonne; Laon=Aisne; Laval=Mayenne; Gap=Hautes-Alpes; Mende=Lozère; Beauvais=Oise; Mont-de-Marsan=Landes; Albi=Tarn
9: Foix=Ariège; Privas=Ardèche; Tulle=Corrèze; Guéret=Creuse; Moulins=Allier; Châteauroux=Indre; Vesoul=Haute-Saône; Chaumont=Haute-Marne; Bar-le-Duc=Meuse; Alençon=Orne; Lons-le-Saunier=Jura; Digne-les-Bains=Alpes-de-Haute-Provence
10: Châlons-en-Champagne=Marne; Charleville-Mézières=Ardennes; Montauban=Tarn-et-Garonne; Le Puy-en-Velay=Haute-Loire; Auch=Gers; Belfort=Territoire de Belfort; Saint-Lô=Manche; La Roche-sur-Yon=Vendée; Bourg-en-Bresse=Ain; Évry-Courcouronnes=Essonne
`, "vk");
paires("geo", "Dans quel pays se trouve cette ville : {} ?", "Laquelle de ces villes se trouve dans ce pays : {} ?", `
1: Barcelone=Espagne; New York=États-Unis; Milan=Italie; Liverpool=Royaume-Uni
2: Munich=Allemagne; Shanghai=Chine; Casablanca=Maroc; Genève=Suisse; Sydney=Australie; Venise=Italie; Rio de Janeiro=Brésil
3: Istanbul=Turquie; Montréal=Canada; Porto=Portugal; Bombay=Inde; Dubaï=Émirats arabes unis; Osaka=Japon; Anvers=Belgique; Salzbourg=Autriche
4: Cracovie=Pologne; Rotterdam=Pays-Bas; Le Cap=Afrique du Sud; Oran=Algérie; Cancún=Mexique; Göteborg=Suède; Thessalonique=Grèce; Saint-Pétersbourg=Russie
5: Bergen=Norvège; Lagos=Nigeria; Alexandrie=Égypte; Auckland=Nouvelle-Zélande; Split=Croatie; Karachi=Pakistan; Medellín=Colombie; Busan=Corée du Sud; Odessa=Ukraine
6: Douala=Cameroun; Cusco=Pérou; Ispahan=Iran; Valparaíso=Chili; Brno=Tchéquie; Chittagong=Bangladesh; Aarhus=Danemark; Tampere=Finlande; Sfax=Tunisie
7: Mombasa=Kenya; Guayaquil=Équateur; Timișoara=Roumanie; Plovdiv=Bulgarie; Mossoul=Irak; Cebu=Philippines; Kumasi=Ghana; Cork=Irlande; Alep=Syrie
8: Almaty=Kazakhstan; Batoumi=Géorgie; Novi Sad=Serbie; Benghazi=Libye; Mandalay=Birmanie; Bobo-Dioulasso=Burkina Faso; Kaunas=Lituanie; Maracaibo=Venezuela; Košice=Slovaquie
9: Boukhara=Ouzbékistan; Bulawayo=Zimbabwe; Maribor=Slovénie; Lubumbashi=République démocratique du Congo; Tartu=Estonie; Cochabamba=Bolivie; Gyumri=Arménie; Durrës=Albanie; Debrecen=Hongrie
10: Nouadhibou=Mauritanie; Och=Kirghizistan; Pakse=Laos; Beira=Mozambique; Encarnación=Paraguay; Gandja=Azerbaïdjan; Ndola=Zambie; Lobito=Angola; Bitola=Macédoine du Nord; Khoudjand=Tadjikistan
`, "v");
paires("geo", "Quelle ville est la capitale de cet État américain : {} ?", "De quel État américain {} est-elle la capitale ?", `
5: Californie=Sacramento; Texas=Austin; Massachusetts=Boston; Géorgie=Atlanta; Hawaï=Honolulu
7: Floride=Tallahassee; New York=Albany; Colorado=Denver; Illinois=Springfield; Arizona=Phoenix; Tennessee=Nashville; Louisiane=Bâton-Rouge
9: Nevada=Carson City; Pennsylvanie=Harrisburg; Washington=Olympia; Ohio=Columbus; Utah=Salt Lake City; Michigan=Lansing; Minnesota=Saint Paul; Alaska=Juneau; Nouveau-Mexique=Santa Fe
10: Oregon=Salem; Wisconsin=Madison; Montana=Helena; Kentucky=Frankfort; Vermont=Montpelier; Dakota du Nord=Bismarck; Dakota du Sud=Pierre; Delaware=Dover; Maine=Augusta; Missouri=Jefferson City; Idaho=Boise
`, "v");
paires("geo", "Quel fleuve ou quelle rivière traverse cette ville : {} ?", "Laquelle de ces villes est traversée par ce cours d'eau : {} ?", `
1: Paris=la Seine
2: Londres=la Tamise; Bordeaux=la Garonne; Le Caire=le Nil
3: Rome=le Tibre; Nantes=la Loire; Vienne=le Danube; Avignon=le Rhône
4: Lisbonne=le Tage; Prague=la Vltava; Florence=l'Arno; Berlin=la Spree
5: Grenoble=l'Isère; Bagdad=le Tigre; Varsovie=la Vistule; Cologne=le Rhin; Saint-Pétersbourg=la Neva
6: Dublin=la Liffey; Séville=le Guadalquivir; Montréal=le Saint-Laurent; Hambourg=l'Elbe; Kiev=le Dniepr
7: Metz=la Moselle; Turin=le Pô; Saragosse=l'Èbre; Volgograd=la Volga; Albi=le Tarn; Liège=la Meuse
8: Porto=le Douro; Brazzaville=le Congo; Phnom Penh=le Mékong; Shanghai=le Huangpu; Vérone=l'Adige
9: Tbilissi=la Koura; Mérida en Espagne=le Guadiana; Niamey=le Niger; Rostov=le Don
10: Vilnius=la Neris; Ljubljana=la Ljubljanica; Omsk=l'Irtych; Krasnoïarsk=l'Ienisseï; Lahore=la Ravi; Novossibirsk=l'Ob
`, "v");
nombres("geo", "Lequel de ces pays est le plus peuplé (en millions d'habitants) ?", `
2: Inde=1430; France=68; Belgique=11.8; États-Unis=335; Luxembourg=0.66
4: Brésil=212; Japon=124; Allemagne=84; Canada=40; Portugal=10.5; Mexique=130
6: Indonésie=280; Nigeria=228; Égypte=113; Turquie=85; Corée du Sud=51.7; Australie=26.5; Suisse=8.9
8: Pakistan=245; Éthiopie=128; Philippines=115; Iran=90; Kenya=55; Chili=19.6; Grèce=10.3
10: Bangladesh=172; Tanzanie=67; Ouzbékistan=36; Ghana=34; Cambodge=17.5; Bolivie=12.2; Laos=7.6; Uruguay=3.4; Mongolie=2.4
`);

/* ---------- Histoire ---------- */
dates("hist", "En quelle année a eu lieu cet événement : {} ?", "Lequel de ces événements est le plus ancien ?", `
1: Exécution de Louis XVI=1793; Début de la Révolution française, réunion des États généraux=1789
2: Bataille de Verdun=1916; Appel du général de Gaulle depuis Londres=1940; Mise en service de l'euro en pièces et billets=2002
3: Abolition de la peine de mort en France=1981; Attaque de Pearl Harbor=1941; Bombardement atomique d'Hiroshima=1945; Construction du mur de Berlin=1961; Armistice franco-allemand signé à Rethondes=1940
4: Création de l'ONU=1945; Mort de Napoléon à Sainte-Hélène=1821; Début de la guerre de Sécession=1861; Traité de Maastricht=1992; Dissolution de l'URSS=1991; Inauguration de la tour Eiffel=1889
5: Prise de Rome par les Wisigoths=410; Couronnement de Guillaume le Conquérant en Angleterre=1066; Première croisade prêchée à Clermont=1095; Grande peste de Marseille=1720; Crise des missiles de Cuba=1962; Bataille de Stalingrad, capitulation allemande=1943; Front populaire au pouvoir en France=1936
6: Grand incendie de Londres=1666; Abolition des privilèges=1789; Proclamation de l'Empire allemand à Versailles=1871; Guerre des Six Jours=1967; Début de l'affaire Dreyfus=1894; Pose de la première pierre de Saint-Pétersbourg=1703; Coup d'État du 18 Brumaire=1799
7: Assassinat de Jules César=-44; Bataille de Marathon=-490; Mort de Mahomet=632; Schisme entre Rome et Constantinople=1054; Défenestration de Prague=1618; Ouverture du canal de Suez=1869; Nuit de Cristal=1938
8: Destruction de Carthage=-146; Bataille d'Actium=-31; Éruption du Vésuve sur Pompéi=79; Édit de Milan=313; Congrès de Vienne, acte final=1815; Révolution des Œillets=1974; Bataille de Diên Biên Phu=1954; Restauration de Meiji=1868
9: Concile de Nicée=325; Chute du dernier empereur romain d'Occident=476; Bataille de Castillon=1453; Tremblement de terre de Lisbonne=1755; Bataille de Culloden=1746; Paix de Nimègue=1678; Bataille de Lens=1648; Traité de Nankin=1842
10: Bataille des champs Catalauniques=451; Bataille du lac Peïpous=1242; Traité de Brétigny=1360; Bataille de Mohács=1526; Traité de Karlowitz=1699; Bataille de Rocroi=1643; Défaite de Varus à Teutobourg=9; Traité de Campoformio=1797
`);
paires("hist", "Qui se cache derrière cette description : {} ?", null, `
1: Roi de France guillotiné en janvier 1793=Louis XVI; Navigateur arrivé en Amérique en 1492=Christophe Colomb
2: Dictateur de l'Allemagne nazie=Adolf Hitler; Empereur couronné à Rome en 800=Charlemagne; Pasteur du discours « I have a dream »=Martin Luther King
3: Roi de France du château de Chambord et de Marignan=François Ier; Dictateur soviétique de 1924 à 1953=Joseph Staline; Résistant français unificateur, mort en 1943=Jean Moulin; Explorateur vénitien parti en Chine=Marco Polo
4: Roi de France protestant converti, auteur de l'édit de Nantes=Henri IV; Premier roi des Francs baptisé=Clovis; Dictateur fasciste italien, le Duce=Benito Mussolini; Femme politique de la loi sur l'IVG en 1975=Simone Veil; Meneur de la révolution bolchevique=Lénine
5: Garde des Sceaux de l'abolition de la peine de mort=Robert Badinter; Premier tour du monde, commencé sous son commandement=Magellan; Navigateur qui atteignit l'Inde en 1498=Vasco de Gama; Empereur romain accusé de l'incendie de Rome=Néron; Vainqueur de Verdun devenu chef du régime de Vichy=Philippe Pétain
6: Auteure de la Déclaration des droits de la femme en 1791=Olympe de Gouges; Homme politique du décret d'abolition de l'esclavage en 1848=Victor Schœlcher; Journaliste révolutionnaire assassiné dans sa baignoire en 1793=Marat; Tsar fondateur de Saint-Pétersbourg=Pierre le Grand; Leader de l'indépendance du Viêt Nam=Hô Chi Minh
7: Roi babylonien d'un célèbre code=Hammurabi; Surintendant de Vaux-le-Vicomte arrêté en 1661=Nicolas Fouquet; Reine d'Angleterre et de France, épouse d'Henri II Plantagenêt=Aliénor d'Aquitaine; Premier empereur romain=Auguste; Fondateur du parti communiste chinois au pouvoir en 1949=Mao Zedong
8: Athénien associé à l'âge d'or de la démocratie=Périclès; Roi des Huns=Attila; Sultan ottoman qui assiégea Vienne en 1529=Soliman le Magnifique; Pharaon du culte d'Aton=Akhenaton; Président chilien renversé en 1973=Salvador Allende
9: Connétable breton de Charles V=Bertrand du Guesclin; Dictateur portugais de l'Estado Novo=Salazar; Dernier empereur aztèque=Cuauhtémoc; Moine noir de la cour des Romanov=Raspoutine; Roi perse vaincu à Salamine=Xerxès
10: Ministre d'Henri IV aux « deux mamelles de la France »=Sully; Dernier empereur inca exécuté en 1533=Atahualpa; Reine de Palmyre vaincue par Aurélien=Zénobie; Maire du palais, père de Charlemagne=Pépin le Bref; Amiral chinois des expéditions du XVe siècle=Zheng He
`, "vn");

/* ---------- Littérature ---------- */
paires("lit", "Qui a écrit « {} » ?", null, `
1: Les Fourberies de Scapin=Molière; La Cigale et la Fourmi=Jean de La Fontaine; Le Tour du monde en quatre-vingts jours=Jules Verne; Cendrillon (version de 1697)=Charles Perrault
2: Le Bourgeois gentilhomme=Molière; Les Malheurs de Sophie=La comtesse de Ségur; La Petite Fille aux allumettes=Hans Christian Andersen; Charlie et la Chocolaterie=Roald Dahl; Le Journal d'Anne Frank=Anne Frank; Le Hobbit=J. R. R. Tolkien
3: La Peste=Albert Camus; Le Horla=Guy de Maupassant; Macbeth=William Shakespeare; L'Assommoir=Émile Zola; Les Contemplations=Victor Hugo; Ils étaient dix=Agatha Christie; La Ferme des animaux=George Orwell; Croc-Blanc=Jack London; Le Comte de Monte-Cristo=Alexandre Dumas
4: Andromaque=Jean Racine; Zadig=Voltaire; Les Confessions (XVIIIe siècle)=Jean-Jacques Rousseau; Huis clos=Jean-Paul Sartre; Le Vieil Homme et la Mer=Ernest Hemingway; Antigone (1944)=Jean Anouilh; La Chartreuse de Parme=Stendhal; Paroles=Jacques Prévert; Robinson Crusoé=Daniel Defoe
5: Le Mariage de Figaro=Beaumarchais; Eugénie Grandet=Honoré de Balzac; Rhinocéros=Eugène Ionesco; Gatsby le Magnifique=F. Scott Fitzgerald; Fahrenheit 451=Ray Bradbury; Les Voyages de Gulliver=Jonathan Swift; Le Meilleur des mondes=Aldous Huxley; Anna Karénine=Léon Tolstoï; Une saison en enfer=Arthur Rimbaud; Oliver Twist=Charles Dickens
6: Le Jeu de l'amour et du hasard=Marivaux; Les Mémoires d'outre-tombe=Chateaubriand; Capitale de la douleur=Paul Éluard; La Condition humaine=André Malraux; Sa Majesté des mouches=William Golding; Le Procès=Franz Kafka; La Promesse de l'aube=Romain Gary; Lorenzaccio=Alfred de Musset; Les Hauts de Hurlevent=Emily Brontë; Jane Eyre=Charlotte Brontë
7: La Modification=Michel Butor; Nadja=André Breton; Tristes Tropiques=Claude Lévi-Strauss; Les Buddenbrook=Thomas Mann; Manon Lescaut=L'abbé Prévost; L'Écume des jours=Boris Vian; Le Docteur Jivago=Boris Pasternak; La Cerisaie=Anton Tchekhov; Faust, tragédie de 1808=Goethe; Ubu roi=Alfred Jarry
8: Les Caves du Vatican=André Gide; Le Parti pris des choses=Francis Ponge; La Route des Flandres=Claude Simon; Les Vagues=Virginia Woolf; Tandis que j'agonise=William Faulkner; Auto-da-fé=Elias Canetti; Le Joueur d'échecs=Stefan Zweig; La Maison aux esprits=Isabel Allende; Le Paradis perdu=John Milton
9: Gargouilles=Thomas Bernhard; L'Aleph=Jorge Luis Borges; Le Quatuor d'Alexandrie=Lawrence Durrell; Nedjma=Kateb Yacine; Le Pavillon d'or=Yukio Mishima; Kaputt=Curzio Malaparte; Le Roman de la momie=Théophile Gautier; Les Regrets=Joachim du Bellay; La Jérusalem délivrée=Le Tasse
10: Les Somnambules=Hermann Broch; Locus Solus=Raymond Roussel; Les Détectives sauvages=Roberto Bolaño; Roland furieux=L'Arioste; Berlin Alexanderplatz=Alfred Döblin; La Vie est un songe=Pedro Calderón de la Barca; Délie=Maurice Scève; Pétersbourg=Andreï Biély; Les Lusiades=Luís de Camões
`);
dates("lit", null, "Laquelle de ces œuvres a été publiée la première ?", `
3: Les Fables de La Fontaine, premier recueil=1668; Les Misérables=1862; Le Petit Prince=1943; Harry Potter à l'école des sorciers=1997; Germinal=1885
5: Candide=1759; Madame Bovary=1857; L'Étranger=1942; Don Quichotte, première partie=1605; Frankenstein=1818; 1984=1949
7: Gargantua=1534; La Princesse de Clèves=1678; Les Liaisons dangereuses=1782; Le Rouge et le Noir=1830; Voyage au bout de la nuit=1932; Dracula=1897
9: Manon Lescaut=1731; Moby Dick=1851; À rebours=1884; Les Faux-monnayeurs=1925; Ulysse=1922; La Vie mode d'emploi=1978; Lolita=1955
`);

/* ---------- Langue française ---------- */
paires("lang", "Quel est le contraire de « {} » ?", null, `
1: grand=petit; chaud=froid; rapide=lent; ouvert=fermé; jour=nuit; propre=sale; plein=vide
2: départ=arrivée; ami=ennemi; monter=descendre; victoire=défaite; ancien=moderne; facile=difficile; augmenter=diminuer
3: minimum=maximum; intérieur=extérieur; optimiste=pessimiste; pluriel=singulier; majorité=minorité; permettre=interdire
4: nomade=sédentaire; concave=convexe; innocent=coupable; offensif=défensif; simplifier=compliquer; théorie=pratique
5: abstrait=concret; altruiste=égoïste; synonyme=antonyme; inné=acquis; amont=aval; hétérogène=homogène
6: misanthrope=philanthrope; prodigue=avare; éphémère=éternel; euphémisme=hyperbole; diurne=nocturne; centripète=centrifuge
7: endogène=exogène; implicite=explicite; diachronique=synchronique; exotérique=ésotérique; analytique=synthétique; monothéiste=polythéiste
8: apogée=périgée; mélioratif=péjoratif; laudatif=dépréciatif; anabolisme=catabolisme; aphélie=périhélie; allopathie=homéopathie
9: eutrophe=oligotrophe; dolichocéphale=brachycéphale; cacophonie=euphonie; diastole=systole; protase=apodose
10: misonéisme=philonéisme; eupnée=dyspnée; xérophile=hygrophile; prolepse=analepse; dextrogyre=lévogyre
`, "v1");
paires("lang", "Qu'étudie cette science : {} ?", "Comment s'appelle la science qui étudie : {} ?", `
2: la géologie=les roches et la Terre; la zoologie=les animaux; la botanique=les plantes
3: la météorologie=le temps qu'il fait; l'archéologie=les vestiges du passé; la psychologie=l'esprit et le comportement; la volcanologie=les volcans
4: l'entomologie=les insectes; la paléontologie=les fossiles; la cardiologie=le cœur; l'ornithologie=les oiseaux; la sismologie=les tremblements de terre
5: l'étymologie=l'origine des mots; la spéléologie=les grottes; la dermatologie=la peau; l'égyptologie=l'Égypte ancienne; la graphologie=l'écriture manuscrite
6: l'ichtyologie=les poissons; la mycologie=les champignons; l'herpétologie=les reptiles; la généalogie=les ancêtres et la filiation; l'œnologie=le vin
7: la néphrologie=les reins; l'éthologie=le comportement animal; la vexillologie=les drapeaux; la numismatique=les monnaies et médailles; la toponymie=les noms de lieux
8: la malacologie=les mollusques; la glaciologie=les glaciers; la philatélie=les timbres; la limnologie=les lacs; l'héraldique=les blasons
9: la dendrochronologie=les cernes des arbres; la palynologie=les pollens; la sigillographie=les sceaux; l'eschatologie=la fin du monde et des temps; l'épigraphie=les inscriptions
10: la bryologie=les mousses; la campanologie=les cloches; la pogonologie=la barbe; la sélénographie=la surface de la Lune; l'acarologie=les acariens; la myrmécologie=les fourmis
`, "k1");
paires("lang", "De quoi a-t-on peur quand on souffre de {} ?", "Comment s'appelle la peur {} ?", `
3: claustrophobie=des espaces clos; arachnophobie=des araignées
4: agoraphobie=des lieux publics et de la foule; hydrophobie=de l'eau; xénophobie=des étrangers
6: acrophobie=du vide et des hauteurs; nyctophobie=de l'obscurité; cynophobie=des chiens; aérodromophobie=de l'avion
8: ophiophobie=des serpents; coulrophobie=des clowns; ailurophobie=des chats; hématophobie=du sang; nosophobie=des maladies
10: triskaïdékaphobie=du nombre 13; bélonéphobie=des aiguilles; chronophobie=du temps qui passe; gynophobie=des femmes; ornithophobie=des oiseaux; pogonophobie=des barbes
`, "k1");
paires("lang", "Que veut dire cette locution latine : « {} » ?", null, `
3: carpe diem=cueille le jour présent; et cetera=et les autres choses; alter ego=un autre moi-même
5: veni, vidi, vici=je suis venu, j'ai vu, j'ai vaincu; mea culpa=c'est ma faute; statu quo=dans l'état actuel; curriculum vitae=déroulement de la vie
7: alea jacta est=le sort en est jeté; dura lex, sed lex=la loi est dure, mais c'est la loi; in vino veritas=la vérité est dans le vin; errare humanum est=l'erreur est humaine; cogito, ergo sum=je pense, donc je suis
9: si vis pacem, para bellum=si tu veux la paix, prépare la guerre; homo homini lupus=l'homme est un loup pour l'homme; panem et circenses=du pain et des jeux; vox populi, vox Dei=la voix du peuple est la voix de Dieu; sic transit gloria mundi=ainsi passe la gloire du monde
10: verba volant, scripta manent=les paroles s'envolent, les écrits restent; timeo Danaos et dona ferentes=je crains les Grecs, même porteurs de cadeaux; fluctuat nec mergitur=il est battu par les flots mais ne sombre pas; ab imo pectore=du fond du cœur; de gustibus non disputandum=on ne discute pas des goûts
`);
paires("lang", "Quel mot français traduit le mot anglais « {} » ?", "Comment dit-on « {} » en anglais ?", `
1: dog=chien; house=maison; red=rouge; book=livre; water=eau; apple=pomme
2: window=fenêtre; bread=pain; horse=cheval; Monday=lundi; kitchen=cuisine; tree=arbre
3: butterfly=papillon; library=bibliothèque; spoon=cuillère; knee=genou; tooth=dent; bridge=pont
4: strawberry=fraise; umbrella=parapluie; candle=bougie; feather=plume; sword=épée; owl=hibou
5: squirrel=écureuil; hammer=marteau; pillow=oreiller; thunder=tonnerre; ladder=échelle; garlic=ail
6: hedgehog=hérisson; wrench=clé à molette; blacksmith=forgeron; anchor=ancre; wheat=blé; liver=foie
7: thimble=dé à coudre; oyster=huître; hinge=charnière; mole=taupe; plumber=plombier; scarecrow=épouvantail
8: beech=hêtre; weasel=belette; chisel=burin; ladybird=coccinelle; anvil=enclume; kidney=rein
9: otter=loutre; badger=blaireau; heron=héron; ivy=lierre; sturgeon=esturgeon; loom=métier à tisser
10: woodlouse=cloporte; stoat=hermine; hornbeam=charme (arbre); mistletoe=gui; earwig=perce-oreille; quince=coing
`, "vk");

/* ---------- Physique et chimie ---------- */
paires("sci", "Quel savant associe-t-on à cette découverte ou cette loi : {} ?", "Que doit-on à {} ?", `
2: la gravitation universelle=Isaac Newton; la radioactivité du radium=Marie Curie
3: la théorie de la relativité=Albert Einstein; la poussée exercée par un liquide=Archimède
5: « Rien ne se perd, rien ne se crée »=Antoine Lavoisier; l'induction électromagnétique=Michael Faraday; la loi entre tension et intensité=Georg Ohm
6: les équations de l'électromagnétisme=James Clerk Maxwell; le modèle planétaire quantifié de l'atome=Niels Bohr; la radioactivité de l'uranium=Henri Becquerel
7: la découverte de l'électron=J. J. Thomson; la découverte du noyau atomique=Ernest Rutherford; la constante h des quanta=Max Planck; le pendule prouvant la rotation de la Terre=Léon Foucault
8: la découverte du neutron=James Chadwick; la dualité onde-corpuscule de la matière=Louis de Broglie; l'effet du décalage de fréquence d'une source mobile=Christian Doppler; la première pile atomique à Chicago=Enrico Fermi
9: la mesure de la charge de l'électron avec des gouttes d'huile=Robert Millikan; le cycle idéal des machines thermiques=Sadi Carnot; l'interprétation statistique de l'entropie=Ludwig Boltzmann; la prédiction de l'antimatière=Paul Dirac
10: l'expérience du vent d'éther avec Morley=Albert Michelson; la mesure de la constante de gravitation par balance de torsion=Henry Cavendish; la supraconductivité du mercure=Heike Kamerlingh Onnes; la violation de la parité par l'expérience=Chien-Shiung Wu
`, "vn");
paires("sci", "Quel est le nom courant de ce composé : {} ?", "Quelle est la formule de ce composé : {} ?", `
2: NaCl=le sel de table; CO₂=le dioxyde de carbone
4: CH₄=le méthane; NH₃=l'ammoniac; O₃=l'ozone
5: HCl=l'acide chlorhydrique; CO=le monoxyde de carbone; H₂SO₄=l'acide sulfurique
7: CaCO₃=le calcaire; C₂H₅OH=l'alcool des boissons (éthanol); H₂O₂=l'eau oxygénée; NaOH=la soude caustique
9: HNO₃=l'acide nitrique; N₂O=le gaz hilarant; NaHCO₃=le bicarbonate de soude; C₆H₁₂O₆=le glucose
10: SiO₂=la silice; C₆H₆=le benzène; CaO=la chaux vive; HF=l'acide fluorhydrique; KNO₃=le salpêtre; HCN=l'acide cyanhydrique
`, "v");
qcm("sci", `
1|Quel instrument mesure la température ?|Le thermomètre|Le baromètre|La boussole|La balance
1|Quel objet attire le fer ?|Un aimant|Une éponge|Une bougie|Une règle en bois
1|Combien y a-t-il de centimètres dans un mètre ?|100|10|1000|60
2|Quel instrument indique le nord ?|La boussole|Le thermomètre|Le chronomètre|Le microscope
2|À quelle température l'eau gèle-t-elle ?|0 °C|10 °C|−10 °C|4 °C
2|Combien de couleurs attribue-t-on traditionnellement à l'arc-en-ciel ?|7|5|6|8
3|Quel instrument mesure la pression atmosphérique ?|Le baromètre|L'hygromètre|L'anémomètre|Le sismographe
3|Quel gaz respirons-nous pour vivre ?|L'oxygène|L'hélium|Le néon|Le méthane
4|Quel métal est liquide à température ambiante ?|Le mercure|Le plomb|L'étain|Le zinc
4|Quel instrument mesure la vitesse du vent ?|L'anémomètre|Le baromètre|L'altimètre|Le tachymètre
5|Quelle échelle de température a son zéro au zéro absolu ?|Kelvin|Celsius|Fahrenheit|Réaumur
6|Quel est l'élément le plus abondant de l'Univers ?|L'hydrogène|L'hélium|L'oxygène|Le carbone
7|Comment appelle-t-on des atomes d'un même élément au nombre de neutrons différent ?|Des isotopes|Des ions|Des isomères|Des allotropes
8|Quelle particule est associée à la lumière ?|Le photon|Le boson de Higgs|Le neutrino|Le gluon
9|De combien de quarks de valence un proton est-il composé ?|3|2|4|6
10|Quel phénomène permet à une particule de traverser une barrière infranchissable classiquement ?|L'effet tunnel|L'effet Compton|L'effet Joule|L'effet Hall
`);

/* ---------- Nature ---------- */
paires("nat", "À quel animal correspond ce nom scientifique : {} ?", "Quel est le nom scientifique de cet animal : {} ?", `
5: Canis lupus=le loup; Panthera leo=le lion; Equus caballus=le cheval; Homo sapiens=l'être humain
6: Vulpes vulpes=le renard roux; Panthera tigris=le tigre; Gallus gallus domesticus=la poule; Ursus arctos=l'ours brun
7: Apis mellifera=l'abeille domestique; Cervus elaphus=le cerf élaphe; Ailuropoda melanoleuca=le panda géant; Sciurus vulgaris=l'écureuil roux
8: Tyto alba=la chouette effraie; Meles meles=le blaireau; Lutra lutra=la loutre; Pica pica=la pie; Orcinus orca=l'orque
9: Rangifer tarandus=le renne; Bubo bubo=le grand-duc; Salmo salar=le saumon atlantique; Alces alces=l'élan; Aptenodytes forsteri=le manchot empereur
10: Upupa epops=la huppe; Gulo gulo=le glouton; Erinaceus europaeus=le hérisson; Alcedo atthis=le martin-pêcheur; Physeter macrocephalus=le cachalot; Troglodytes troglodytes=le troglodyte mignon
`, "v");
paires("nat", "Quel fruit donne cet arbre ou cette plante : {} ?", "Quelle plante donne ce fruit : {} ?", `
1: le pommier=la pomme; le cerisier=la cerise; le bananier=la banane; le poirier=la poire
2: le figuier=la figue; l'olivier=l'olive; le noyer=la noix; le prunier=la prune; le fraisier=la fraise
3: le chêne=le gland; la vigne=le raisin; le châtaignier=la châtaigne; l'amandier=l'amande; le palmier-dattier=la datte
5: le noisetier=la noisette; le cognassier=le coing; la ronce=la mûre; le cocotier=la noix de coco; le hêtre=la faîne
7: l'églantier=le cynorhodon; le prunellier=la prunelle; le sureau=la baie de sureau; le néflier=la nèfle; le grenadier=la grenade
9: le cornouiller mâle=la cornouille; l'arbousier=l'arbouse; le plaqueminier=le kaki; le sorbier domestique=la corme; le genévrier=la baie de genièvre
`, "vk");
qcm("nat", `
1|Combien de pattes a un insecte ?|6|8|4|10
1|Quel animal est surnommé le roi des animaux ?|Le lion|Le tigre|L'éléphant|L'ours
1|Quel animal a une trompe ?|L'éléphant|La girafe|Le zèbre|Le kangourou
2|Quel animal a le plus long cou ?|La girafe|L'autruche|Le chameau|Le cygne
2|Que devient une chenille ?|Un papillon|Une abeille|Un scarabée|Une libellule
2|Combien de dents de lait a un enfant ?|20|28|32|24
3|Quel mammifère peut voler activement ?|La chauve-souris|L'écureuil volant|Le lémurien|L'ornithorynque
3|Combien de dents possède en général un adulte, dents de sagesse comprises ?|32|28|30|36
4|Quel est le plus grand oiseau du monde ?|L'autruche|L'albatros|L'émeu|Le condor
4|Quel est le plus grand organe du corps humain ?|La peau|Le foie|L'intestin|Le poumon
5|Quelle vitamine le soleil aide-t-il à produire ?|La vitamine D|La vitamine C|La vitamine A|La vitamine K
5|De quoi se nourrit presque exclusivement le koala ?|D'eucalyptus|De bambou|D'insectes|De fruits rouges
6|Quel animal dort debout et peut verrouiller ses pattes ?|Le cheval|Le chat|Le loup|Le lapin
6|Quelle cellule du sang transporte l'oxygène ?|Le globule rouge|Le globule blanc|La plaquette|Le neurone
7|Quel os de l'épaule est aussi appelé scapula ?|L'omoplate|La clavicule|Le sternum|L'humérus
8|Quel est le seul mammifère totalement couvert d'écailles ?|Le pangolin|Le tatou|L'échidné|Le porc-épic
8|Quelle partie du cerveau est essentielle à la formation des souvenirs ?|L'hippocampe|Le cervelet|Le bulbe rachidien|L'hypophyse
9|Quel naturaliste a créé la nomenclature binominale ?|Carl von Linné|Charles Darwin|Georges Cuvier|Buffon
10|Quelle molécule porte l'énergie immédiatement utilisable de la cellule ?|L'ATP|L'ADN|L'hémoglobine|Le collagène
10|Quel animal sans tête ni cerveau appartient aux porifères ?|L'éponge|La méduse|L'anémone|L'oursin
`);

/* ---------- Astronomie ---------- */
paires("astro", "Autour de quelle planète tourne cette lune : {} ?", "Laquelle de ces lunes tourne autour de cette planète : {} ?", `
1: la Lune=la Terre
3: Titan=Saturne; Europe=Jupiter; Phobos=Mars
5: Ganymède=Jupiter; Io=Jupiter; Encelade=Saturne; Déimos=Mars; Triton=Neptune
7: Callisto=Jupiter; Mimas=Saturne; Titania=Uranus; Japet=Saturne; Obéron=Uranus
9: Ariel=Uranus; Umbriel=Uranus; Néréide=Neptune; Téthys=Saturne; Dioné=Saturne; Amalthée=Jupiter; Protée=Neptune; Hypérion=Saturne
`, "v");
paires("astro", "Dans quelle constellation se trouve cette étoile : {} ?", "Laquelle de ces étoiles se trouve dans cette constellation : {} ?", `
4: l'étoile Polaire=la Petite Ourse; Sirius=le Grand Chien
6: Rigel=Orion; Aldébaran=le Taureau; Deneb=le Cygne; Altaïr=l'Aigle
8: Antarès=le Scorpion; Spica=la Vierge; Régulus=le Lion; Pollux=les Gémeaux; Arcturus=le Bouvier; Capella=le Cocher; Procyon=le Petit Chien
10: Fomalhaut=le Poisson austral; Canopus=la Carène; Algol=Persée; Achernar=l'Éridan; Mizar=la Grande Ourse; Hamal=le Bélier; Alphard=l'Hydre; Mira=la Baleine
`, "v");
dates("astro", "En quelle année a eu lieu cet événement spatial : {} ?", "Lequel de ces événements spatiaux est le plus ancien ?", `
2: Premier homme dans l'espace=1961; Premier homme sur la Lune=1969
3: Lancement de Spoutnik 1=1957; Lancement du télescope Hubble=1990; Lancement du télescope James-Webb=2021
5: Première femme dans l'espace, Valentina Terechkova=1963; Accident de la navette Challenger=1986; Atterrissage de Curiosity sur Mars=2012; Mission Apollo 13=1970; Dernière mission lunaire Apollo 17=1972
7: Première sortie dans l'espace, Alexeï Leonov=1965; Premier module de la station ISS en orbite=1998; Survol de Pluton par New Horizons=2015; Accident de la navette Columbia=2003; Lancement de Voyager 1=1977; Premier vol de la navette spatiale=1981
9: Lancement de la première station Saliout 1=1971; Arrivée de Cassini autour de Saturne=2004; Découverte de l'exoplanète 51 Pegasi b=1995; Rendez-vous Apollo-Soyouz=1975; Détection de Neptune par Galle=1846; Découverte de Cérès=1801
`);
qcm("astro", `
1|Quelle est la troisième planète en partant du Soleil ?|La Terre|Mars|Vénus|Mercure
1|Combien de temps environ met la Terre pour faire le tour du Soleil ?|365 jours|30 jours|24 heures|10 ans
1|Comment appelle-t-on une personne qui voyage dans l'espace ?|Un astronaute|Un astrologue|Un géologue|Un pilote de ligne
2|Quel instrument sert à observer les étoiles ?|Le télescope|Le microscope|Le stéthoscope|Le périscope
2|Comment appelle-t-on la trace lumineuse d'un petit corps qui brûle dans l'atmosphère ?|Une étoile filante|Une comète|Une aurore|Un satellite
3|Quel phénomène de l'atmosphère illumine le ciel près des pôles ?|L'aurore polaire|L'éclipse|L'arc-en-ciel|Le mirage
4|Comment se nomme l'explosion d'une étoile massive ?|Une supernova|Une nébuleuse|Un quasar|Une comète
5|De quel objet même la lumière ne peut-elle s'échapper ?|Un trou noir|Une naine blanche|Une nébuleuse|Un astéroïde
6|Quel astronome a placé le Soleil au centre en 1543 ?|Nicolas Copernic|Galilée|Ptolémée|Tycho Brahe
7|Comment nomme-t-on la frontière d'un trou noir ?|L'horizon des événements|La singularité|Le périhélie|La chromosphère
8|Quel astronome français a calculé la position de Neptune ?|Urbain Le Verrier|Pierre-Simon de Laplace|Charles Messier|Camille Flammarion
9|Dans quelle galaxie satellite a explosé la supernova SN 1987A ?|Le Grand Nuage de Magellan|Le Petit Nuage de Magellan|Andromède|Le Triangle
`);

/* ---------- Cinéma ---------- */
paires("cine", "Qui a réalisé le film « {} » ?", null, `
1: Les Dents de la mer=Steven Spielberg; Le Dictateur=Charlie Chaplin; Mon voisin Totoro=Hayao Miyazaki
2: Terminator=James Cameron; Le Cinquième Élément=Luc Besson; Les Aventuriers de l'arche perdue=Steven Spielberg; Les Choristes=Christophe Barratier; Bienvenue chez les Ch'tis=Dany Boon; Retour vers le futur=Robert Zemeckis
3: Kill Bill=Quentin Tarantino; Interstellar=Christopher Nolan; Le Corniaud=Gérard Oury; La Liste de Schindler=Steven Spielberg; Le Seigneur des anneaux (trilogie)=Peter Jackson; Vertigo (Sueurs froides)=Alfred Hitchcock; Beetlejuice=Tim Burton
4: Orange mécanique=Stanley Kubrick; Les Affranchis=Martin Scorsese; Alien, le huitième passager=Ridley Scott; Seven=David Fincher; Il était une fois dans l'Ouest=Sergio Leone; The Artist=Michel Hazanavicius; Million Dollar Baby=Clint Eastwood; Le Dîner de cons=Francis Veber; Black Swan=Darren Aronofsky
5: Apocalypse Now=Francis Ford Coppola; Jules et Jim=François Truffaut; Mon oncle=Jacques Tati; Un prophète=Jacques Audiard; Rocky=John G. Avildsen; Fargo=Joel et Ethan Coen; Elephant Man=David Lynch; Les Demoiselles de Rochefort=Jacques Demy; La Belle et la Bête (1946)=Jean Cocteau
6: Pierrot le fou=Jean-Luc Godard; La Grande Illusion=Jean Renoir; Le Pianiste=Roman Polanski; Casablanca=Michael Curtiz; Tout sur ma mère=Pedro Almodóvar; Le Samouraï=Jean-Pierre Melville; Boulevard du crépuscule=Billy Wilder; 120 battements par minute=Robin Campillo; Anatomie d'une chute=Justine Triet
7: Huit et demi=Federico Fellini; Rashomon=Akira Kurosawa; Sans toit ni loi=Agnès Varda; Les Ailes du désir=Wim Wenders; Persona=Ingmar Bergman; Quai des brumes=Marcel Carné; Le Voleur de bicyclette=Vittorio De Sica; La Prisonnière du désert=John Ford; Underground=Emir Kusturica
8: Rome, ville ouverte=Roberto Rossellini; M le maudit=Fritz Lang; Andreï Roublev=Andreï Tarkovski; Ma nuit chez Maud=Éric Rohmer; Belle de jour=Luis Buñuel; Le Mariage de Maria Braun=Rainer Werner Fassbinder; L'Aurore=F. W. Murnau; L'Avventura=Michelangelo Antonioni; Adieu ma concubine=Chen Kaige
9: Au hasard Balthazar=Robert Bresson; Le Salon de musique=Satyajit Ray; Yeelen=Souleymane Cissé; Close-Up=Abbas Kiarostami; La Terre (1930)=Alexandre Dovjenko; Ordet=Carl Theodor Dreyer; Céline et Julie vont en bateau=Jacques Rivette; Le Cheval de Turin=Béla Tarr
10: A Brighter Summer Day=Edward Yang; La Cité des douleurs=Hou Hsiao-hsien; Vidas secas=Nelson Pereira dos Santos; La Noire de…=Ousmane Sembène; Sayat Nova=Sergueï Paradjanov; Le Miroir (1975)=Andreï Tarkovski; Limite (1931)=Mário Peixoto; La Clepsydre=Wojciech Has
`);
paires("cine", "Quel acteur ou quelle actrice a incarné {} ?", "Quel personnage a été incarné par {} ?", `
2: Jack Dawson dans Titanic=Leonardo DiCaprio; Harry Potter au cinéma=Daniel Radcliffe; Jack Sparrow=Johnny Depp; Terminator=Arnold Schwarzenegger
3: Rocky Balboa=Sylvester Stallone; Indiana Jones=Harrison Ford; Amélie Poulain=Audrey Tautou; Forrest Gump=Tom Hanks; Neo dans Matrix=Keanu Reeves
4: Vito Corleone dans Le Parrain (1972)=Marlon Brando; Hannibal Lecter dans Le Silence des agneaux=Anthony Hopkins; Maximus dans Gladiator=Russell Crowe; le professeur Keating dans Le Cercle des poètes disparus=Robin Williams; Pretty Woman=Julia Roberts
6: Travis Bickle dans Taxi Driver=Robert De Niro; Rick dans Casablanca=Humphrey Bogart; Édith Piaf dans La Môme=Marion Cotillard; Holly dans Diamants sur canapé=Audrey Hepburn; Jack Torrance dans Shining=Jack Nicholson; Ellen Ripley dans Alien=Sigourney Weaver
8: Scarlett O'Hara=Vivien Leigh; Norma Desmond dans Boulevard du crépuscule=Gloria Swanson; Lawrence d'Arabie=Peter O'Toole; Antoine Doinel=Jean-Pierre Léaud; Norman Bates dans Psychose (1960)=Anthony Perkins; Garance dans Les Enfants du paradis=Arletty
10: le comte Orlok (1922)=Max Schreck; Aguirre=Klaus Kinski; Gelsomina dans La Strada=Giulietta Masina; le tueur de M le maudit=Peter Lorre; Boudu sauvé des eaux=Michel Simon; Harry Lime dans Le Troisième Homme=Orson Welles
`, "vn");

/* ---------- Musique ---------- */
paires("mus", "Qui a composé ou créé cette œuvre : « {} » ?", null, `
1: Beat It=Michael Jackson; Non, je ne regrette rien=Édith Piaf; Papaoutai=Stromae; Let It Be=The Beatles
2: We Will Rock You=Queen; Dancing Queen=ABBA; Quand on n'a que l'amour=Jacques Brel; Like a Virgin=Madonna; Balance ton quoi=Angèle; Je te promets=Johnny Hallyday; Rolling in the Deep=Adele; L'Hymne à la joie (Neuvième Symphonie)=Beethoven
3: Redemption Song=Bob Marley; Emmenez-moi=Charles Aznavour; Casse-Noisette=Tchaïkovski; Foule sentimentale=Alain Souchon; Requiem en ré mineur K. 626=Mozart; Crazy in Love=Beyoncé; Space Oddity=David Bowie; La Javanaise=Serge Gainsbourg; Mistral gagnant=Renaud; Satisfaction=The Rolling Stones
4: Göttingen=Barbara; Les Copains d'abord=Georges Brassens; Enter Sandman=Metallica; Born to Run=Bruce Springsteen; Respect (version de 1967)=Aretha Franklin; Sultans of Swing=Dire Straits; Highway to Hell=AC/DC; Creep=Radiohead; La Mer (chanson)=Charles Trenet; Aïda=Verdi
5: What a Wonderful World=Louis Armstrong; Light My Fire=The Doors; London Calling=The Clash; Les Noces de Figaro=Mozart; Les Concertos brandebourgeois=Bach; Nocturnes op. 9=Chopin; Purple Haze=Jimi Hendrix; La Chevauchée des Walkyries=Wagner; Aux sombres héros de l'amer=Noir Désir
6: Madame Butterfly=Puccini; L'Oiseau de feu=Stravinsky; Rhapsodies hongroises=Liszt; Water Music=Haendel; Symphonie « Inachevée »=Schubert; La Création=Haydn; Take Five=Dave Brubeck; La Danse macabre=Saint-Saëns; Orphée aux enfers=Offenbach
7: Prélude à l'après-midi d'un faune=Debussy; Danses polovtsiennes=Borodine; L'Apprenti sorcier=Paul Dukas; Variations Enigma=Edward Elgar; Un requiem allemand=Brahms; Fidelio=Beethoven; Ainsi parlait Zarathoustra (poème symphonique)=Richard Strauss; 'Round Midnight=Thelonious Monk; Requiem en ré mineur op. 48=Fauré
8: La Symphonie « Titan »=Mahler; Lakmé=Léo Delibes; Daphnis et Chloé=Ravel; Le Vol du bourdon=Rimski-Korsakov; Symphonie « Leningrad »=Chostakovitch; Concierto de Aranjuez=Joaquín Rodrigo; Orphée et Eurydice (1762)=Gluck; Adagio pour cordes=Samuel Barber; Stabat Mater (1736)=Pergolèse
9: Le Mandarin merveilleux=Bartók; Lulu=Alban Berg; La Nuit transfigurée=Schönberg; Dialogues des carmélites=Francis Poulenc; Atys=Lully; Messe Notre-Dame=Guillaume de Machaut; Peter Grimes=Benjamin Britten; Turangalîla-Symphonie=Olivier Messiaen; Médée (1693)=Marc-Antoine Charpentier
10: Gruppen=Karlheinz Stockhausen; Music for 18 Musicians=Steve Reich; Lux Aeterna=György Ligeti; Metastasis=Iannis Xenakis; Le Roi Roger=Karol Szymanowski; Sinfonia (1968)=Luciano Berio; Officium Defunctorum (1605)=Tomás Luis de Victoria; Fratres=Arvo Pärt; Threnody for the Victims of Hiroshima=Krzysztof Penderecki
`);

/* ---------- Arts ---------- */
paires("art", "Qui est l'auteur de cette œuvre : « {} » ?", null, `
2: Le Baiser (marbre)=Auguste Rodin; Impression, soleil levant=Claude Monet; La Chambre à Arles=Vincent van Gogh; Marilyn Diptych=Andy Warhol
3: Les Demoiselles d'Avignon=Pablo Picasso; La Création d'Adam=Michel-Ange; La Dame à l'hermine=Léonard de Vinci; Le Printemps (Florence)=Sandro Botticelli; La Laitière=Johannes Vermeer; Les Deux Fridas=Frida Kahlo
4: Olympia=Édouard Manet; L'Absinthe=Edgar Degas; La Mort de Marat=Jacques-Louis David; Le Fils de l'homme=René Magritte; Le Déjeuner des canotiers=Auguste Renoir; La Montagne Sainte-Victoire=Paul Cézanne; L'Origine du monde=Gustave Courbet
5: Femmes d'Alger dans leur appartement=Eugène Delacroix; La Leçon d'anatomie du docteur Tulp=Rembrandt; La Maja nue=Francisco de Goya; Le Bain turc=Ingres; D'où venons-nous ? Que sommes-nous ? Où allons-nous ?=Paul Gauguin; American Gothic=Grant Wood; Les Trente-Six Vues du mont Fuji=Hokusai
6: L'Angélus=Jean-François Millet; La Tour de Babel (Vienne)=Pieter Brueghel l'Ancien; Vénus d'Urbino=Titien; Portrait d'Adele Bloch-Bauer I=Gustav Klimt; Composition VIII=Vassily Kandinsky; La Fée Électricité=Raoul Dufy; La Joie de vivre (1906)=Henri Matisse; Les Trois Grâces (Prado)=Pierre Paul Rubens
7: Mélancolie I=Albrecht Dürer; L'Agneau mystique=Jan van Eyck; Les Noces de Cana (Louvre)=Véronèse; Le Berceau=Berthe Morisot; Les Bourgeois de Calais=Auguste Rodin; Pluie, vapeur et vitesse=J. M. W. Turner; Les Bulles de savon=Jean Siméon Chardin; Number 1A, 1948=Jackson Pollock
8: Saint Georges (marbre d'Orsanmichele)=Donatello; La Trinité (Santa Maria Novella)=Masaccio; Apollon et Daphné=Le Bernin; Le Verrou=Fragonard; Le Cauchemar=Johann Heinrich Füssli; La Raie=Jean Siméon Chardin; La Mort de Sardanapale=Eugène Delacroix; Le Christ mort (Bâle)=Hans Holbein le Jeune
9: Les fresques de la chapelle Scrovegni=Giotto; L'Annonciation de San Marco=Fra Angelico; Pierrot, dit Gilles=Antoine Watteau; Trois études de figures au pied d'une crucifixion=Francis Bacon; Le Repas de paysans (Louvre)=Louis Le Nain; Ophélie (Tate)=John Everett Millais; L'Île des morts=Arnold Böcklin; Merzbau=Kurt Schwitters
10: La Maestà de Sienne=Duccio; Saint Luc dessinant la Vierge=Rogier van der Weyden; La Bataille de San Romano=Paolo Uccello; Le Songe de sainte Ursule=Vittore Carpaccio; La Mise au tombeau (Santa Felicita)=Pontormo; L'Élévation de la croix (Anvers)=Pierre Paul Rubens; Monument à la IIIe Internationale=Vladimir Tatline; Le Pied-bot=José de Ribera
`);
paires("art", "Dans quelle ville se trouve ce musée ou ce monument : {} ?", "Lequel de ces lieux culturels se trouve dans cette ville : {} ?", `
1: le Louvre=Paris; le Colisée romain=Rome
2: le British Museum=Londres; le musée du Prado=Madrid; l'Empire State Building=New York; l'Atomium=Bruxelles
4: le Rijksmuseum=Amsterdam; la galerie des Offices=Florence; l'Ermitage=Saint-Pétersbourg; le Parc Güell=Barcelone; l'Acropole=Athènes
6: l'Alhambra=Grenade; le palais des Doges=Venise; le musée Unterlinden=Colmar; le Pergamonmuseum=Berlin; le Mucem=Marseille; la Pinacothèque de Brera=Milan
8: le Kunsthistorisches Museum=Vienne; l'Alte Pinakothek=Munich; le Louisiana Museum=Humlebæk; la Mezquita=Cordoue; le musée Fabre=Montpellier; le Mauritshuis=La Haye
10: la Gemäldegalerie Alte Meister=Dresde; la chapelle Palatine normande=Palerme; le mausolée de Galla Placidia=Ravenne; le palais du Té=Mantoue; le Kröller-Müller=Otterlo; le musée Boijmans Van Beuningen=Rotterdam
`, "v");

/* ---------- Sport ---------- */
paires("sport", "Quel sport a rendu célèbre cette personne : {} ?", null, `
1: Lionel Messi=le football; Roger Federer=le tennis; LeBron James=le basket-ball
2: Cristiano Ronaldo=le football; Novak Djokovic=le tennis; Léon Marchand=la natation; Mike Tyson=la boxe; Tadej Pogačar=le cyclisme
3: Pelé=le football; Stephen Curry=le basket-ball; Michael Schumacher=la Formule 1; Eddy Merckx=le cyclisme; Carl Lewis=l'athlétisme; Simone Biles=la gymnastique
4: Marie-José Pérec=l'athlétisme; Yannick Noah=le tennis; Sébastien Chabal=le rugby; David Douillet=le judo; Ayrton Senna=la Formule 1; Lindsey Vonn=le ski alpin; Thierry Omeyer=le handball
5: Clarisse Agbégnénou=le judo; Alain Bernard=la natation; Giacomo Agostini=la moto; Brian Joubert=le patinage artistique; Dan Carter=le rugby; Sébastien Ogier=le rallye; Rory McIlroy=le golf
6: Florence Arthaud=la voile; Cristiana Girelli=le football; Sidney Crosby=le hockey sur glace; Aryna Sabalenka=le tennis; Alberto Tomba=le ski alpin; Brice Guyart=l'escrime
7: Garry Kasparov=les échecs; Paavo Nurmi=l'athlétisme; Loïck Peyron=la voile; Jan-Ove Waldner=le tennis de table; Shane Warne=le cricket; Raphaël Poirée=le biathlon
8: Hakan Şükür=le football; Tony Hawk=le skateboard; Edoardo Mangiarotti=l'escrime; Stephen Hendry=le snooker; Viktor Axelsen=le badminton
9: Taiho=le sumo; Isabell Werth=l'équitation; Raymond Poulidor=le cyclisme; Michael van Gerwen=les fléchettes; Brian Lara=le cricket
10: Nicol David=le squash; Věra Čáslavská=la gymnastique; Marit Bjørgen=le ski de fond; Pyrros Dimas=l'haltérophilie; Armin Zöggeler=la luge; Abebe Bikila=l'athlétisme
`);
paires("sport", "Dans quel sport utilise-t-on ce terme : {} ?", "Quel terme vient de ce sport : {} ?", `
1: un penalty tiré à onze mètres=le football; un ace=le tennis
2: un dunk=le basket-ball; une mêlée=le rugby; un ippon=le judo; un maillot jaune=le cyclisme
4: un birdie=le golf; un home run=le baseball; un touchdown=le football américain; un uppercut=la boxe
6: un spare=le bowling; un libero=le volley-ball; un fleuret=l'escrime; un triple axel=le patinage artistique
8: un ollie=le skateboard; un wicket=le cricket; un gambit=les échecs; un spinnaker=la voile; un cochonnet=la pétanque
10: un dohyo=le sumo; un épaulé-jeté=l'haltérophilie; un piaffer=l'équitation; un bonspiel=le curling; un behind=le football australien
`, "v");

/* ---------- Mythologie ---------- */
paires("myth", "Quel personnage mythologique se cache ici : {} ?", null, `
1: Héros aux douze travaux=Héraclès; Rusé héros du cheval de Troie=Ulysse
2: Gorgone à la chevelure de serpents=Méduse; Héros vulnérable au talon=Achille; Dieu nordique au marteau=Thor
3: Vainqueur du Minotaure=Thésée; Mortelle qui ouvrit la jarre des maux=Pandore; Épouse fidèle d'Ulysse=Pénélope; Dieu nordique suprême, borgne=Odin; Jeune homme amoureux de son reflet=Narcisse
4: Musicien descendu aux Enfers pour Eurydice=Orphée; Vainqueur de Méduse=Persée; Titan qui porte la voûte céleste=Atlas; Voleur du feu divin=Prométhée; Dieu nordique de la ruse=Loki; Reine dont l'enlèvement causa la guerre de Troie=Hélène
5: Roi meurtrier de son père et époux de sa mère=Œdipe; Dieu égyptien des morts, époux d'Isis=Osiris; Chef des Argonautes=Jason; Architecte du Labyrinthe=Dédale; Passeur des âmes aux Enfers=Charon; Dieu égyptien à tête de faucon=Horus
6: Fondateur de Rome élevé par une louve avec Rémus=Romulus; Princesse crétoise au fil=Ariane; Cyclope aveuglé par Ulysse=Polyphème; Magicienne qui change les hommes en porcs=Circé; Dieu hindou destructeur, membre de la Trimurti=Shiva
7: Héros troyen ancêtre des Romains=Énée; Prophétesse troyenne jamais crue=Cassandre; Affamé et assoiffé pour l'éternité=Tantale; Assassin d'Osiris=Seth; Prince troyen tué par Achille=Hector; Chasseresse qu'Hippomène battit avec des pommes d'or=Atalante
8: Roi sumérien en quête d'immortalité=Gilgamesh; Magicienne qui tua ses enfants=Médée; Fille d'Agamemnon sacrifiée à Aulis=Iphigénie; Fille d'Œdipe qui enterra son frère=Antigone; Dieu nordique tué par le gui=Baldr; Chasseur changé en cerf par Artémis=Actéon
9: Vainqueur de la Chimère sur Pégase=Bellérophon; Mère de Persée fécondée par une pluie d'or=Danaé; Devin aveugle de Thèbes=Tirésias; Satyre écorché par Apollon=Marsyas; Fileuse changée en araignée par Athéna=Arachné; Roi des elfes et des Vanes, frère de Freyja=Freyr
10: Géante gardienne du royaume nordique des morts=Hel; Héros irlandais, le chien de Culann=Cúchulainn; Monstre babylonien vaincu par Marduk=Tiamat; Forgeron du Kalevala=Ilmarinen; Barde et sage du Kalevala=Väinämöinen; Reine de Carthage abandonnée par Énée=Didon; Sculpteur amoureux de sa statue=Pygmalion
`, "v");

/* ---------- Technologie ---------- */
dates("tech", null, "Laquelle de ces inventions ou innovations est la plus ancienne ?", `
1: l'imprimerie de Gutenberg=1450; la machine à vapeur de Watt=1769; l'ampoule d'Edison=1879; le premier iPhone=2007
3: le téléphone de Bell=1876; le premier vol des frères Wright=1903; le World Wide Web=1989; la montgolfière=1783; YouTube=2005
5: la pile de Volta=1800; le cinématographe Lumière=1895; Google=1998; le vaccin contre la rage=1885; le Minitel grand public=1982; Wikipédia=2001
7: le télégraphe de Morse=1837; la dynamite=1867; le transistor=1947; le premier microprocesseur Intel 4004=1971; Facebook=2004; le stéthoscope=1816
9: la pascaline=1642; le métier Jacquard=1801; la bakélite=1907; la pénicilline=1928; l'ENIAC=1945; le laser=1960; le courriel avec arobase=1971; Linux=1991
`);
paires("tech", "Quelle entreprise ou organisation est à l'origine de ce produit : {} ?", "Lequel de ces produits vient de {} ?", `
1: l'iPhone=Apple; la PlayStation=Sony; la Switch=Nintendo; Windows=Microsoft
2: Android=Google; la Xbox=Microsoft; la Model 3=Tesla; le Kindle=Amazon; le Galaxy S=Samsung
4: Photoshop=Adobe; la Mega Drive=Sega; la messagerie Messenger=Facebook; le TGV=Alstom; l'A380=Airbus
6: le Walkman=Sony; ChatGPT=OpenAI; le Macintosh=Apple; la Game Boy=Nintendo; Fortnite=Epic Games
8: le Post-it=3M; le PageRank=Google; le système AIX=IBM; le Falcon 9=SpaceX; le langage Java=Sun Microsystems; le langage Swift=Apple
10: l'interface graphique du Star=Xerox; le système Unix=Bell Labs; le PDP-11=DEC; le langage Rust=Mozilla; le ZX Spectrum=Sinclair; la console Jaguar=Atari
`, "v");
qcm("tech", `
2|Combien de roues a une bicyclette ?|2|3|4|1
2|Quel moteur de recherche appartient à Alphabet ?|Google|Bing|Qwant|Yahoo
3|Comment appelle-t-on un message indésirable envoyé en masse ?|Un spam|Un cookie|Un podcast|Un blog
4|Combien de mégaoctets font un gigaoctet dans le système décimal ?|1000|100|10|10000
4|Qui a cofondé Apple avec Steve Wozniak ?|Steve Jobs|Bill Gates|Tim Cook|Elon Musk
5|Quelle énergie transforme un panneau photovoltaïque en électricité ?|La lumière|Le vent|La chaleur du sol|La marée
6|Quel réseau militaire est considéré comme l'ancêtre d'Internet ?|Arpanet|Ethernet|Minitel|Usenet
6|Combien vaut le nombre hexadécimal FF en décimal ?|255|256|15|128
7|Quelle mathématicienne est l'auteure du premier programme informatique publié ?|Ada Lovelace|Grace Hopper|Emmy Noether|Hedy Lamarr
8|Quel port utilise HTTPS par défaut ?|443|80|22|8080
8|Quel protocole chiffré sert à se connecter à un serveur en ligne de commande ?|SSH|FTP|SMTP|Telnet
9|Quel algorithme de chiffrement asymétrique porte les initiales de ses trois auteurs ?|RSA|AES|SHA|DES
10|Combien de bits compte une adresse IPv6 ?|128|32|64|256
`);

/* ---------- Gastronomie ---------- */
paires("gastro", "De quel pays vient cette spécialité : {} ?", null, `
1: les spaghettis à la carbonara=Italie; le chorizo=Espagne
2: la mozzarella=Italie; le tzatziki=Grèce; les burritos=Mexique; les tempuras=Japon; les gaufres de Liège=Belgique; le cheddar=Angleterre
3: les rösti=Suisse; le porto=Portugal; le poulet tandoori=Inde; le jambon serrano=Espagne; la currywurst=Allemagne; le sirop d'érable=Canada; le gruyère AOP=Suisse
4: les bulgogi=Corée du Sud; le som tam=Thaïlande; les empanadas de Salta=Argentine; le tajine=Maroc; la brik=Tunisie; le gouda=Pays-Bas; le paprikash=Hongrie
5: le bánh mì=Viêt Nam; la caïpirinha=Brésil; le mapo tofu=Chine; le masala dosa=Inde; l'Irish stew=Irlande; les köttbullar=Suède; le żurek=Pologne
6: le yassa=Sénégal; le ful medames=Égypte; le doro wat=Éthiopie; la causa limeña=Pérou; le stoemp=Belgique; le lablabi=Tunisie
7: le poulet DG=Cameroun; l'aloko=Côte d'Ivoire; le khinkali=Géorgie; le hangi=Nouvelle-Zélande; les pupusas=Salvador
8: le gado-gado=Indonésie; le lechón de Cebu=Philippines; le biltong=Afrique du Sud; l'ajiaco de Bogota=Colombie; le trdelník=Tchéquie; le nasi lemak=Malaisie
9: le skyr=Islande; le fesenjan=Iran; le lok lak=Cambodge; le lahpet, thé fermenté=Birmanie; le romazava=Madagascar; les hoppers aux œufs=Sri Lanka
10: les šaltibarščiai=Lituanie; le khorkhog=Mongolie; le waakye=Ghana; le momo et le dal bhat=Népal; le kiviak=Groenland; la salteña=Bolivie
`);
paires("gastro", "Avec le lait de quel animal fait-on traditionnellement ce fromage : {} ?", null, `
3: le camembert=la vache; le roquefort=la brebis; le crottin de Chavignol=la chèvre
5: le comté=la vache; le manchego=la brebis; la mozzarella AOP de Campanie=la bufflonne; le sainte-maure-de-touraine=la chèvre; la feta AOP, en majorité=la brebis
7: le reblochon=la vache; l'ossau-iraty=la brebis; le picodon=la chèvre; la burrata des Pouilles=la vache; le rocamadour=la chèvre
9: le pecorino romano=la brebis; le pélardon=la chèvre; le munster=la vache; le valençay=la chèvre; le salers=la vache
`, "v");
paires("gastro", "Dans quelle région de France est né ce plat : {} ?", "Laquelle de ces spécialités vient de cette région : {} ?", `
2: la choucroute garnie=l'Alsace; la crêpe de blé noir=la Bretagne; la bouillabaisse=la Provence; la tartiflette=la Savoie
4: la quiche au lard=la Lorraine; le bœuf bourguignon=la Bourgogne; le cassoulet=le Languedoc; la teurgoule=la Normandie
6: l'aligot=l'Aubrac; le gâteau basque=le Pays basque; le baeckeoffe=l'Alsace; le far=la Bretagne; la carbonade flamande=le Nord; la truffade=l'Auvergne
8: le clafoutis=le Limousin; le farçon=la Savoie; le figatellu=la Corse; la garbure=la Gascogne; la mouclade=la Charente-Maritime; le gibassier=la Provence
10: la flamiche aux poireaux=la Picardie; le pounti=l'Auvergne; le farci au chou vert=le Poitou; le pastis gascon=la Gascogne; la cancoillotte=la Franche-Comté; la nonnette=la Bourgogne
`, "v");

/* ---------- Philosophie ---------- */
paires("philo", "Quel philosophe a écrit « {} » ?", null, `
4: Le Banquet=Platon; Lettres persanes=Montesquieu; Émile, ou De l'éducation=Jean-Jacques Rousseau; Traité sur la tolérance=Voltaire
5: Méditations métaphysiques=René Descartes; Par-delà bien et mal=Friedrich Nietzsche; Métaphysique=Aristote; L'Homme révolté=Albert Camus; L'existentialisme est un humanisme=Jean-Paul Sartre
6: Pensées (publiées en 1670)=Blaise Pascal; Lettre à Ménécée=Épicure; Critique de la raison pratique=Emmanuel Kant; Pour une morale de l'ambiguïté=Simone de Beauvoir; Lettres à Lucilius=Sénèque
7: Traité théologico-politique=Baruch Spinoza; Les Mots et les Choses=Michel Foucault; Le Rire=Henri Bergson; De la liberté=John Stuart Mill; Manuel, recueilli par Arrien=Épictète; Éloge de la folie=Érasme
8: Principes de la philosophie du droit=Hegel; Les Origines du totalitarisme=Hannah Arendt; Essai sur l'entendement humain=John Locke; La Cité de Dieu=Augustin d'Hippone; La Société ouverte et ses ennemis=Karl Popper; Théorie de la justice=John Rawls
9: Recherches philosophiques=Ludwig Wittgenstein; Essais de théodicée=Leibniz; L'Anti-Œdipe=Deleuze et Guattari; Crainte et Tremblement=Søren Kierkegaard; La Pesanteur et la Grâce=Simone Weil; L'Essence du christianisme=Ludwig Feuerbach
10: De la nature des choses=Lucrèce; L'Écriture et la Différence=Jacques Derrida; Le Visible et l'Invisible=Maurice Merleau-Ponty; Vérité et Méthode=Hans-Georg Gadamer; La Structure des révolutions scientifiques=Thomas Kuhn; La Science nouvelle=Giambattista Vico; Discours décisif=Averroès
`);
paires("philo", "Quel courant de pensée correspond à cette idée : {} ?", "Quelle idée résume ce courant : {} ?", `
3: il n'existe aucun dieu=l'athéisme
4: accepter avec calme ce qui ne dépend pas de nous=le stoïcisme; rechercher des plaisirs simples=l'épicurisme
5: il n'existe qu'un seul dieu=le monothéisme; on ne peut avoir de certitude, il faut douter=le scepticisme; toute connaissance vient de l'expérience=l'empirisme
6: l'homme est libre et responsable de se définir=l'existentialisme; la raison est la source première de la connaissance=le rationalisme; rien n'a de sens ni de valeur=le nihilisme
7: une action est bonne si elle maximise le bonheur du plus grand nombre=l'utilitarisme; tout événement est causé nécessairement=le déterminisme; on ne peut savoir si Dieu existe=l'agnosticisme; Dieu et la nature ne font qu'un=le panthéisme
9: seul mon esprit existe avec certitude=le solipsisme; le corps et l'esprit sont deux substances=le dualisme; le vrai se juge à ses conséquences pratiques=le pragmatisme; les universaux ne sont que des mots=le nominalisme; la valeur morale dépend du respect du devoir=le déontologisme
`, "v");

/* ---------- Économie et société ---------- */
paires("eco", "Quelle est la monnaie de ce pays : {} ?", null, `
2: Italie=l'euro; Espagne=l'euro; Australie=le dollar
4: Tunisie=le dinar; Danemark=la couronne; Égypte=la livre égyptienne; Argentine=le peso; Indonésie=la roupie indonésienne
6: Tchéquie=la couronne; Serbie=le dinar; Pakistan=la roupie; Émirats arabes unis=le dirham; Philippines=le peso; Cameroun=le franc CFA; Israël=le shekel
8: Azerbaïdjan=le manat; Ouzbékistan=le sum; Kirghizistan=le som; Cambodge=le riel; Costa Rica=le colón; Nicaragua=le córdoba; Panama=le balboa; Bolivie=le boliviano
10: Tadjikistan=le somoni; Moldavie=le leu; Lesotho=le loti; Mauritanie=l'ouguiya; Sao Tomé-et-Principe=le dobra; Samoa=le tala; Haïti=la gourde; Madagascar=l'ariary; Sierra Leone=le leone; Érythrée=le nakfa; Maldives=la rufiyaa
`);
paires("eco", "Quel président français correspond à cette période : {} ?", null, `
2: 2007 à 2012=Nicolas Sarkozy; 2012 à 2017=François Hollande
3: 1995 à 2007=Jacques Chirac; 1981 à 1995=François Mitterrand
4: 1959 à 1969=Charles de Gaulle
5: 1974 à 1981=Valéry Giscard d'Estaing; 1969 à 1974=Georges Pompidou
7: 1947 à 1954=Vincent Auriol; 1954 à 1959=René Coty
9: 1913 à 1920=Raymond Poincaré; 1932 à 1940=Albert Lebrun; 1879 à 1887=Jules Grévy; 1871 à 1873=Adolphe Thiers; 1899 à 1906=Émile Loubet; 1906 à 1913=Armand Fallières; 1873 à 1879=Patrice de Mac Mahon; 1887 à 1894=Sadi Carnot
`, "vn");
qcm("eco", `
1|Combien d'étoiles compte le drapeau européen ?|12|15|27|10
1|Quelle est la fête nationale française ?|Le 14 juillet|Le 11 novembre|Le 8 mai|Le 1er mai
2|Où siège l'Assemblée nationale française ?|Au Palais Bourbon|À l'Élysée|Au palais du Luxembourg|À Matignon
2|Dans quel bâtiment travaille le président de la République française ?|L'Élysée|Matignon|Le Louvre|Versailles
3|Comment s'appelle l'hymne national français ?|La Marseillaise|Le Chant du départ|L'Internationale|L'Ode à la joie
3|Combien de pays compte l'Union européenne depuis 2020 ?|27|28|25|30
4|Quel impôt sur la consommation est inclus dans les prix en France ?|La TVA|La CSG|La taxe foncière|L'ISF
5|Dans quelle ville siège officiellement le Parlement européen ?|Strasbourg|Bruxelles|Luxembourg|Francfort
6|De quelle année date la Constitution de la Ve République ?|1958|1946|1962|1875
6|Quel pays a quitté l'Union européenne en 2020 ?|Le Royaume-Uni|La Norvège|La Suisse|L'Islande
7|Combien de membres nommés compte le Conseil constitutionnel français ?|9|12|7|15
7|Quelle organisation siège à Genève et s'occupe de la santé mondiale ?|L'OMS|L'OMC|L'Unesco|Le FMI
8|Quel économiste défend la relance par la dépense publique en 1936 ?|John Maynard Keynes|Milton Friedman|Friedrich Hayek|Léon Walras
9|Quel sociologue français a rendu célèbre la notion d'habitus ?|Pierre Bourdieu|Max Weber|Raymond Boudon|Auguste Comte
10|Quelle conférence de 1944 a créé le FMI et la Banque mondiale ?|Bretton Woods|Yalta|San Francisco|Potsdam
10|Quel sociologue a écrit « L'Éthique protestante et l'esprit du capitalisme » ?|Max Weber|Émile Durkheim|Georg Simmel|Werner Sombart
`);
