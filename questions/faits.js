// Base de faits. Format d'une ligne : "niveau: clé=réponse; clé=réponse".
// paires(domaine, question sur la clé, question inverse ou null, lignes)
// nombres(domaine, question "le plus…", écart, lignes)  -> compare 4 éléments
// dates(domaine, question année ou null, question "le premier", lignes)
// qcm(domaine, lignes "niveau|question|bonne|fausse|fausse|fausse")
const FAITS = [];
const lire = (txt) => txt.trim().split("\n").flatMap((l) => {
  const p = l.indexOf(":");
  return l.slice(p + 1).split(";").filter((s) => s.trim()).map((s) => {
    const [k, v] = s.split("=").map((x) => x.trim());
    return { n: +l.slice(0, p), k, v };
  });
});
// libre : sens utilisables quand le joueur écrit sa réponse. "v" = écrire la réponse,
// "k" = écrire la clé, "n" = le nom de famille suffit, "1" = donner la première lettre.
const paires = (d, q, inv, t, libre = "") => {
  const f = FAITS.find((x) => x.d === d && x.q === q);
  if (f) f.rows.push(...lire(t)); else FAITS.push({ type: "paires", d, q, inv, libre, rows: lire(t) });
};
const nombres = (d, q, t) => FAITS.push({ type: "nombres", d, q, rows: lire(t).map((r) => ({ ...r, v: +r.v })) });
const dates = (d, qa, q1, t) => FAITS.push({ type: "dates", d, q: qa, q1, rows: lire(t).map((r) => ({ ...r, v: +r.v })) });
const qcm = (d, t) => FAITS.push({ type: "qcm", d, libre: "v", rows: t.trim().split("\n").map((l) => {
  const [n, q, ...c] = l.split("|").map((x) => x.trim());
  return { n: +n, k: q, c };
}) });

/* ---------- Géographie ---------- */
paires("geo", "Quelle est la capitale de ce pays : {} ?", "De quel pays {} est-elle la capitale ?", `
1: France=Paris; Espagne=Madrid; Italie=Rome; Royaume-Uni=Londres; Allemagne=Berlin; Portugal=Lisbonne; Belgique=Bruxelles; Japon=Tokyo
2: Chine=Pékin; Russie=Moscou; Grèce=Athènes; États-Unis=Washington; Maroc=Rabat; Égypte=Le Caire; Irlande=Dublin; Autriche=Vienne; Algérie=Alger; Tunisie=Tunis
3: Canada=Ottawa; Brésil=Brasilia; Australie=Canberra; Suède=Stockholm; Norvège=Oslo; Danemark=Copenhague; Pologne=Varsovie; Argentine=Buenos Aires; Suisse=Berne; Mexique=Mexico; Sénégal=Dakar
4: Turquie=Ankara; Hongrie=Budapest; Finlande=Helsinki; Roumanie=Bucarest; Cuba=La Havane; Pérou=Lima; Inde=New Delhi; Tchéquie=Prague; Corée du Sud=Séoul; Ukraine=Kiev; Thaïlande=Bangkok; Cameroun=Yaoundé
5: Bulgarie=Sofia; Croatie=Zagreb; Islande=Reykjavik; Colombie=Bogota; Chili=Santiago; Viêt Nam=Hanoï; Kenya=Nairobi; Nouvelle-Zélande=Wellington; Côte d'Ivoire=Yamoussoukro; Serbie=Belgrade; Iran=Téhéran; Irak=Bagdad; Mali=Bamako; Madagascar=Antananarivo
6: Lettonie=Riga; Lituanie=Vilnius; Estonie=Tallinn; Slovaquie=Bratislava; Slovénie=Ljubljana; Venezuela=Caracas; Uruguay=Montevideo; Philippines=Manille; Éthiopie=Addis-Abeba; Nigeria=Abuja; Burkina Faso=Ouagadougou; Arabie saoudite=Riyad; Équateur=Quito
7: Albanie=Tirana; Géorgie=Tbilissi; Arménie=Erevan; Mongolie=Oulan-Bator; Paraguay=Asuncion; Ghana=Accra; Angola=Luanda; Zimbabwe=Harare; Népal=Katmandou; Bangladesh=Dacca; Pakistan=Islamabad; Moldavie=Chisinau; Ouganda=Kampala
8: Azerbaïdjan=Bakou; Ouzbékistan=Tachkent; Zambie=Lusaka; Mozambique=Maputo; Honduras=Tegucigalpa; Nicaragua=Managua; Rwanda=Kigali; Laos=Vientiane; Oman=Mascate; Namibie=Windhoek; Macédoine du Nord=Skopje; Sierra Leone=Freetown
9: Kirghizistan=Bichkek; Tadjikistan=Douchanbé; Turkménistan=Achgabat; Malawi=Lilongwe; Botswana=Gaborone; Érythrée=Asmara; Bhoutan=Thimphou; Suriname=Paramaribo; Guyana=Georgetown; Burundi=Gitega; Belize=Belmopan; Fidji=Suva
10: Vanuatu=Port-Vila; Tonga=Nuku'alofa; Samoa=Apia; Lesotho=Maseru; Palaos=Ngerulmud; Comores=Moroni; Tuvalu=Funafuti; Îles Salomon=Honiara; Sainte-Lucie=Castries; Grenade=Saint-Georges; Dominique=Roseau; Brunei=Bandar Seri Begawan
`, "vk");
paires("geo", "Dans quel pays se trouve ce lieu : {} ?", "Lequel de ces lieux se trouve dans ce pays : {} ?", `
1: La tour Eiffel=France; Le Colisée=Italie; Big Ben=Royaume-Uni; La statue de la Liberté=États-Unis; Les pyramides de Gizeh=Égypte
2: Le Taj Mahal=Inde; La Sagrada Família=Espagne; Le Parthénon=Grèce; Le mont Fuji=Japon; La Cité interdite=Chine; Le Christ Rédempteur de Rio=Brésil
3: Le Machu Picchu=Pérou; L'opéra de Sydney=Australie; La place Rouge=Russie; La porte de Brandebourg=Allemagne; La basilique Sainte-Sophie=Turquie
4: Pétra=Jordanie; Les temples d'Angkor=Cambodge; Le Kilimandjaro=Tanzanie; Chichén Itzá=Mexique; La ville d'Ushuaïa=Argentine
5: La ville de Marrakech=Maroc; Le Burj Khalifa=Émirats arabes unis; Le château de Bran=Roumanie; Le pont Charles=Tchéquie; La Petite Sirène=Danemark
6: L'île de Pâques=Chili; Les îles Galápagos=Équateur; Dubrovnik=Croatie; Persépolis=Iran; La pagode Shwedagon=Birmanie
7: Les églises de Lalibela=Éthiopie; Le temple de Borobudur=Indonésie; La baie d'Halong=Viêt Nam; Tombouctou=Mali; Les ruines de Carthage=Tunisie
8: Samarcande=Ouzbékistan; Le rocher de Sigiriya=Sri Lanka; Les ruines de Baalbek=Liban; Le lac Bled=Slovénie; Le salar d'Uyuni=Bolivie
9: Le monastère de Tatev=Arménie; Les ruines de Tikal=Guatemala; Le delta de l'Okavango=Botswana; La ville de Paro=Bhoutan; Leptis Magna=Libye
10: Les ruines de Nan Madol=Micronésie; Le site de Copán=Honduras; Les pyramides de Méroé=Soudan; Le cratère de Darvaza=Turkménistan; Les ruines de Merv=Turkménistan
`, "v");
nombres("geo", "Lequel de ces pays a la plus grande superficie ?", `
1: Russie=17098; France=552; Belgique=31; Chine=9597; Luxembourg=2.6
2: Canada=9985; Espagne=506; Suisse=41; Australie=7692; Portugal=92
3: Brésil=8515; Allemagne=357; Italie=302; Inde=3287; Japon=378; Maroc=447
4: Argentine=2780; Algérie=2382; Mexique=1964; Pologne=313; Grèce=132; Turquie=784
5: République démocratique du Congo=2345; Arabie saoudite=2150; Suède=450; Pérou=1285; Mongolie=1564; Égypte=1002
6: Kazakhstan=2725; Iran=1648; Madagascar=587; Colombie=1142; Éthiopie=1104; Kenya=580
7: Soudan=1861; Niger=1267; Tchad=1284; Angola=1247; Mali=1240; Afrique du Sud=1221; Ukraine=604
8: Bolivie=1099; Mauritanie=1031; Nigeria=924; Venezuela=916; Namibie=825; Mozambique=799
9: Chili=756; Zambie=753; Birmanie=677; Somalie=638; Botswana=582; Turkménistan=488; Cameroun=475
10: Paraguay=407; Zimbabwe=391; Laos=237; Guyana=215; Ouganda=241; Kirghizistan=200; Sénégal=197
`);
nombres("geo", "Lequel de ces sommets est le plus haut ?", `
2: Everest=8849; Mont Blanc=4806; Etna=3400; Puy de Dôme=1465
4: Kilimandjaro=5895; Mont Fuji=3776; Vésuve=1281; Aconcagua=6961
6: K2=8611; Denali=6190; Elbrouz=5642; Cervin=4478; Mont Olympe=2917
8: Kangchenjunga=8586; Mont Kenya=5199; Mont Ararat=5137; Toubkal=4167; Teide=3715
10: Lhotse=8516; Makalu=8485; Cho Oyu=8188; Annapurna=8091; Chimborazo=6263
`);

/* ---------- Histoire ---------- */
dates("hist", "En quelle année a eu lieu cet événement : {} ?", "Lequel de ces événements est le plus ancien ?", `
1: Prise de la Bastille=1789; Fin de la Seconde Guerre mondiale=1945; Début de la Première Guerre mondiale=1914; Premiers pas de l'Homme sur la Lune=1969
2: Arrivée de Christophe Colomb en Amérique=1492; Armistice de la Première Guerre mondiale=1918; Chute du mur de Berlin=1989; Début de la Seconde Guerre mondiale=1939; Attentats du World Trade Center=2001
3: Couronnement de Charlemagne comme empereur=800; Bataille de Marignan=1515; Débarquement de Normandie=1944; Sacre de Napoléon Ier=1804; Bataille de Waterloo=1815; Révolution russe=1917
4: Naufrage du Titanic=1912; Mort de Jeanne d'Arc sur le bûcher=1431; Déclaration d'indépendance des États-Unis=1776; Assassinat de John F. Kennedy=1963; Édit de Nantes=1598; Catastrophe de Tchernobyl=1986
5: Prise de Constantinople par les Ottomans=1453; Mort de Louis XIV=1715; Abolition définitive de l'esclavage dans les colonies françaises=1848; Bataille d'Hastings=1066; Droit de vote accordé aux Françaises=1944; Indépendance de l'Algérie=1962; Krach de Wall Street=1929
6: Massacre de la Saint-Barthélemy=1572; Élection d'Hugues Capet=987; Bataille d'Azincourt=1415; Commune de Paris=1871; Révocation de l'édit de Nantes=1685; Bataille d'Austerlitz=1805; Traité de Rome=1957; Libération de Nelson Mandela=1990
7: Bataille de Bouvines=1214; Bataille de Lépante=1571; Loi française de séparation des Églises et de l'État=1905; Indépendance de l'Inde=1947; Début du règne personnel de Louis XIV=1661; Assassinat d'Henri IV=1610; Bataille de Crécy=1346
8: Traité de Verdun=843; Magna Carta=1215; Paix de Westphalie=1648; Bataille de Trafalgar=1805; Concordat entre Bonaparte et le pape=1801; Bataille de Poitiers menée par Charles Martel=732; Conférence de Bandung=1955; Bataille de Lodi=1796
9: Traité de Tordesillas=1494; Bataille de Sadowa=1866; Mort de Saint Louis devant Tunis=1270; Paix d'Augsbourg=1555; Traité de Brest-Litovsk=1918; Ordonnance de Villers-Cotterêts=1539; Bataille de Pavie=1525; Bataille d'Adoua=1896
10: Concordat de Worms=1122; Bataille de Muret=1213; Bataille de Manzikert=1071; Traité du Cateau-Cambrésis=1559; Bataille de Las Navas de Tolosa=1212; Paix de Lodi=1454; Traité de Nystad=1721; Bataille de Courtrai, dite des Éperons d'or=1302; Union de Kalmar=1397
`);
paires("hist", "Qui se cache derrière cette description : {} ?", "Quelle description correspond à ce personnage : {} ?", `
1: Empereur des Français sacré en 1804=Napoléon Ier; Surnommé le Roi-Soleil=Louis XIV; Chef de l'appel du 18 juin 1940=Charles de Gaulle; Reine de France guillotinée en 1793=Marie-Antoinette
2: Chef gaulois vaincu à Alésia=Vercingétorix; Dernière reine d'Égypte, alliée de Marc Antoine=Cléopâtre; Héroïne qui délivra Orléans en 1429=Jeanne d'Arc; Général romain assassiné aux ides de mars=Jules César
3: Premier président noir d'Afrique du Sud=Nelson Mandela; Figure de l'indépendance indienne par la non-violence=Gandhi; Premier président des États-Unis=George Washington; Premier ministre britannique pendant le Blitz=Winston Churchill
4: Roi de Macédoine qui conquit l'Empire perse=Alexandre le Grand; Fondateur de l'Empire mongol=Gengis Khan; Chef des Jacobins guillotiné en Thermidor=Robespierre; Président américain qui abolit l'esclavage=Abraham Lincoln
5: Général carthaginois qui franchit les Alpes=Hannibal; Principal ministre de Louis XIII=Richelieu; Chef de l'unification allemande, chancelier de fer=Bismarck; Meneur de la révolte d'esclaves contre Rome=Spartacus
6: Ministre de Louis XIV chantre du mercantilisme=Colbert; Chef de la révolution haïtienne mort au fort de Joux=Toussaint Louverture; Reine d'Angleterre surnommée la Reine vierge=Élisabeth Ire; Ministre de l'école gratuite, laïque et obligatoire=Jules Ferry
7: Libertador de l'Amérique du Sud né à Caracas=Simón Bolívar; Empereur byzantin auteur d'un célèbre code de lois=Justinien; Fondateur de la Turquie moderne=Mustafa Kemal Atatürk; Conquistador de l'Empire aztèque=Hernán Cortés
8: Conquistador de l'Empire inca=Francisco Pizarro; Sultan vainqueur des croisés à Hattin=Saladin; Diplomate français au congrès de Vienne=Talleyrand; Moine qui dirigea Florence avant d'être brûlé en 1498=Savonarole
9: Roi de Suède mort à Lützen en 1632=Gustave II Adolphe; Empereur du Mali au pèlerinage fastueux=Mansa Moussa; Shogun fondateur du shogunat d'Edo=Tokugawa Ieyasu; Ministre portugais qui reconstruisit Lisbonne après 1755=Le marquis de Pombal
10: Roi des Wisigoths qui prit Rome en 410=Alaric; Général byzantin reconquérant de l'Afrique vandale=Bélisaire; Roi indien converti au bouddhisme après la guerre du Kalinga=Ashoka; Chef hongrois vainqueur des Ottomans à Belgrade en 1456=Jean Hunyadi
`, "vn");

/* ---------- Littérature ---------- */
paires("lit", "Qui a écrit « {} » ?", "Laquelle de ces œuvres est signée {} ?", `
1: Les Misérables=Victor Hugo; Le Petit Prince=Antoine de Saint-Exupéry; Harry Potter à l'école des sorciers=J. K. Rowling; Vingt Mille Lieues sous les mers=Jules Verne; Le Malade imaginaire=Molière; Le Corbeau et le Renard=Jean de La Fontaine
2: Les Trois Mousquetaires=Alexandre Dumas; Roméo et Juliette=William Shakespeare; Notre-Dame de Paris=Victor Hugo; L'Avare=Molière; Le Seigneur des anneaux=J. R. R. Tolkien; Le Chat botté=Charles Perrault; Sherlock Holmes : Une étude en rouge=Arthur Conan Doyle
3: L'Étranger=Albert Camus; Germinal=Émile Zola; Le Cid=Pierre Corneille; Don Quichotte=Miguel de Cervantes; Les Fleurs du mal=Charles Baudelaire; Le Crime de l'Orient-Express=Agatha Christie; 1984=George Orwell; Hamlet=William Shakespeare
4: Madame Bovary=Gustave Flaubert; Candide=Voltaire; Phèdre=Jean Racine; Le Père Goriot=Honoré de Balzac; Le Rouge et le Noir=Stendhal; Bel-Ami=Guy de Maupassant; Cyrano de Bergerac=Edmond Rostand; Dracula=Bram Stoker; L'Odyssée=Homère
5: Guerre et Paix=Léon Tolstoï; Crime et Châtiment=Fiodor Dostoïevski; Gargantua=François Rabelais; Les Liaisons dangereuses=Choderlos de Laclos; Frankenstein=Mary Shelley; Orgueil et Préjugés=Jane Austen; La Métamorphose=Franz Kafka; Du côté de chez Swann=Marcel Proust; Moby Dick=Herman Melville
6: Le Deuxième Sexe=Simone de Beauvoir; Voyage au bout de la nuit=Louis-Ferdinand Céline; Cent ans de solitude=Gabriel García Márquez; Le Portrait de Dorian Gray=Oscar Wilde; En attendant Godot=Samuel Beckett; La Divine Comédie=Dante; L'Amant=Marguerite Duras; Les Raisins de la colère=John Steinbeck; Alcools=Guillaume Apollinaire
7: Le Nom de la rose=Umberto Eco; Lolita=Vladimir Nabokov; Mémoires d'Hadrien=Marguerite Yourcenar; La Princesse de Clèves=Madame de La Fayette; Le Maître et Marguerite=Mikhaïl Boulgakov; Ulysse=James Joyce; Cahier d'un retour au pays natal=Aimé Césaire; La Montagne magique=Thomas Mann; Le Décaméron=Boccace
8: Les Faux-monnayeurs=André Gide; Le Bruit et la Fureur=William Faulkner; La Vie mode d'emploi=Georges Perec; Les Enfants de minuit=Salman Rushdie; Mrs Dalloway=Virginia Woolf; Le Rivage des Syrtes=Julien Gracq; Fictions=Jorge Luis Borges; Le Tambour=Günter Grass; Beloved=Toni Morrison
9: L'Homme sans qualités=Robert Musil; Pedro Páramo=Juan Rulfo; Le Livre de l'intranquillité=Fernando Pessoa; Les Âmes mortes=Nicolas Gogol; Le Guépard=Giuseppe Tomasi di Lampedusa; Belle du Seigneur=Albert Cohen; Les Soleils des indépendances=Ahmadou Kourouma; Le monde s'effondre=Chinua Achebe; Jacques le Fataliste=Denis Diderot
10: La Mort de Virgile=Hermann Broch; Au-dessous du volcan=Malcolm Lowry; Les Tragiques=Agrippa d'Aubigné; Oblomov=Ivan Gontcharov; Le Dit du Genji=Murasaki Shikibu; Marelle=Julio Cortázar; Les Chants de Maldoror=Lautréamont; Impressions d'Afrique=Raymond Roussel; La Conscience de Zeno=Italo Svevo
`, "vn");
paires("lit", "Dans quelle œuvre rencontre-t-on ce personnage : {} ?", "Quel personnage apparaît dans « {} » ?", `
1: Cosette=Les Misérables; Hermione Granger=Harry Potter; Le capitaine Nemo=Vingt Mille Lieues sous les mers; La reine de cœur=Alice au pays des merveilles
2: Quasimodo=Notre-Dame de Paris; D'Artagnan=Les Trois Mousquetaires; Harpagon=L'Avare; Frodon Sacquet=Le Seigneur des anneaux; Long John Silver=L'Île au trésor
3: Étienne Lantier=Germinal; Meursault=L'Étranger; Rodrigue et Chimène=Le Cid; Winston Smith=1984; Phileas Fogg=Le Tour du monde en quatre-vingts jours
4: Julien Sorel=Le Rouge et le Noir; Rastignac=Le Père Goriot; Pangloss=Candide; Roxane=Cyrano de Bergerac; Georges Duroy=Bel-Ami
5: Raskolnikov=Crime et Châtiment; La marquise de Merteuil=Les Liaisons dangereuses; Elizabeth Bennet=Orgueil et Préjugés; Le capitaine Achab=Moby Dick; Le docteur Rieux=La Peste
6: Heathcliff=Les Hauts de Hurlevent; Bardamu=Voyage au bout de la nuit; Vladimir et Estragon=En attendant Godot; Jay Gatsby=Gatsby le Magnifique; Gervaise Macquart=L'Assommoir
7: Leopold Bloom=Ulysse; Hans Castorp=La Montagne magique; Guillaume de Baskerville=Le Nom de la rose; Frédéric Moreau=L'Éducation sentimentale; Des Grieux=Manon Lescaut
8: Lucien de Rubempré=Illusions perdues; Des Esseintes=À rebours; Bernard Marx=Le Meilleur des mondes; Oskar Matzerath=Le Tambour; Quentin Compson=Le Bruit et la Fureur
9: Aldo, envoyé d'Orsenna=Le Rivage des Syrtes; Ulrich=L'Homme sans qualités; Tchitchikov=Les Âmes mortes; Solal=Belle du Seigneur; Okonkwo=Le monde s'effondre
10: Le consul Geoffrey Firmin=Au-dessous du volcan; Zeno Cosini=La Conscience de Zeno; La Sibylle de Panzoust=Le Tiers Livre; Horacio Oliveira=Marelle; Giovanni Drogo=Le Désert des Tartares
`, "v");

/* ---------- Langue française ---------- */
paires("lang", "Que signifie le mot « {} » ?", "Quel mot correspond à cette définition : {} ?", `
1: joyeux=content; immense=très grand; rapide=qui va vite; ancien=vieux; bruyant=qui fait du bruit; fragile=qui se casse facilement
2: paisible=calme; robuste=solide; courageux=brave; minuscule=très petit; vorace=qui mange avec avidité; aquatique=qui vit dans l'eau
3: téméraire=hardi jusqu'à l'imprudence; candide=naïf et innocent; éphémère=qui dure peu; aride=très sec; nocturne=qui a lieu la nuit; limpide=parfaitement clair
4: taciturne=qui parle peu; hâbleur=vantard; indigent=très pauvre; loquace=bavard; frugal=simple et peu abondant; pugnace=combatif
5: prolixe=trop long dans ses discours; sagace=perspicace; acerbe=blessant et mordant; obséquieux=poli jusqu'à la servilité; pérenne=qui dure toujours; exsangue=qui a perdu son sang; laconique=qui s'exprime en peu de mots
6: abscons=difficile à comprendre; pusillanime=qui manque de courage; fallacieux=trompeur; vernaculaire=propre à un pays et à ses habitants; munificent=très généreux; truculent=haut en couleur; diaphane=qui laisse passer la lumière
7: cacochyme=de santé fragile; sibyllin=énigmatique comme un oracle; atrabilaire=d'humeur sombre et irritable; dirimant=qui annule ou fait obstacle; amène=aimable et courtois; ubuesque=grotesque et absurde; compendieux=résumé en peu de mots
8: nitescence=lueur, clarté; irréfragable=qu'on ne peut contredire; coruscant=qui brille vivement; captieux=qui cherche à induire en erreur; stipendié=payé pour une basse besogne; anachorète=religieux vivant en solitaire; thuriféraire=flatteur
9: callipyge=qui a de belles fesses; immarcescible=qui ne peut se flétrir; psittacisme=répétition mécanique sans comprendre; valétudinaire=souvent malade; sycophante=délateur; procrastination=tendance à remettre au lendemain; logorrhée=flot de paroles intarissable
10: nycthémère=durée de vingt-quatre heures; amphigouri=discours confus et incompréhensible; odonyme=nom de voie ou de rue; ultracrépidarianisme=parler de sujets hors de sa compétence; acmé=point culminant; abstème=qui ne boit pas d'alcool; haruspice=devin qui examine les entrailles; épanadiplose=reprise à la fin du mot placé au début
`, "k1");
paires("lang", "Que veut dire l'expression « {} » ?", null, `
1: avoir une faim de loup=avoir très faim; il pleut des cordes=il pleut très fort; donner sa langue au chat=renoncer à deviner
2: poser un lapin=ne pas venir à un rendez-vous; avoir le cafard=être triste; tomber dans les pommes=s'évanouir; avoir la main verte=être doué pour les plantes
3: vendre la mèche=révéler un secret; mettre les pieds dans le plat=aborder maladroitement un sujet gênant; couper la poire en deux=faire un compromis
4: avoir un poil dans la main=être paresseux; jeter l'éponge=abandonner; mettre la charrue avant les bœufs=agir dans le désordre
5: battre le fer quand il est chaud=profiter vite d'une occasion; être au four et au moulin=être partout à la fois; tirer les vers du nez=faire parler quelqu'un
6: ménager la chèvre et le chou=ne pas prendre parti; être tiré à quatre épingles=être très soigneusement habillé; faire chou blanc=échouer
7: une victoire à la Pyrrhus=un succès obtenu à un coût trop élevé; tomber de Charybde en Scylla=aller de mal en pis; monter sur ses grands chevaux=s'emporter
8: être sous les fourches Caudines=subir des conditions humiliantes; passer sous silence=ne pas mentionner; aller à Canossa=s'humilier devant un adversaire
9: battre sa coulpe=avouer sa faute; être Gros-Jean comme devant=ne pas être plus avancé qu'avant; tenir le haut du pavé=occuper une position sociale élevée
10: renvoyer aux calendes grecques=reporter à une date qui n'arrivera jamais; faire florès=obtenir un grand succès; prendre des vessies pour des lanternes=se tromper grossièrement
`);

/* ---------- Physique et chimie ---------- */
paires("sci", "Quel est le symbole chimique de cet élément : {} ?", "Quel élément chimique a pour symbole {} ?", `
1: oxygène=O; hydrogène=H; carbone=C
2: azote=N; fer=Fe; calcium=Ca; hélium=He
3: or=Au; argent=Ag; cuivre=Cu; sodium=Na; chlore=Cl
4: potassium=K; magnésium=Mg; aluminium=Al; zinc=Zn; soufre=S; plomb=Pb
5: mercure=Hg; étain=Sn; phosphore=P; néon=Ne; uranium=U; silicium=Si; iode=I
6: tungstène=W; platine=Pt; nickel=Ni; lithium=Li; argon=Ar; cobalt=Co; fluor=F
7: antimoine=Sb; manganèse=Mn; chrome=Cr; bore=B; titane=Ti; radium=Ra; plutonium=Pu
8: strontium=Sr; baryum=Ba; césium=Cs; arsenic=As; krypton=Kr; béryllium=Be; bismuth=Bi
9: palladium=Pd; rubidium=Rb; polonium=Po; gallium=Ga; zirconium=Zr; sélénium=Se; thallium=Tl
10: rhénium=Re; praséodyme=Pr; ruthénium=Ru; protactinium=Pa; hafnium=Hf; dysprosium=Dy; ytterbium=Yb; rhodium=Rh
`, "vk");
paires("sci", "Que mesure cette unité : {} ?", "Quelle est l'unité de cette grandeur : {} ?", `
1: le mètre=la longueur; le kilogramme=la masse; la seconde=la durée
2: le degré Celsius=la température; le mètre par seconde=la vitesse
3: le watt=la puissance; le volt=la tension électrique
4: l'ampère=l'intensité électrique; le newton=la force; le hertz=la fréquence
5: le joule=l'énergie; le pascal=la pression; l'ohm=la résistance électrique
6: la mole=la quantité de matière; le coulomb=la charge électrique; le lux=l'éclairement
7: le becquerel=l'activité radioactive; la candela=l'intensité lumineuse; le farad=la capacité électrique
8: le tesla=l'induction magnétique; le lumen=le flux lumineux; la dioptrie=la vergence d'une lentille
9: le weber=le flux magnétique; le henry=l'inductance; le siemens=la conductance électrique
10: le sievert=la dose de rayonnement équivalente; le gray=la dose de rayonnement absorbée; le katal=l'activité catalytique; le stéradian=l'angle solide
`, "vk");
nombres("sci", "Lequel de ces éléments a le plus grand numéro atomique ?", `
3: hydrogène=1; oxygène=8; fer=26; or=79; carbone=6
5: sodium=11; cuivre=29; argent=47; uranium=92; plomb=82
7: chlore=17; zinc=30; étain=50; mercure=80; calcium=20
9: titane=22; krypton=36; iode=53; platine=78; radium=88; nickel=28
10: xénon=54; tungstène=74; bismuth=83; thorium=90; césium=55; baryum=56
`);
qcm("sci", `
1|À quelle température l'eau bout-elle au niveau de la mer ?|100 °C|50 °C|90 °C|200 °C
1|Que devient l'eau quand elle gèle ?|De la glace|De la vapeur|Du sel|Du sable
2|Quelle est la formule de l'eau ?|H₂O|CO₂|O₂|NaCl
2|Comment appelle-t-on le passage de l'état liquide à l'état gazeux ?|La vaporisation|La fusion|La solidification|La sublimation
3|Quel gaz est le plus abondant dans l'air ?|L'azote|L'oxygène|Le dioxyde de carbone|L'argon
4|Quelle est la vitesse approximative de la lumière dans le vide ?|300 000 km/s|30 000 km/s|3 000 km/s|3 000 000 km/s
5|Quel est le pH d'une solution neutre à 25 °C ?|7|0|10|14
6|Qui a formulé la théorie de la relativité générale ?|Albert Einstein|Isaac Newton|Niels Bohr|Max Planck
6|Quelle particule porte une charge négative ?|L'électron|Le proton|Le neutron|Le photon
7|Comment appelle-t-on le passage direct de l'état solide à l'état gazeux ?|La sublimation|La condensation|La liquéfaction|La fusion
8|À qui doit-on le principe d'incertitude ?|Werner Heisenberg|Erwin Schrödinger|Paul Dirac|Enrico Fermi
8|Que vaut environ le zéro absolu ?|−273,15 °C|−100 °C|−460 °C|−373,15 °C
9|Quelle force transmettent les gluons ?|L'interaction forte|L'interaction faible|La gravitation|L'électromagnétisme
9|Que caractérise l'entropie ?|Le désordre d'un système|Sa masse|Sa charge|Sa vitesse
10|Quel principe interdit à deux fermions identiques le même état quantique ?|Le principe d'exclusion de Pauli|Le principe de Le Chatelier|Le principe de Fermat|Le principe d'Archimède
10|Combien vaut environ le nombre d'Avogadro ?|6,022 × 10²³|6,626 × 10⁻³⁴|1,602 × 10⁻¹⁹|1,381 × 10⁻²³
`);

/* ---------- Nature et corps humain ---------- */
paires("nat", "Comment s'appelle le petit de cet animal : {} ?", "De quel animal « {} » est-il le petit ?", `
1: la vache=le veau; la poule=le poussin; le chat=le chaton
2: le mouton=l'agneau; le cheval=le poulain; la chèvre=le chevreau; le lion=le lionceau
3: le sanglier=le marcassin; l'ours=l'ourson; le canard=le caneton; l'oie=l'oison
4: le cerf=le faon; le lièvre=le levraut; l'aigle=l'aiglon; la baleine=le baleineau
5: la grenouille=le têtard; l'âne=l'ânon; le renard=le renardeau; le pigeon=le pigeonneau
6: l'anguille=la civelle; le lapin=le lapereau; la pintade=le pintadeau; le dindon=le dindonneau
`, "vk");
paires("nat", "Quel est le cri de cet animal : {} ?", "Quel animal pousse ce cri : {} ?", `
2: la vache=elle meugle; le cheval=il hennit; le mouton=il bêle; le lion=il rugit
4: l'éléphant=il barrit; la grenouille=elle coasse; le corbeau=il croasse; l'âne=il brait
6: le cerf=il brame; le hibou=il hulule; le renard=il glapit; le dindon=il glougloute
8: le chameau=il blatère; la cigogne=elle claquette; la pie=elle jacasse; l'hirondelle=elle gazouille
10: la caille=elle margote; la perdrix=elle cacabe; l'alouette=elle grisolle; le faisan=il criaille; le crocodile=il vagit
`, "k");
paires("nat", "Dans quel groupe classe-t-on cet animal : {} ?", "Lequel de ces animaux fait partie de ce groupe : {} ?", `
1: le serpent=les reptiles; le chien=les mammifères; l'aigle=les oiseaux; la fourmi=les insectes; le requin=les poissons
2: le dauphin=les mammifères; la grenouille=les amphibiens; l'araignée=les arachnides; la tortue=les reptiles
4: la chauve-souris=les mammifères; le scorpion=les arachnides; le crabe=les crustacés; la salamandre=les amphibiens
6: l'escargot=les mollusques; le cloporte=les crustacés; l'hippocampe=les poissons; la méduse=les cnidaires
8: l'ornithorynque=les mammifères; l'étoile de mer=les échinodermes; la pieuvre=les mollusques; le corail=les cnidaires
10: le concombre de mer=les échinodermes; l'orvet=les reptiles; la balane=les crustacés; le lombric=les annélides; l'axolotl=les amphibiens; la sangsue=les annélides
`, "v");
qcm("nat", `
1|Combien de pattes a une araignée ?|8|6|10|4
1|Quel organe pompe le sang ?|Le cœur|Le foie|Le poumon|L'estomac
2|Que produisent les abeilles ?|Du miel|De la soie|Du lait|Du sirop d'érable
3|Quel est l'animal terrestre le plus rapide ?|Le guépard|Le lion|L'antilope|L'autruche
3|Quel est le plus grand animal du monde ?|La baleine bleue|L'éléphant d'Afrique|Le requin-baleine|Le cachalot
4|Quel pigment donne leur couleur verte aux plantes ?|La chlorophylle|La mélanine|Le carotène|L'hémoglobine
5|Combien d'os compte environ un squelette humain adulte ?|206|106|306|406
5|Quel est l'os le plus long du corps humain ?|Le fémur|Le tibia|L'humérus|Le radius
6|Quel organe produit l'insuline ?|Le pancréas|Le foie|La rate|Le rein
7|Combien de cœurs possède une pieuvre ?|3|1|2|8
7|Où se trouve l'étrier, le plus petit os du corps ?|Dans l'oreille|Dans le nez|Dans la main|Dans le pied
7|Quel est le groupe sanguin donneur universel de globules rouges ?|O négatif|AB positif|A positif|B négatif
8|Quelle structure de la cellule produit l'essentiel de son énergie ?|La mitochondrie|Le ribosome|Le noyau|L'appareil de Golgi
8|Combien de paires de chromosomes possède l'être humain ?|23|22|24|46
9|Quelle base azotée remplace la thymine dans l'ARN ?|L'uracile|L'adénine|La guanine|La cytosine
9|Quel nerf commande principalement le diaphragme ?|Le nerf phrénique|Le nerf vague|Le nerf sciatique|Le nerf radial
9|Comment appelle-t-on un animal actif à l'aube et au crépuscule ?|Crépusculaire|Diurne|Fouisseur|Sessile
9|Quelle glande sécrète la mélatonine ?|La glande pinéale|La thyroïde|Le thymus|La surrénale
10|Où se trouve l'os hyoïde ?|Dans le cou|Dans le poignet|Dans le genou|Dans le bassin
10|Comment s'appellent les unités contractiles du muscle strié ?|Les sarcomères|Les néphrons|Les ostéons|Les axones
`);

/* ---------- Astronomie ---------- */
qcm("astro", `
1|Autour de quoi la Terre tourne-t-elle ?|Le Soleil|La Lune|Mars|Jupiter
1|Quelle planète surnomme-t-on la planète rouge ?|Mars|Vénus|Saturne|Neptune
1|Quel est le satellite naturel de la Terre ?|La Lune|Titan|Europe|Phobos
1|Combien de planètes compte le Système solaire ?|8|7|9|12
1|Le Soleil est…|Une étoile|Une planète|Une comète|Un satellite
2|Quelle est la plus grande planète du Système solaire ?|Jupiter|Saturne|Neptune|La Terre
2|Quelle planète est célèbre pour ses anneaux bien visibles ?|Saturne|Mars|Vénus|Mercure
2|Quelle planète est la plus proche du Soleil ?|Mercure|Vénus|La Terre|Mars
2|Comment s'appelle notre galaxie ?|La Voie lactée|Andromède|Le Sombrero|Le Tourbillon
3|Qui fut le premier homme à marcher sur la Lune ?|Neil Armstrong|Buzz Aldrin|Youri Gagarine|Michael Collins
3|Qui fut le premier homme dans l'espace ?|Youri Gagarine|Neil Armstrong|John Glenn|Alan Shepard
3|Quelle est la planète la plus éloignée du Soleil ?|Neptune|Uranus|Saturne|Jupiter
3|Que se passe-t-il lors d'une éclipse de Soleil ?|La Lune passe devant le Soleil|La Terre passe devant le Soleil|Mars cache le Soleil|Le Soleil s'éteint
4|Quelle est la planète la plus chaude du Système solaire ?|Vénus|Mercure|Mars|Jupiter
4|Quel animal fut le premier être vivant en orbite autour de la Terre, en 1957 ?|La chienne Laïka|Le chimpanzé Ham|La chatte Félicette|Le singe Albert
4|Combien de temps la lumière du Soleil met-elle pour nous atteindre ?|Environ 8 minutes|Environ 8 secondes|Environ 1 heure|Environ 1 jour
4|Quel astre a perdu son statut de planète en 2006 ?|Pluton|Cérès|Neptune|Titan
5|Entre quelles planètes se trouve la ceinture principale d'astéroïdes ?|Mars et Jupiter|La Terre et Mars|Jupiter et Saturne|Vénus et la Terre
5|Quelle étoile est la plus proche du Soleil ?|Proxima du Centaure|Sirius|Bételgeuse|Véga
5|Quelle est la plus grande lune de Saturne ?|Titan|Europe|Triton|Ganymède
5|Quelle étoile est la plus brillante du ciel nocturne ?|Sirius|L'étoile Polaire|Véga|Arcturus
6|Quelle planète tourne sur elle-même presque couchée ?|Uranus|Neptune|Mars|Saturne
6|Quelle est la plus grande lune du Système solaire ?|Ganymède|Titan|La Lune|Callisto
6|Où se trouve Olympus Mons, plus haut volcan connu du Système solaire ?|Sur Mars|Sur Vénus|Sur Io|Sur la Terre
6|Quelle mission a déposé les premiers humains sur la Lune ?|Apollo 11|Apollo 8|Apollo 13|Gemini 4
7|Autour de quelle planète orbite Triton ?|Neptune|Uranus|Saturne|Jupiter
7|Quel engin s'est posé sur la comète Tchouri en 2014 ?|Philae|Huygens|Curiosity|Voyager 2
7|Quelle constellation contient l'étoile Bételgeuse ?|Orion|La Lyre|Le Scorpion|Le Cygne
7|Qui a découvert les quatre grandes lunes de Jupiter ?|Galilée|Copernic|Kepler|Cassini
8|Quelle galaxie porte le numéro M31 ?|Andromède|Le Triangle|Le Sombrero|Le Tourbillon
8|Qui a découvert Uranus en 1781 ?|William Herschel|Urbain Le Verrier|Edmond Halley|Clyde Tombaugh
8|Que décrit la première loi de Kepler ?|Des orbites elliptiques|La gravitation universelle|L'expansion de l'Univers|La rotation des étoiles
8|Pourquoi Io, lune de Jupiter, est-elle célèbre ?|Ses volcans actifs|Ses océans de méthane|Ses anneaux|Ses calottes polaires
9|Qui a découvert Pluton en 1930 ?|Clyde Tombaugh|Percival Lowell|Edwin Hubble|Gerard Kuiper
9|À quelle constellation appartient l'étoile Véga ?|La Lyre|L'Aigle|Le Cygne|Le Bouvier
9|Au-delà de quelle masse une naine blanche ne peut-elle rester stable ?|La masse de Chandrasekhar|La masse de Planck|La masse de Jeans|La masse de Roche
9|Quelle étoile est la plus brillante de la constellation du Scorpion ?|Antarès|Aldébaran|Spica|Deneb
10|Quel diagramme classe les étoiles selon leur température et leur luminosité ?|Hertzsprung-Russell|Feynman|Minkowski|Penrose
10|Qui a découvert le premier pulsar en 1967 ?|Jocelyn Bell|Vera Rubin|Henrietta Leavitt|Cecilia Payne
10|Autour de quelle planète orbite la lune Miranda ?|Uranus|Neptune|Saturne|Mars
10|Quelles étoiles Henrietta Leavitt a-t-elle étudiées pour mesurer les distances ?|Les céphéides|Les magnétars|Les quasars|Les naines brunes
10|Où se trouve le bassin Caloris ?|Sur Mercure|Sur la Lune|Sur Mars|Sur Callisto
`);
nombres("astro", "Lequel de ces astres a le plus grand diamètre ?", `
1: Le Soleil=1392700; La Terre=12742; La Lune=3475; Jupiter=139820
3: Mars=6779; Saturne=116460; Mercure=4879; Uranus=50724
5: Vénus=12104; Neptune=49244; Pluton=2377; Cérès=940
7: Ganymède=5268; Titan=5150; Europe=3122; Io=3643
9: Callisto=4821; Triton=2707; Titania=1577; Rhéa=1528; Charon=1212; Encelade=504
`);

/* ---------- Cinéma et séries ---------- */
paires("cine", "Qui a réalisé le film « {} » ?", "Lequel de ces films a été réalisé par {} ?", `
1: E.T., l'extra-terrestre=Steven Spielberg; Titanic=James Cameron; Les Temps modernes=Charlie Chaplin
2: Jurassic Park=Steven Spielberg; Avatar=James Cameron; La Guerre des étoiles=George Lucas; Le Voyage de Chihiro=Hayao Miyazaki; Le Grand Bleu=Luc Besson
3: Pulp Fiction=Quentin Tarantino; Psychose=Alfred Hitchcock; Le Parrain=Francis Ford Coppola; Le Fabuleux Destin d'Amélie Poulain=Jean-Pierre Jeunet; La Grande Vadrouille=Gérard Oury; Inception=Christopher Nolan
4: Les Oiseaux=Alfred Hitchcock; Shining=Stanley Kubrick; Gladiator=Ridley Scott; Edward aux mains d'argent=Tim Burton; Intouchables=Olivier Nakache et Éric Toledano; Forrest Gump=Robert Zemeckis; Le Bon, la Brute et le Truand=Sergio Leone
5: Taxi Driver=Martin Scorsese; Les Quatre Cents Coups=François Truffaut; À bout de souffle=Jean-Luc Godard; Fight Club=David Fincher; La Haine=Mathieu Kassovitz; Parasite=Bong Joon-ho; Annie Hall=Woody Allen
6: Citizen Kane=Orson Welles; La Dolce Vita=Federico Fellini; Les Sept Samouraïs=Akira Kurosawa; Metropolis=Fritz Lang; La Leçon de piano=Jane Campion; Playtime=Jacques Tati; Mulholland Drive=David Lynch
7: La Règle du jeu=Jean Renoir; Les Enfants du paradis=Marcel Carné; Le Septième Sceau=Ingmar Bergman; Le Cuirassé Potemkine=Sergueï Eisenstein; Le Mépris=Jean-Luc Godard; Certains l'aiment chaud=Billy Wilder; Le Guépard=Luchino Visconti
8: Cléo de 5 à 7=Agnès Varda; Nosferatu le vampire=F. W. Murnau; Stalker=Andreï Tarkovski; Hiroshima mon amour=Alain Resnais; Aguirre, la colère de Dieu=Werner Herzog; In the Mood for Love=Wong Kar-wai; Blow-Up=Michelangelo Antonioni
9: Voyage à Tokyo=Yasujiro Ozu; L'Atalante=Jean Vigo; Pickpocket=Robert Bresson; Le Goût de la cerise=Abbas Kiarostami; Les Contes de la lune vague après la pluie=Kenji Mizoguchi; La Maman et la Putain=Jean Eustache; Greed (Les Rapaces)=Erich von Stroheim
10: Jeanne Dielman, 23, quai du Commerce, 1080 Bruxelles=Chantal Akerman; La Passion de Jeanne d'Arc=Carl Theodor Dreyer; Sátántangó=Béla Tarr; L'Homme à la caméra=Dziga Vertov; Touki Bouki=Djibril Diop Mambéty; La Complainte du sentier=Satyajit Ray; Yi Yi=Edward Yang
`, "vn");
dates("cine", null, "Lequel de ces films est sorti le premier ?", `
1: Blanche-Neige et les Sept Nains=1937; Le Roi lion=1994; La Reine des neiges=2013; Titanic=1997
2: Les Temps modernes=1936; La Grande Vadrouille=1966; La Guerre des étoiles=1977; Avatar=2009; Shrek=2001
4: Le Parrain=1972; E.T., l'extra-terrestre=1982; Matrix=1999; Autant en emporte le vent=1939; Psychose=1960
6: Citizen Kane=1941; Casablanca=1942; Alien=1979; Pulp Fiction=1994; Orange mécanique=1971; Les Dents de la mer=1975
8: Metropolis=1927; Les Enfants du paradis=1945; La Dolce Vita=1960; Le Troisième Homme=1949; Apocalypse Now=1979; Blade Runner=1982
10: Le Cuirassé Potemkine=1925; M le maudit=1931; L'Atalante=1934; La Règle du jeu=1939; Rashomon=1950; Pickpocket=1959; Stalker=1979
`);

/* ---------- Musique ---------- */
paires("mus", "Qui a composé ou créé cette œuvre : « {} » ?", "Laquelle de ces œuvres est de {} ?", `
1: Thriller=Michael Jackson; La Vie en rose=Édith Piaf; Yellow Submarine=The Beatles; Alors on danse=Stromae
2: Bohemian Rhapsody=Queen; Les Champs-Élysées=Joe Dassin; La Lettre à Élise=Beethoven; Waterloo=ABBA; Billie Jean=Michael Jackson; Ne me quitte pas=Jacques Brel
3: Les Quatre Saisons=Vivaldi; La Flûte enchantée=Mozart; Imagine=John Lennon; La Bohème (chanson)=Charles Aznavour; Smells Like Teen Spirit=Nirvana; No Woman, No Cry=Bob Marley
4: Le Lac des cygnes=Tchaïkovski; Carmen=Bizet; Le Boléro=Ravel; Hotel California=Eagles; L'Aigle noir=Barbara; Like a Rolling Stone=Bob Dylan; Purple Rain=Prince
5: La Traviata=Verdi; Clair de lune (Suite bergamasque)=Debussy; Another Brick in the Wall=Pink Floyd; Avec le temps=Léo Ferré; Le Beau Danube bleu=Johann Strauss II; Stairway to Heaven=Led Zeppelin
6: Le Sacre du printemps=Stravinsky; Le Barbier de Séville=Rossini; La Symphonie fantastique=Berlioz; Tosca=Puccini; Le Messie=Haendel; Kind of Blue=Miles Davis; Rhapsody in Blue=Gershwin
7: Le Carnaval des animaux=Saint-Saëns; Tristan et Isolde=Wagner; Pierre et le Loup=Prokofiev; Peer Gynt=Grieg; La Symphonie du Nouveau Monde=Dvořák; L'Art de la fugue=Bach; A Love Supreme=John Coltrane
8: Les Tableaux d'une exposition=Moussorgski; Carmina Burana=Carl Orff; Faust (opéra)=Gounod; Les Planètes=Gustav Holst; Shéhérazade=Rimski-Korsakov; Finlandia=Sibelius; Gymnopédies=Erik Satie
9: Pierrot lunaire=Schönberg; Wozzeck=Alban Berg; Pelléas et Mélisande (opéra)=Debussy; La Moldau=Smetana; Orfeo=Monteverdi; Les Indes galantes=Rameau; Didon et Énée=Purcell
10: Quatuor pour la fin du temps=Olivier Messiaen; Le Marteau sans maître=Pierre Boulez; Jenůfa=Janáček; Spem in alium=Thomas Tallis; Le Grand Macabre=György Ligeti; Einstein on the Beach=Philip Glass; Ionisation=Edgard Varèse
`, "vn");
paires("mus", "À quelle famille appartient cet instrument : {} ?", "Lequel de ces instruments fait partie de cette famille : {} ?", `
1: la guitare=les cordes pincées; le tambour=les percussions; la flûte=les bois; la trompette=les cuivres
2: le violon=les cordes frottées; la harpe=les cordes pincées; le trombone=les cuivres; le xylophone=les percussions
4: le violoncelle=les cordes frottées; la clarinette=les bois; le tuba=les cuivres; les timbales=les percussions
6: le saxophone=les bois; le luth=les cordes pincées; l'alto=les cordes frottées; le cor=les cuivres
8: le basson=les bois; le sousaphone=les cuivres; la viole de gambe=les cordes frottées; le célesta=les percussions
10: le chalumeau=les bois; le théorbe=les cordes pincées; la sacqueboute=les cuivres; le rebec=les cordes frottées; le balafon=les percussions; la kora=les cordes pincées
`);

/* ---------- Arts ---------- */
paires("art", "Qui est l'auteur de cette œuvre : « {} » ?", "Laquelle de ces œuvres est de {} ?", `
1: La Joconde=Léonard de Vinci; La Nuit étoilée=Vincent van Gogh; Guernica=Pablo Picasso
2: Les Nymphéas=Claude Monet; Les Tournesols=Vincent van Gogh; Le Penseur=Auguste Rodin; La Cène (Milan)=Léonard de Vinci; Le Cri=Edvard Munch
3: La Liberté guidant le peuple=Eugène Delacroix; David (marbre de Florence, 1504)=Michel-Ange; La Jeune Fille à la perle=Johannes Vermeer; Le Baiser (tableau doré)=Gustav Klimt; La Naissance de Vénus (Florence)=Sandro Botticelli
4: Le Radeau de la Méduse=Théodore Géricault; La Persistance de la mémoire=Salvador Dalí; La Trahison des images=René Magritte; Le Déjeuner sur l'herbe=Édouard Manet; Le Sacre de Napoléon=Jacques-Louis David; Campbell's Soup Cans=Andy Warhol
5: La Ronde de nuit=Rembrandt; L'École d'Athènes=Raphaël; Le Bal du moulin de la Galette=Auguste Renoir; Les Ménines=Diego Vélasquez; Nighthawks=Edward Hopper; La Grande Vague de Kanagawa=Hokusai
6: Le Jardin des délices=Jérôme Bosch; Tres de mayo=Francisco de Goya; Un enterrement à Ornans=Gustave Courbet; Les Joueurs de cartes=Paul Cézanne; Fontaine (urinoir)=Marcel Duchamp; La Grande Odalisque=Ingres; La Danse (1910)=Henri Matisse
7: Les Époux Arnolfini=Jan van Eyck; Les Ambassadeurs=Hans Holbein le Jeune; Carré noir sur fond blanc=Kasimir Malevitch; L'Homme qui marche I=Alberto Giacometti; Un dimanche après-midi à l'Île de la Grande Jatte=Georges Seurat; Les Raboteurs de parquet=Gustave Caillebotte; Les Glaneuses=Jean-François Millet
8: Le Voyageur contemplant une mer de nuages=Caspar David Friedrich; L'Enterrement du comte d'Orgaz=Le Greco; La Vocation de saint Matthieu=Le Caravage; Les Hasards heureux de l'escarpolette=Fragonard; Broadway Boogie-Woogie=Piet Mondrian; L'Extase de sainte Thérèse=Le Bernin; Nu descendant un escalier=Marcel Duchamp
9: Le Tricheur à l'as de carreau=Georges de La Tour; La Tempête (Venise)=Giorgione; Pèlerinage à l'île de Cythère=Antoine Watteau; Judith décapitant Holopherne (Offices)=Artemisia Gentileschi; Les Bergers d'Arcadie (Louvre)=Nicolas Poussin; Oiseau dans l'espace=Constantin Brancusi; Le Retable d'Issenheim=Matthias Grünewald
10: La Flagellation du Christ (Urbino)=Piero della Francesca; La Descente de croix (Prado)=Rogier van der Weyden; Lamentation sur le Christ mort (Brera)=Andrea Mantegna; Le Bœuf écorché (vers 1925)=Chaïm Soutine; L'Entrée du Christ à Bruxelles=James Ensor; La Charrette de foin (Londres)=John Constable; L'Éléphant Célèbes=Max Ernst
`, "vn");
paires("art", "Quel architecte associe-t-on à ce bâtiment : {} ?", "Lequel de ces bâtiments associe-t-on à {} ?", `
2: La Sagrada Família=Antoni Gaudí; La tour Eiffel (entreprise)=Gustave Eiffel
4: La pyramide du Louvre=Ieoh Ming Pei; L'opéra Garnier=Charles Garnier; Le musée Guggenheim de Bilbao=Frank Gehry
6: La Villa Savoye=Le Corbusier; La Maison sur la cascade=Frank Lloyd Wright; L'Institut du monde arabe=Jean Nouvel; L'opéra de Sydney=Jørn Utzon
8: Le dôme de la cathédrale de Florence=Filippo Brunelleschi; La cathédrale de Brasilia=Oscar Niemeyer; La cathédrale Saint-Paul de Londres=Christopher Wren; La Villa Rotonda=Andrea Palladio
10: L'église Saint-Charles-aux-Quatre-Fontaines=Francesco Borromini; Le pavillon allemand de Barcelone=Ludwig Mies van der Rohe; La Casa del Fascio de Côme=Giuseppe Terragni; Le sanatorium de Paimio=Alvar Aalto; Le palais Stoclet=Josef Hoffmann
`, "vn");

/* ---------- Sport ---------- */
paires("sport", "Quel sport a rendu célèbre cette personne : {} ?", "Laquelle de ces personnes est célèbre dans ce sport : {} ?", `
1: Zinédine Zidane=le football; Usain Bolt=l'athlétisme; Rafael Nadal=le tennis; Teddy Riner=le judo; Michael Jordan=le basket-ball
2: Kylian Mbappé=le football; Serena Williams=le tennis; Michael Phelps=la natation; Lewis Hamilton=la Formule 1; Antoine Dupont=le rugby
3: Tiger Woods=le golf; Mohamed Ali=la boxe; Tony Parker=le basket-ball; Martin Fourcade=le biathlon; Laure Manaudou=la natation
4: Bernard Hinault=le cyclisme; Nadia Comaneci=la gymnastique; Nikola Karabatic=le handball; Sébastien Loeb=le rallye; Jonah Lomu=le rugby
5: Valentino Rossi=la moto; Tony Estanguet=le canoë; Earvin Ngapeth=le volley-ball; Wayne Gretzky=le hockey sur glace; Surya Bonaly=le patinage artistique
6: Kelly Slater=le surf; Jesse Owens=l'athlétisme; Babe Ruth=le baseball; Laura Flessel=l'escrime; Jean-Claude Killy=le ski alpin
7: Magnus Carlsen=les échecs; Emil Zátopek=l'athlétisme; Éric Tabarly=la voile; Sachin Tendulkar=le cricket; Ma Long=le tennis de table
8: Ole Einar Bjørndalen=le biathlon; Christian d'Oriola=l'escrime; Steve Redgrave=l'aviron; Lin Dan=le badminton; Alexandre Karéline=la lutte
9: Hakuho=le sumo; Pierre Jonquères d'Oriola=l'équitation; Phil Taylor=les fléchettes; Ronnie O'Sullivan=le snooker
10: Jahangir Khan=le squash; Larissa Latynina=la gymnastique; Donald Bradman=le cricket; Bjørn Dæhlie=le ski de fond; Naim Süleymanoğlu=l'haltérophilie; Georg Hackl=la luge
`, "v");
paires("sport", "Quel pays a remporté la Coupe du monde de football {} ?", null, `
1: 2018=France; 1998=France
2: 2022=Argentine; 2014=Allemagne
4: 2010=Espagne; 2006=Italie; 2002=Brésil
6: 1994=Brésil; 1990=Allemagne de l'Ouest; 1986=Argentine; 1982=Italie; 1966=Angleterre
8: 1978=Argentine; 1974=Allemagne de l'Ouest; 1970=Brésil; 1958=Brésil
10: 1930=Uruguay; 1934=Italie; 1950=Uruguay; 1954=Allemagne de l'Ouest; 1962=Brésil; 1938=Italie
`, "v");
paires("sport", "Quelle ville a accueilli les Jeux olympiques d'été de {} ?", "Laquelle de ces années correspond à des Jeux d'été à {} ?", `
1: 2024=Paris
2: 2012=Londres; 2016=Rio de Janeiro
3: 2008=Pékin; 2004=Athènes; 1992=Barcelone
5: 2000=Sydney; 1996=Atlanta; 1980=Moscou
7: 1988=Séoul; 1976=Montréal; 1972=Munich; 1936=Berlin
9: 1968=Mexico; 1964=Tokyo; 1960=Rome; 1956=Melbourne; 1952=Helsinki
10: 1928=Amsterdam; 1920=Anvers; 1912=Stockholm; 1904=Saint-Louis
`, "v");
qcm("sport", `
1|Combien de joueurs une équipe de football aligne-t-elle sur le terrain ?|11|10|9|15
2|Combien d'anneaux compte le drapeau olympique ?|5|4|6|7
2|Combien de joueurs une équipe de rugby à XV aligne-t-elle ?|15|13|11|12
3|Quelle est la distance d'un marathon ?|42,195 km|40 km|45,5 km|21,1 km
4|Combien vaut un essai non transformé au rugby à XV ?|5 points|3 points|7 points|4 points
5|Sur quelle surface joue-t-on à Roland-Garros ?|La terre battue|Le gazon|Le dur|La moquette
6|Combien de disciplines compte le décathlon ?|10|7|12|5
7|Quel métal compose surtout une médaille d'or olympique moderne ?|L'argent|L'or|Le bronze|Le platine
8|Quelle est la hauteur d'un panier de basket ?|3,05 m|2,85 m|3,25 m|3,50 m
9|En quelle année a eu lieu le premier Tour de France cycliste ?|1903|1896|1919|1889
9|Combien de points vaut la bille noire au snooker ?|7|5|6|10
`);

/* ---------- Mythologie ---------- */
paires("myth", "À quoi associe-t-on cette divinité : {} ?", "Quelle divinité correspond à : {} ?", `
1: Zeus=la foudre et le ciel; Poséidon=la mer; Aphrodite=l'amour et la beauté
2: Arès=la guerre brutale; Hadès=le royaume des morts; Athéna=la sagesse et la stratégie
3: Apollon=la lumière et la musique; Artémis=la chasse; Dionysos=le vin et la fête; Thor=le tonnerre chez les Nordiques
4: Hermès=les voyageurs et les messagers; Héphaïstos=le feu et la forge; Anubis=l'embaumement en Égypte; Éros=le désir amoureux
5: Déméter=les moissons; Hestia=le foyer; Rê=le soleil en Égypte; Freyja=l'amour chez les Nordiques; Niké=la victoire
6: Morphée=les rêves; Éole=les vents; Bastet=les chats en Égypte; Heimdall=la garde du Bifröst; Hypnos=le sommeil
7: Thémis=la justice; Mnémosyne=la mémoire; Thot=l'écriture en Égypte; Ganesh=le savoir, à tête d'éléphant
8: Némésis=la juste vengeance; Asclépios=la médecine; Quetzalcóatl=le serpent à plumes aztèque; Amaterasu=le soleil au Japon; Éris=la discorde
9: Clio=l'histoire, parmi les Muses; Terpsichore=la danse, parmi les Muses; Ishtar=l'amour et la guerre à Babylone; Bragi=la poésie chez les Nordiques; Hygie=la santé
10: Euterpe=la musique, parmi les Muses; Uranie=l'astronomie, parmi les Muses; Epona=les chevaux chez les Gaulois; Sucellos=le maillet chez les Gaulois; Inti=le soleil chez les Incas; Melpomène=la tragédie, parmi les Muses; Thalie=la comédie, parmi les Muses
`, "k");
paires("myth", "Quel est l'équivalent romain de ce dieu grec : {} ?", "Quel est l'équivalent grec de ce dieu romain : {} ?", `
2: Zeus=Jupiter; Aphrodite=Vénus; Arès=Mars; Poséidon=Neptune
4: Athéna=Minerve; Hermès=Mercure; Artémis=Diane; Héra=Junon; Dionysos=Bacchus
6: Héphaïstos=Vulcain; Hadès=Pluton; Déméter=Cérès; Éros=Cupidon; Cronos=Saturne; Héraclès=Hercule
8: Hestia=Vesta; Perséphone=Proserpine; Asclépios=Esculape; Éos=Aurore; Niké=Victoria; Pan=Faunus
10: Tyché=Fortuna; Léto=Latone; Ényo=Bellone; Hébé=Juventas; Ilithyie=Lucine; Séléné=Luna
`, "vk");
qcm("myth", `
1|Quel héros grec est réputé pour ses douze travaux ?|Héraclès|Thésée|Persée|Ulysse
1|Quel cheval ailé appartient à la mythologie grecque ?|Pégase|Sleipnir|Bucéphale|Centaure
2|Quel monstre Thésée tue-t-il dans le Labyrinthe ?|Le Minotaure|La Méduse|Le Cyclope|La Chimère
3|Quelle partie du corps d'Achille était vulnérable ?|Le talon|Le genou|Le cœur|La nuque
3|Qui s'envola trop près du Soleil ?|Icare|Dédale|Orphée|Midas
4|Que transformait le roi Midas en le touchant ?|Tout, en or|Tout, en pierre|L'eau, en vin|Le sable, en verre
5|Quel chien garde l'entrée des Enfers ?|Cerbère|Argos|Fenrir|Garm
5|Qui ouvrit la jarre d'où sortirent tous les maux ?|Pandore|Hélène|Médée|Ariane
6|Comment s'appelle la fin du monde dans la mythologie nordique ?|Le Ragnarök|Le Valhalla|L'Yggdrasil|Le Midgard
7|Qui fut condamné à pousser éternellement un rocher ?|Sisyphe|Tantale|Prométhée|Ixion
7|Qui tue Baldr sur la ruse de Loki, avec du gui ?|Höd|Thor|Tyr|Freyr
8|Quel dieu nordique perdit une main dans la gueule de Fenrir ?|Tyr|Odin|Baldr|Freyr
9|Combien de pattes a Sleipnir, le cheval d'Odin ?|8|4|6|12
9|Quel fleuve des Enfers grecs apporte l'oubli ?|Le Léthé|Le Styx|L'Achéron|Le Cocyte
10|Laquelle des trois Moires coupe le fil de la vie ?|Atropos|Clotho|Lachésis|Alecto
`);

/* ---------- Technologie et inventions ---------- */
paires("tech", "À qui doit-on principalement cette invention : {} ?", "Quelle invention associe-t-on à {} ?", `
2: la dynamite=Alfred Nobel; l'imprimerie à caractères mobiles en Europe=Gutenberg
3: le vaccin contre la rage=Louis Pasteur; le cinématographe=les frères Lumière; le code pour aveugles=Louis Braille; la montgolfière=les frères Montgolfier
4: le World Wide Web=Tim Berners-Lee; la pile électrique=Alessandro Volta; le paratonnerre=Benjamin Franklin; la pénicilline=Alexander Fleming
5: la pascaline, machine à calculer=Blaise Pascal; le noyau Linux=Linus Torvalds; le stéthoscope=René Laennec; le métier à tisser à cartes perforées=Joseph Marie Jacquard
6: la carte à puce=Roland Moreno; le premier vol motorisé en 1903=les frères Wright; le baromètre à mercure=Evangelista Torricelli; les rayons X=Wilhelm Röntgen
7: la machine analytique=Charles Babbage; la plus ancienne photographie conservée=Nicéphore Niépce; le moteur à allumage par compression=Rudolf Diesel; la classification périodique=Dmitri Mendeleïev
8: le langage C=Dennis Ritchie; la souris d'ordinateur=Douglas Engelbart; le langage Python=Guido van Rossum; la théorie de l'information=Claude Shannon
9: le compilateur A-0=Grace Hopper; le cube magique à faces colorées=Ernő Rubik; le procédé de synthèse de l'ammoniac=Fritz Haber; la bakélite=Leo Baekeland
10: le langage Lisp=John McCarthy; le télégraphe optique à bras=Claude Chappe; le premier calculateur Z3=Konrad Zuse; le datagramme du réseau Cyclades=Louis Pouzin; le protocole TCP, avec Bob Kahn=Vint Cerf
`, "vn");
paires("tech", "Que signifie le sigle {} ?", "Quel sigle correspond à : {} ?", `
2: USB=Universal Serial Bus; GPS=Global Positioning System; PC=Personal Computer
4: PDF=Portable Document Format; CPU=Central Processing Unit; RAM=Random Access Memory; LED=Light-Emitting Diode
6: HTML=HyperText Markup Language; GPU=Graphics Processing Unit; HTTP=HyperText Transfer Protocol; URL=Uniform Resource Locator
8: DNS=Domain Name System; SQL=Structured Query Language; IP=Internet Protocol; CSS=Cascading Style Sheets; API=Application Programming Interface
10: DHCP=Dynamic Host Configuration Protocol; BIOS=Basic Input/Output System; ARP=Address Resolution Protocol; FPGA=Field-Programmable Gate Array; ASCII=American Standard Code for Information Interchange; NAT=Network Address Translation
`, "k");
qcm("tech", `
1|Quel appareil sert à écrire sur un ordinateur ?|Le clavier|L'écran|L'enceinte|Le routeur
1|Quel objet permet de se connecter sans fil à Internet chez soi ?|La box Wi-Fi|L'imprimante|Le scanner|La souris
1|Que prend-on avec un appareil photo ?|Des photos|Des températures|Des mesures de poids|Des sons uniquement
1|Quel véhicule roule sur des rails ?|Le train|Le camion|Le sous-marin|L'hélicoptère
2|Quelle entreprise fabrique l'iPhone ?|Apple|Samsung|Google|Nokia
3|Qui a cofondé Microsoft avec Paul Allen ?|Bill Gates|Steve Jobs|Mark Zuckerberg|Jeff Bezos
5|Combien de bits contient un octet ?|8|4|16|10
7|Que vaut le nombre binaire 1010 en décimal ?|10|8|12|5
9|Quel mathématicien a imaginé en 1936 une machine théorique universelle ?|Alan Turing|John von Neumann|Kurt Gödel|David Hilbert
9|Quelle structure de données suit la règle « dernier entré, premier sorti » ?|La pile|La file|Le tas|Le graphe
10|Quelle est la complexité moyenne du tri fusion ?|O(n log n)|O(n)|O(n²)|O(log n)
`);

/* ---------- Gastronomie ---------- */
paires("gastro", "De quel pays vient cette spécialité : {} ?", "Laquelle de ces spécialités vient de ce pays : {} ?", `
1: la pizza=Italie; les sushis=Japon; la paella=Espagne; les tacos=Mexique; la baguette=France
2: le tiramisu=Italie; le gaspacho=Espagne; le fish and chips=Angleterre; la ratatouille=France; la feta=Grèce; la poutine=Canada
3: le guacamole=Mexique; les ramens actuels=Japon; la moussaka gratinée à la béchamel=Grèce; la fondue moitié-moitié=Suisse; le strudel aux pommes=Autriche; la forêt-noire=Allemagne; le bortsch=Ukraine
4: le goulasch=Hongrie; le ceviche=Pérou; le kimchi=Corée du Sud; le pad thaï=Thaïlande; la feijoada aux haricots noirs=Brésil; le pastel de nata=Portugal
5: le phở=Viêt Nam; le canard laqué=Chine; la Sachertorte=Autriche; le haggis=Écosse; le waterzooï=Belgique; les pierogi=Pologne
6: le tieboudienne=Sénégal; l'injera=Éthiopie; le smørrebrød=Danemark; l'asado=Argentine; le bibimbap=Corée du Sud; le koshari=Égypte
7: l'attiéké=Côte d'Ivoire; le mansaf=Jordanie; la pavlova=Nouvelle-Zélande; le mole poblano=Mexique; le khatchapouri=Géorgie; le ndolé=Cameroun
8: le rendang=Indonésie; l'adobo au vinaigre et à la sauce soja=Philippines; le bobotie=Afrique du Sud; le kouign-amann=France; la svíčková=Tchéquie; la bandeja paisa=Colombie
9: l'amok de poisson=Cambodge; le mohinga=Birmanie; le hákarl=Islande; le ghormeh sabzi=Iran; le plov de Samarcande=Ouzbékistan; le ravitoto=Madagascar
10: l'ema datshi=Bhoutan; les cepelinai=Lituanie; le beshbarmak=Kazakhstan; le chivito=Uruguay; le laap=Laos; le rolex, omelette roulée=Ouganda; la mămăligă=Roumanie
`, "v");
qcm("gastro", `
1|Avec quel fruit fait-on le cidre ?|La pomme|Le raisin|La cerise|La prune
2|Avec quoi fabrique-t-on le chocolat ?|Des fèves de cacao|Des noisettes|Des grains de café|Des châtaignes
3|Quel fromage bleu est affiné à Roquefort-sur-Soulzon ?|Le roquefort|Le camembert|Le comté|Le reblochon
4|Quel est l'ingrédient principal du houmous ?|Le pois chiche|La lentille|Le haricot blanc|L'aubergine
5|De quelle plante tire-t-on le safran ?|Un crocus|Une orchidée|Un hibiscus|Un tournesol
6|De quelle plante la vanille est-elle le fruit ?|Une orchidée|Un palmier|Un crocus|Un cacaoyer
7|De quels ingrédients se compose un roux ?|Farine et matière grasse|Œufs et sucre|Lait et vinaigre|Vin et échalotes
8|Quelle sauce mère sert de base à la sauce Mornay ?|La béchamel|L'espagnole|La hollandaise|La sauce tomate
9|Que désigne une « brunoise » ?|Une découpe en très petits dés|Une découpe en rondelles|Une cuisson à l'étouffée|Une sauce brune
9|Quel poisson sert à faire la boutargue ?|Le mulet|Le saumon|La morue|Le hareng
10|Quelle réaction fait brunir la croûte du pain et de la viande ?|La réaction de Maillard|La saponification|La réaction de Fenton|La pasteurisation
10|Quel cépage compose le chablis ?|Le chardonnay|Le sauvignon|Le riesling|Le chenin
`);

/* ---------- Philosophie et idées ---------- */
paires("philo", "Quel philosophe a écrit « {} » ?", "Lequel de ces ouvrages est de {} ?", `
4: Discours de la méthode=René Descartes; Du contrat social=Jean-Jacques Rousseau; La République=Platon
5: Ainsi parlait Zarathoustra=Friedrich Nietzsche; Le Prince=Nicolas Machiavel; L'Être et le Néant=Jean-Paul Sartre; De l'esprit des lois=Montesquieu; Le Mythe de Sisyphe=Albert Camus
6: Critique de la raison pure=Emmanuel Kant; Léviathan=Thomas Hobbes; Éthique à Nicomaque=Aristote; Essais=Michel de Montaigne; Le Capital=Karl Marx
7: Éthique=Baruch Spinoza; L'Utopie=Thomas More; Pensées pour moi-même=Marc Aurèle; Surveiller et punir=Michel Foucault; Le Monde comme volonté et comme représentation=Arthur Schopenhauer
8: Phénoménologie de l'esprit=Hegel; Être et Temps=Martin Heidegger; La Condition de l'homme moderne=Hannah Arendt; Enquête sur l'entendement humain=David Hume; Consolation de la philosophie=Boèce
9: Tractatus logico-philosophicus=Ludwig Wittgenstein; Totalité et Infini=Emmanuel Levinas; Monadologie=Leibniz; Ou bien… ou bien=Søren Kierkegaard; Matière et Mémoire=Henri Bergson; Mille Plateaux=Deleuze et Guattari
10: Le Guide des égarés=Maïmonide; Somme contre les gentils=Thomas d'Aquin; Phénoménologie de la perception=Maurice Merleau-Ponty; Le Principe responsabilité=Hans Jonas; Proslogion=Anselme de Cantorbéry; Ennéades=Plotin; De la grammatologie=Jacques Derrida
`, "vn");
qcm("philo", `
1|Que cherche surtout la philosophie, d'après son étymologie ?|La sagesse|La richesse|La gloire|La vitesse
1|Dans quel pays sont nés Socrate et Platon ?|La Grèce|L'Italie|L'Égypte|La France
1|Que veut dire « être tolérant » ?|Accepter les différences|Aimer courir|Refuser de parler|Vouloir commander
1|Quel est le contraire de la vérité ?|Le mensonge|La beauté|Le courage|La joie
1|Quel mot désigne ce qui est juste et respecte les droits de chacun ?|La justice|La vengeance|La chance|La paresse
2|Qui a dit « Je pense, donc je suis » ?|René Descartes|Socrate|Voltaire|Sartre
2|Quelle qualité permet d'agir malgré la peur ?|Le courage|La colère|L'orgueil|La curiosité
2|Quel philosophe grec enseignait en posant des questions ?|Socrate|Néron|Homère|Archimède
2|Quel siècle appelle-t-on le siècle des Lumières ?|Le XVIIIe|Le XVe|Le XXe|Le XIIe
2|Que défend la laïcité ?|La neutralité de l'État face aux religions|Une religion d'État|L'interdiction des religions|Le pouvoir de l'armée
3|De qui Platon fut-il l'élève ?|Socrate|Aristote|Épicure|Diogène
3|Quel philosophe grec vivait, dit-on, dans un tonneau ?|Diogène|Platon|Aristote|Zénon
3|Quel philosophe fut le précepteur d'Alexandre le Grand ?|Aristote|Platon|Socrate|Sénèque
3|Qui fut condamné à boire la ciguë ?|Socrate|Sénèque|Galilée|Voltaire
3|Quelle devise figure au temple de Delphes et inspira Socrate ?|Connais-toi toi-même|Carpe diem|Liberté, égalité, fraternité|Rien ne sert de courir
4|Quelle doctrine recherche le bonheur par des plaisirs simples et mesurés ?|L'épicurisme|Le stoïcisme|Le cynisme|Le scepticisme
5|Dans quelle allégorie Platon décrit-il des prisonniers face à des ombres ?|La caverne|L'attelage ailé|L'anneau de Gygès|Le banquet
6|Quel courant associe-t-on à « l'existence précède l'essence » ?|L'existentialisme|Le structuralisme|Le positivisme|L'idéalisme
7|Qui a écrit « L'homme est un roseau pensant » ?|Blaise Pascal|Montaigne|Descartes|Rousseau
8|Qui est le fondateur du positivisme ?|Auguste Comte|Émile Durkheim|Henri Bergson|Ernest Renan
9|Quel philosophe a imaginé le « voile d'ignorance » ?|John Rawls|Robert Nozick|John Stuart Mill|Karl Popper
10|Qui a proposé la réfutabilité comme critère de scientificité ?|Karl Popper|Thomas Kuhn|Rudolf Carnap|Paul Feyerabend
`);

/* ---------- Économie et société ---------- */
paires("eco", "Quelle est la monnaie de ce pays : {} ?", "Lequel de ces pays utilise cette monnaie : {} ?", `
1: France=l'euro; États-Unis=le dollar; Royaume-Uni=la livre sterling
2: Japon=le yen; Suisse=le franc suisse; Allemagne=l'euro; Canada=le dollar
3: Chine=le yuan; Russie=le rouble; Inde=la roupie; Mexique=le peso; Maroc=le dirham
4: Suède=la couronne; Pologne=le złoty; Brésil=le real; Algérie=le dinar; Sénégal=le franc CFA; Norvège=la couronne
5: Hongrie=le forint; Corée du Sud=le won; Thaïlande=le baht; Turquie=la livre turque; Afrique du Sud=le rand
6: Roumanie=le leu; Viêt Nam=le dong; Ukraine=la hryvnia; Pérou=le sol; Iran=le rial
7: Kenya=le shilling; Nigeria=le naira; Bangladesh=le taka; Ghana=le cedi; Malaisie=le ringgit
8: Géorgie=le lari; Éthiopie=le birr; Paraguay=le guarani; Kazakhstan=le tenge; Mongolie=le tugrik; Albanie=le lek
9: Arménie=le dram; Birmanie=le kyat; Laos=le kip; Guatemala=le quetzal; Zambie=le kwacha; Angola=le kwanza; Honduras=le lempira
10: Botswana=le pula; Vanuatu=le vatu; Bhoutan=le ngultrum; Gambie=le dalasi; Tonga=le pa'anga; Eswatini=le lilangeni; Mozambique=le metical; Papouasie-Nouvelle-Guinée=le kina
`, "v");
qcm("eco", `
1|Où garde-t-on généralement son argent en sécurité ?|À la banque|À la mairie|À la bibliothèque|Au stade
1|Qui dirige une commune en France ?|Le maire|Le préfet|Le ministre|Le député
1|Quel est le symbole de l'euro ?|€|$|£|¥
2|À quel âge peut-on voter en France ?|18 ans|16 ans|21 ans|25 ans
2|Quelle est la devise de la France ?|Liberté, Égalité, Fraternité|Travail, Famille, Patrie|L'union fait la force|Dieu et mon droit
3|Quelle est la durée du mandat du président français ?|5 ans|4 ans|6 ans|7 ans
3|Que signifie PIB ?|Produit intérieur brut|Prix intérieur bancaire|Produit international de base|Plan d'investissement budgétaire
4|Comment appelle-t-on une hausse générale et durable des prix ?|L'inflation|La déflation|La récession|La dévaluation
5|Où siège la Banque centrale européenne ?|Francfort|Bruxelles|Luxembourg|Strasbourg
5|Où se trouve le siège principal de l'ONU ?|New York|Genève|Paris|La Haye
6|Combien de membres permanents compte le Conseil de sécurité de l'ONU ?|5|10|15|7
6|Quel économiste a écrit « La Richesse des nations » ?|Adam Smith|John Maynard Keynes|David Ricardo|Karl Marx
7|Comment appelle-t-on un marché dominé par quelques vendeurs ?|Un oligopole|Un monopole|Un monopsone|Une coopérative
7|Où siège la Cour internationale de Justice ?|La Haye|Genève|Strasbourg|Vienne
8|Que mesure le coefficient de Gini ?|Les inégalités de revenus|Le chômage|L'inflation|La dette publique
8|Quel sociologue a étudié « Le Suicide » en 1897 ?|Émile Durkheim|Max Weber|Pierre Bourdieu|Gabriel Tarde
9|Quelle courbe relie inflation et chômage ?|La courbe de Phillips|La courbe de Laffer|La courbe de Lorenz|La courbe d'Engel
9|Qui a formulé la théorie de l'avantage comparatif ?|David Ricardo|Jean-Baptiste Say|Milton Friedman|Joseph Schumpeter
10|Qui a popularisé l'expression « destruction créatrice » ?|Joseph Schumpeter|Friedrich Hayek|Thorstein Veblen|Léon Walras
10|Comment appelle-t-on un bien dont la demande augmente quand son prix monte, faute d'alternative ?|Un bien de Giffen|Un bien public|Un bien normal|Un bien complémentaire
`);

if (typeof module !== "undefined") { module.exports = { FAITS, paires, nombres, dates, qcm }; require("./faits2.js"); }
