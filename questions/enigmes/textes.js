// Énigmes écrites. Une ligne : énoncé | réponses acceptées, séparées par « ; » (« # » : un nombre) | indice | explication, facultative.
// « Que suis-je ? » est ajouté quand l'énoncé ne pose pas de question.
const DEVINETTES = `
Je m'ouvre quand il pleut et je me ferme quand il fait beau.|un parapluie|On m'oublie souvent dans le train.
J'ai une trompe sans être un moustique, et des défenses sans être au tribunal.|un éléphant|Je suis le plus gros animal terrestre.
Je porte ma maison sur le dos et je laisse une trace brillante.|un escargot|Je sors après la pluie.
J'ai huit pattes et je fabrique mon piège moi-même.|une araignée|Ma toile brille avec la rosée.
Je dors toute la journée la tête en bas.|une chauve-souris|Je vole la nuit.
Je suis habillé en noir et blanc, je ne vole pas et je vis sur la glace.|un manchot;un pingouin|J'ai l'air de porter un smoking.
J'ai une poche sur le ventre et j'avance par bonds.|un kangourou|Je vis en Australie.
Je change de couleur sans jamais rougir de honte.|un caméléon|Je suis un lézard aux yeux qui tournent.
Je suis le seul à me lever avant tout le monde pour réveiller la ferme.|un coq|Je chante au lever du soleil.
Je fais du miel sans être cuisinière.|une abeille|Je vis dans une ruche.
Je commence ma vie en rampant et je la finis en volant.|un papillon;une chenille|Entre les deux, je dors dans un cocon.
Je suis rayé, mais je ne suis ni un pyjama ni un tigre.|un zèbre|Je ressemble à un cheval.
J'ai le plus long cou de la savane.|une girafe|Je mange les feuilles tout en haut des arbres.
Je suis lent, j'ai une carapace et j'ai battu le lièvre.|une tortue|La Fontaine a raconté ma course.
J'ai des bois sur la tête, mais je ne suis pas menuisier.|un cerf;un renne;un élan|Je perds mes bois chaque année.
J'aboie, mais je ne mords que rarement, et on m'appelle le meilleur ami de l'homme.|un chien|Je remue la queue quand je suis content.
Je retombe toujours sur mes pattes et je déteste l'eau.|un chat|On me prête sept ou neuf vies.
J'ai des plumes, je me regarde beaucoup et je fais la roue sans vélo.|un paon|Ma queue est pleine d'yeux.
J'ai des piquants, mais je ne suis pas un cactus. Je me roule en boule quand j'ai peur.|un hérisson|Je traverse les jardins la nuit.
J'ai huit bras et trois cœurs, et je crache de l'encre sans être écrivain.|une pieuvre;un poulpe|Je vis au fond de la mer.
Je suis l'animal le plus bavard, et pourtant je ne comprends rien à ce que je dis.|un perroquet|Les pirates me portent sur l'épaule.
Je construis des barrages sans être ingénieur.|un castor|Mes dents coupent les arbres.
Je passe l'hiver à dormir et j'adore le miel.|un ours|On me donne en peluche aux enfants.
Je suis tout petit, mais je peux porter bien plus lourd que moi, et je marche en file.|une fourmi|La cigale m'a demandé à manger.
Je chante tout l'été et je n'ai rien prévu pour l'hiver.|une cigale|On m'entend dans le Midi.
Je suis blanc, je saute les barrières et on me compte la nuit.|un mouton|Ma laine tient chaud.
J'ai une bosse ou deux, et je peux marcher des jours sans boire.|un chameau;un dromadaire|Je vis dans le désert.
Je pince et je marche de travers sans avoir bu.|un crabe|On me trouve sur la plage à marée basse.
On me presse pour me boire et on me pèle pour me manger.|une orange;un agrume;une clémentine;une mandarine|J'ai donné mon nom à une couleur.
Je suis verte dehors, rouge dedans, avec des pépins noirs.|une pastèque|Je suis pleine d'eau et on me mange l'été.
Je fais pleurer ceux qui me coupent, et pourtant je ne suis pas triste.|un oignon|J'ai plusieurs peaux.
J'éloigne les vampires, et parfois aussi les amis.|ail|On me mange en gousses.
Je suis courbée et jaune, et les singes m'adorent.|une banane|Ma peau fait glisser.
Je suis un fruit, mais tout le monde me range avec les légumes et me met en sauce sur les pâtes.|une tomate|Je suis rouge.
On m'évide en octobre pour me faire un visage qui fait peur.|une citrouille;un potiron;une courge|Je suis devenue le carrosse de Cendrillon.
On me fait sauter, mais je ne suis pas une bombe. On me mange au sucre ou au chocolat.|une crêpe|On me fête à la Chandeleur.
Je suis plein de trous et je viens de Suisse.|le gruyère;l'emmental;un fromage;un gruyère|Les souris de dessins animés m'adorent.
J'entre dure dans l'eau bouillante et j'en ressors molle.|une pâte;des pâtes;les pâtes;un spaghetti;des spaghettis;une nouille;des nouilles;un macaroni|Je suis italienne.
Plus on me laisse dans l'eau bouillante, plus je deviens dur.|un œuf|Trois minutes suffisent pour me manger avec des mouillettes.
Je suis longue, dorée, croustillante et je voyage sous le bras.|une baguette|On m'achète tous les matins.
Je suis noir le matin dans la tasse et on m'accuse d'empêcher de dormir.|le café|On me moud en grains.
Je saute dans la casserole et on me mange au cinéma.|le pop-corn;du pop-corn;pop corn;le maïs|Avant, j'étais un grain de maïs.
On me lèche en été et je coule si on m'oublie.|une glace;un sorbet;une crème glacée|Je me tiens dans un cornet.
Je suis brun, noir, au lait ou blanc, et on me cache en forme d'œufs.|le chocolat|Je viens du cacao.
Je suis blanc et je donne du goût, mais trop de moi gâche le plat.|le sel|On me trouve dans la mer.
Blanc comme neige, je fonds dans le café.|le sucre|On me trouve en morceaux.
Je suis fait de lait et de temps, et plus je vieillis, plus je sens.|un fromage|Je précède le dessert.
On me souffle une fois par an, et j'ajoute une sœur chaque année.|une bougie;des bougies|On me trouve sur un gâteau.
Je m'allume dans le noir et je m'éteins d'un doigt, au plafond du salon.|une lampe;une ampoule;la lumière;un lustre|Edison m'a rendue célèbre.
J'ai un bouton, je sonne, mais je ne suis pas un téléphone. On me trouve près de la porte.|une sonnette|Le facteur appuie dessus.
J'ai des chiffres et je montre ce que vous pesez, sans jamais mentir pour vous faire plaisir.|une balance;un pèse-personne|On me monte dessus dans la salle de bains.
Je garde tout au froid et une petite lumière s'allume quand on m'ouvre.|un réfrigérateur;un frigo;un frigidaire|On me trouve dans la cuisine.
Je tourne et je secoue, j'entre avec du sale et je rends du propre.|une machine à laver;un lave-linge;machine à laver;lave linge|J'avale parfois une chaussette.
J'avale la poussière et je fais beaucoup de bruit.|un aspirateur|Je fais fuir le chat.
Je lave les dents sans jamais les user.|une brosse à dents;le dentifrice;brosse à dents|On me prend matin et soir.
Je mousse, je glisse des mains et je rapetisse à chaque lavage.|un savon;le savon|On m'utilise avec de l'eau.
On me déroule feuille par feuille dans la plus petite pièce de la maison.|le papier toilette;papier toilette;papier hygiénique;le PQ|On me cherche quand il est trop tard.
Je fais tenir ensemble ce qui est cassé, et on me trouve en tube ou en bâton.|la colle;une colle|Les écoliers m'utilisent.
J'ai une mine mais je ne travaille pas sous terre.|un crayon|On me taille.
J'ai deux lames qui se croisent, et deux trous pour les doigts.|des ciseaux;une paire de ciseaux;un ciseau|Le coiffeur ne peut pas travailler sans moi.
Je porte des livres à l'école et je pèse lourd sur le dos.|un cartable;un sac à dos;un sac|On m'achète à la rentrée.
Je trace des ronds avec une pointe et une mine.|un compas|On m'utilise en géométrie.
Je suis droite, graduée, et je mesure souvent vingt ou trente centimètres.|une règle|On me trouve dans la trousse.
Je contiens tous les mots, rangés dans l'ordre, mais je ne raconte aucune histoire.|un dictionnaire;un dico|On m'ouvre pour vérifier une orthographe.
J'ai une première et une dernière page, et j'arrive chaque matin avec des nouvelles.|un journal;le journal|On me lit au petit déjeuner.
J'ai des mois, des semaines et des jours, et je ne sers plus à rien au bout d'un an.|un calendrier;un agenda|On me change en janvier.
Je coule toujours vers le bas, dans un verre qui se retourne.|le sable;un sablier|Je mesure le temps.
J'indique toujours le nord et je n'ai pourtant jamais voyagé seule.|une boussole|Les explorateurs m'emportent.
On me lance et je reviens tout seul.|un boomerang|Je viens d'Australie.
Je monte et je descends au bout d'une ficelle.|un yo-yo;yoyo;un cerf-volant|Je tiens dans la main.
Je vole au bout d'un fil et j'ai besoin de vent.|un cerf-volant;cerf volant|On me voit à la plage.
J'ai soixante-quatre cases et je vois mourir des rois.|un échiquier;un jeu d'échecs|On joue sur moi avec les blancs ou les noirs.
J'ai six faces et vingt et un points.|un dé|On me lance.
J'ai des rois, des dames et des cœurs, mais je ne suis pas un château.|un jeu de cartes;les cartes;un paquet de cartes|On me bat avant de jouer.
Plus on me tire, plus je m'allonge, et je reviens si on me lâche.|un élastique|Je tiens les cheveux.
J'ai deux roues, un guidon, et je tiens debout seulement si j'avance.|un vélo;une bicyclette|On me voit au Tour de France.
Je roule sur des rails et je fais « tchou tchou ».|un train;une locomotive|On me prend à la gare.
Je suis jaune, je vis sous l'eau et les Beatles m'ont chanté.|un sous-marin;sous marin jaune|J'ai un périscope.
Je vole avec des ailes qui ne battent pas.|un avion;un planeur|Mon conducteur est un pilote.
Je tourne au-dessus de vous et je peux rester immobile en l'air.|un hélicoptère;un drone|Mes pales font beaucoup de bruit.
J'ai trois yeux de couleurs différentes et tout le monde m'obéit dans la rue.|un feu tricolore;un feu rouge;un feu de circulation;un feu|Vert, orange, rouge.
Je monte et je descends toute la journée sans jamais sortir de l'immeuble.|un ascenseur|J'ai des boutons numérotés.
Tout le monde me traverse, et je ne fais jamais mal : je suis en bandes blanches.|un passage piéton;un passage clouté;passage piétons|On me trouve par terre, dans la rue.
Je suis en or ou en argent et je scelle les mariages.|une alliance;une bague;un anneau|On me porte à l'annulaire.
On me met autour du cou en hiver, mais je ne suis pas un collier.|une écharpe;un foulard;un cache-nez|On me tricote.
Nous sommes toujours par deux, et l'une de nous disparaît souvent au lavage.|des chaussettes;les chaussettes;une chaussette|On nous enfile avant les chaussures.
J'ai une langue mais je ne parle pas, et des lacets mais je ne suis pas une route.|une chaussure;une basket;des chaussures|On m'enlève en rentrant.
Je tiens le pantalon et j'ai des trous.|une ceinture|J'ai une boucle.
Je cache les yeux et je ne sors que quand il fait beau.|des lunettes de soleil;lunettes de soleil|Les stars me portent partout.
On me porte à la tête quand on règne.|une couronne|Je suis en or.
Je suis sur la tête du cycliste et du motard, et je peux leur sauver la vie.|un casque|Je suis obligatoire à moto.
Je suis blanche, longue, et on ne me porte en général qu'une fois.|une robe de mariée;robe de mariage|On me voit à l'église ou à la mairie.
Je pends au cou des hommes et je ne sers à rien.|une cravate|On me noue.
J'ai mille lumières la nuit et personne ne peut me compter.|le ciel;les étoiles;un ciel étoilé|Levez la tête.
Je suis parfois pleine sans avoir mangé, et parfois nouvelle sans être jeune.|la lune|Je change de forme chaque mois.
J'apparais quand la pluie et le soleil se rencontrent.|un arc-en-ciel;arc en ciel|J'ai sept couleurs.
On me voit avant de m'entendre, et je fais peur aux chiens.|un éclair;la foudre;un orage|Je tombe du ciel.
On m'entend après avoir vu ma sœur, et je gronde sans être fâché.|le tonnerre|Je suis le bruit de l'orage.
Je suis dure en hiver, liquide au printemps et vapeur sur le feu.|l'eau|On en boit tous les jours.
Je pends du toit en hiver, la pointe en bas.|une stalactite;un glaçon;stalactite de glace|Je goutte quand il fait plus doux.
Je suis blanc, j'ai une carotte pour nez et je crains le soleil.|un bonhomme de neige|Les enfants me fabriquent.
Je crache du feu sans être un dragon.|un volcan|Le Vésuve est l'un de nous.
Je couvre tout le matin et je cache la route aux conducteurs.|le brouillard;la brume|On ne voit pas à dix mètres.
Je recouvre l'herbe de perles au petit matin.|la rosée|Je disparais au soleil.
Je monte et je descends deux fois par jour, et la lune me commande.|la marée;la mer|On me voit au bord de l'océan.
J'ai des vagues et du sel, mais je ne suis pas une coiffure.|la mer;l'océan|On s'y baigne en été.
Je suis entourée d'eau de tous les côtés.|une île|On y rêve d'un trésor.
Je tombe d'une falaise sans jamais me blesser.|une cascade;une chute d'eau;une chute|Je suis faite d'eau.
Je suis pleine de sable, je n'ai pas de mer et il y fait très chaud.|le désert;un désert;le Sahara|On y croise des chameaux.
J'ai des feuilles, mais on ne peut pas me lire. Je les perds en automne.|un arbre|Les oiseaux y font leur nid.
J'ai des épines, mais tout le monde m'offre par amour.|une rose|Je suis la reine des fleurs.
Je me tourne toujours vers celui dont je porte le nom.|un tournesol|On fait de l'huile avec mes graines.
On m'effeuille pour savoir si l'on est aimé.|une marguerite;une pâquerette|« Un peu, beaucoup, passionnément… »
Quatre de mes feuilles portent chance, mais on m'en trouve presque toujours trois.|un trèfle|Je suis l'emblème de l'Irlande.
On me vend le premier mai, avec mes clochettes blanches.|le muguet|Je suis censé porter bonheur.
On me souffle et mes graines s'envolent comme des parachutes.|un pissenlit;une fleur de pissenlit|On me mange aussi en salade.
Je pique, je ne bois presque jamais et je vis au soleil.|un cactus|On me voit dans les westerns.
On me décore une fois par an, et on me jette en janvier.|un sapin;sapin de Noël;un arbre de Noël|Les cadeaux sont à mes pieds.
Nous sommes dix, et vous nous utilisez pour compter.|les doigts;des doigts|Regardez vos mains.
Je bats sans être méchant, jour et nuit, et tout s'arrête quand je m'arrête.|le cœur;un cœur|Je suis dans la poitrine.
On me coupe régulièrement et je ne crie jamais, car je repousse.|les cheveux;un cheveu;les ongles;des cheveux;un ongle;la barbe;le gazon;l'herbe|Un professionnel s'en occupe souvent.
Je suis au milieu de la figure et je coule quand il fait froid.|le nez|Les lunettes se posent sur moi.
Je tombe chez les enfants et la petite souris m'emporte.|une dent;une dent de lait;dent de lait|On me cache sous l'oreiller.
Je sors quand on est très triste, et parfois quand on rit trop.|une larme;des larmes;les larmes|Je suis salée.
Je peux être fou et contagieux, et je découvre les dents.|le rire;un fou rire;le sourire|On me provoque avec une bonne blague.
On me fait quand on a sommeil, et les autres m'imitent aussitôt.|un bâillement;bâiller|Rien que d'y penser, on ouvre la bouche.
Je passe quand on a peur, quand on retient sa respiration ou quand on boit à l'envers.|le hoquet|Je fais « hic ».
Je suis unique au bout de chacun de vos doigts, et je trahis les voleurs.|une empreinte;une empreinte digitale;les empreintes digitales|La police me relève.
Je travaille quand vous dormez, et vous m'oubliez au réveil.|un rêve;un cauchemar;les rêves|Je raconte des histoires impossibles.
On me fête chaque année, et chaque année je suis plus grand d'un.|un anniversaire;l'anniversaire;l'âge;mon âge|Il y a un gâteau.
Je suis une personne qu'on ne choisit pas à la naissance, mais qui partage vos parents.|un frère;une sœur;un frère ou une sœur;le frère;la sœur|On se dispute souvent avec moi.
Plus on me partage, plus je grandis.|le bonheur;la joie;l'amour;le savoir;la connaissance|On me souhaite au Nouvel An.
On me perd sans me voir et on ne me retrouve jamais.|le temps;du temps|Je passe trop vite en vacances.
On me fait sans le vouloir, on m'avoue difficilement, et on apprend grâce à moi.|une erreur;une faute;une bêtise|Je suis humaine.
On me cherche quand je suis perdu et on me perd quand on s'énerve.|le calme;le sang-froid;la patience|Respirez profondément.
Je ne coûte rien, je réchauffe et je se donne des deux bras.|un câlin;une étreinte;une accolade|Les enfants me réclament le soir.
Je peux être blanc ou gros, et je sors de la bouche de ceux qui ont quelque chose à cacher.|un mensonge|Je fais pousser le nez de Pinocchio.
Je suis connu de tous et pourtant personne ne m'a jamais rencontré ; j'ai une barbe blanche et un traîneau.|le Père Noël;père Noël|Je travaille une nuit par an.
Je suis petite, j'ai des ailes et une baguette.|une fée;la fée clochette|Je réalise les vœux.
Je voyage sur un balai et je prépare des potions.|une sorcière|J'ai un chapeau pointu et un chat noir.
Je suis blanc, je passe à travers les murs et je fais « hou ».|un fantôme|Je hante les châteaux.
Je n'ai pas de reflet, je dors dans un cercueil et je crains le soleil.|un vampire;Dracula|J'ai de longues canines.
Je suis un cheval avec quelque chose de plus au milieu du front.|une licorne|Personne ne m'a jamais vue en vrai.
Je vis dans une lampe et j'accorde trois vœux.|un génie;le génie|Aladin m'a libéré.
J'ai un œil caché, un perroquet et une jambe de bois.|un pirate|Je cherche un trésor.
Je me suis endormie pour cent ans, et un prince m'a réveillée d'un baiser.|la Belle au bois dormant;belle au bois dormant|Un fuseau m'a piquée.
J'ai perdu une chaussure en courant, à minuit.|Cendrillon|Mon carrosse est redevenu citrouille.
Mon nez s'allonge quand je mens.|Pinocchio|Je suis en bois.
J'ai une cape rouge et je rends visite à ma grand-mère.|le Petit Chaperon rouge;petit chaperon rouge;le chaperon rouge|Un loup m'attend.
Je plaide, je porte une robe, mais je ne vais pas au bal.|un avocat;une avocate|On me trouve au tribunal.
Je porte une toque et je crie dans la cuisine.|un cuisinier;un chef;un chef cuisinier;un cuistot|Je dirige la brigade.
Je réveille les morts de faim dès l'aube, les mains dans la farine.|un boulanger;le boulanger;un pâtissier|Je pétris.
Je vous regarde dans la bouche et on a peur de ma roulette.|un dentiste;le dentiste|Il faut me voir deux fois par an.
Je coupe toute la journée et mes clients repartent plus légers de la tête.|un coiffeur;une coiffeuse;le coiffeur|Je parle du temps qu'il fait.
Je connais toutes les adresses et tous les chiens du quartier.|le facteur;un facteur;une factrice|Je distribue le courrier.
Je suis payé pour faire rire, avec un nez rouge.|un clown;le clown|Je travaille sous un chapiteau.
Je dors dans la caserne et je descends par une barre.|un pompier;le pompier|Mon camion est rouge.
Je flotte dans l'espace et je n'ai pas le vertige.|un astronaute;un cosmonaute;un spationaute|Thomas Pesquet fait ce métier.
Je siffle, je cours et je sors des cartons, mais personne ne m'applaudit.|un arbitre;l'arbitre|Je suis au milieu du match.
J'ai six cordes, mais je n'ai jamais attaché personne.|une guitare|On me gratte autour du feu.
On me frappe et tout le monde danse.|un tambour;une batterie;un djembé|Je donne le rythme.
Je suis fait de lignes, mais je parle avec des notes.|une partition;une portée|Le chef d'orchestre me lit.
Je chante sans bouche, dans la voiture et la cuisine.|une radio;la radio;un poste de radio|On change ma station.
Je suis éteinte quand vous travaillez et tout le monde me regarde le soir.|la télévision;une télévision;la télé;une télé|J'ai une télécommande.
J'ai une souris, mais je n'ai pas peur des chats.|un ordinateur|J'ai aussi un clavier.
Je vous suis dans la poche, je sonne, et vous me regardez plus de cent fois par jour.|un téléphone;un portable;un smartphone;un téléphone portable|Il faut me recharger.
On navigue sur moi sans bateau, d'un bout à l'autre de la planète.|Internet;le web;la toile;le net|Il faut une connexion.
Vous devez me garder secret, et vous m'oubliez dès que vous en avez besoin.|un mot de passe;un code;le mot de passe;un code secret|On me tape sur un clavier.
Je prends tout le monde, mais je ne garde que l'image.|un appareil photo;une photo;une caméra;un photographe|Dites « ouistiti ».
On fait la queue pour me voir dans le noir, et il est interdit d'y parler.|un film;le cinéma|On mange du pop-corn devant moi.
Grâce à moi, on voit à travers les murs.|une fenêtre;une vitre|Il y a souvent des rideaux devant moi.
J'ai une poignée et des gonds, et je claque dans les courants d'air.|une porte|On frappe avant d'entrer.
On m'accroche à l'entrée, et tout le monde s'essuie les pieds sur moi.|un paillasson;un tapis|Il est parfois écrit « Bienvenue » sur moi.
Je suis le plus haut de la maison et je reçois toute la pluie.|le toit;un toit|Les tuiles me recouvrent.
On me trouve sous la maison, et le vin y dort.|une cave;la cave|Il y fait frais et sombre.
J'ai des barreaux, mais je ne suis pas une prison. On m'appuie contre un mur.|une échelle|Passer dessous porte malheur, dit-on.
On me remplit d'eau chaude et on me glisse au fond du lit.|une bouillotte|Je suis en caoutchouc.
Je suis sous votre tête un tiers de votre vie.|un oreiller;un traversin|On se bat avec moi dans les dortoirs.
J'accueille les bébés et je me balance.|un berceau|On y chante doucement.
J'ai un dos, des bras et des pieds, mais je ne suis pas quelqu'un.|un fauteuil;une chaise|On s'installe sur moi devant la télé.
J'ai des tiroirs et je garde vos chaussettes.|une commode;une armoire|On me trouve dans la chambre.
Je suis trouée et je ne garde jamais l'eau : je ne garde que les pâtes.|une passoire|On me pose dans l'évier.
Je suis en métal, j'ai un long bras et je sers la soupe.|une louche|Je suis une très grosse cuillère.
J'enlève les bouchons et j'ai la queue du cochon.|un tire-bouchon;tire bouchon|On m'invite à l'apéritif.
Je siffle quand l'eau bout.|une bouilloire;une cocotte-minute;cocotte minute|On m'utilise pour le thé.
Je suis le seul récipient qu'on remplit de monnaie et qu'on casse pour le vider.|une tirelire;un cochon tirelire|J'ai souvent la forme d'un cochon.
J'ai une face et une pile, mais pas de visage.|une pièce;une pièce de monnaie;une monnaie|On me lance pour décider.
Je suis un cadeau que l'on ouvre jour après jour en décembre.|un calendrier de l'avent;calendrier de l'avent|J'ai vingt-quatre portes.
On me tire à deux et je cache une figurine : celui qui me trouve devient roi.|une fève;la galette;la galette des rois|On me cherche en janvier.
Je pars à toute vitesse, j'éclate en mille couleurs et je laisse de la fumée.|un feu d'artifice;feu d'artifice;une fusée|On me tire le 14 juillet.
On me gonfle, on m'attache, et j'éclate si on me pique.|un ballon;un ballon de baudruche|On m'accroche aux fêtes d'enfants.
On me jette sur les mariés et les pigeons me mangent.|du riz;le riz|On me cuit aussi dans l'eau.
On me coupe en quatre quand on cherche la complication, et on me trouve parfois dans la soupe.|un cheveu;les cheveux|Je pousse sur la tête.
Je peux être de poule sans venir de la ferme : je viens du froid ou de la peur.|la chair de poule;chair de poule|Les poils se dressent.
Je suis dans le pain et dans le ciel, mais pas dans l'eau.|la lettre i;i|Regardez comment les mots s'écrivent.
Je suis au début de tout, à la fin du mot « nuit », et deux fois dans « tarte ».|la lettre t;t|Regardez les lettres.
Je suis au milieu de Paris sans être un monument.|la lettre r;r|Regardez comment le mot s'écrit.
Je suis une fois dans « lune », jamais dans « soleil » et deux fois dans « nain ».|la lettre n;n|Comptez les lettres.
Je suis à la fin de la vie, au début de l'éternité et au bout du monde.|la lettre e;e|Regardez les lettres.
Quel mot commence par « e », finit par « e », et ne contient qu'une lettre ?|une enveloppe|Il voyage par la poste.
Quelle question peut-on poser la nuit sans jamais recevoir un « oui » sincère ?|dors-tu;tu dors;dormez-vous;est-ce que tu dors;est-ce que vous dormez;vous dormez|On la pose à voix basse.
Qu'est-ce qui monte et ne redescend jamais ?|l'âge;mon âge;notre âge;votre âge|On le fête.
Qu'est-ce qui est à moitié plein pour l'optimiste et à moitié vide pour le pessimiste ?|un verre;le verre|On trinque avec.
Qu'est-ce qui fait le tour de la maison sans bouger ?|une clôture;un mur;une barrière;une haie;la clôture;les murs;une palissade|Elle empêche le chien de sortir.
Qu'est-ce qui a quatre roues et des mouches ?|un camion poubelle;un camion-benne;un camion de poubelles;camion à ordures|Il passe tôt le matin.
Qu'est-ce qui s'allonge et raccourcit en même temps ?|la vie;une vie;ma vie|Chaque jour lui en ajoute un, et lui en retire un.
Quel chiffre devient plus grand quand on lui met la tête en bas ?|#6|Il gagne trois en se retournant.
Qui a un marteau, une robe et n'est ni bricoleur ni mariée ?|un juge;le juge|Il rend la justice.
Qui rase vingt personnes par jour et garde pourtant sa barbe ?|un barbier;le barbier;un coiffeur|Il manie la lame.
Qui passe ses nuits à compter les moutons sans être berger ?|un insomniaque;une insomniaque;quelqu'un qui ne dort pas|Il a les yeux cernés.
Qui tombe du ciel et se fait applaudir ?|un parachutiste;le parachutiste|Il tire sur une poignée.
Quelle ville française peut-on boire ?|Vittel;Évian;Vichy;Volvic;Contrexéville;Bordeaux;Cognac;Cahors;Chablis|Plusieurs réponses sont acceptées, avec ou sans alcool.
Quel est le comble pour un électricien ?|ne pas être au courant;pas au courant|C'est ce qu'on dit de celui qui ignore une nouvelle.
Quel est le comble pour un jardinier ?|raconter des salades;salades;se planter|C'est ce que fait un menteur.
Quel est le comble pour un boulanger ?|être dans le pétrin;pétrin|C'est avoir des ennuis.
Quel est le comble pour un plongeur ?|toucher le fond;le fond|On le dit quand tout va très mal.
Quel est le comble pour un dentiste ?|avoir une dent contre quelqu'un;une dent contre quelqu'un;une dent|C'est en vouloir à quelqu'un.
Quel est le comble pour un facteur ?|manquer d'adresse;ne pas avoir d'adresse;adresse|C'est être maladroit.
Je suis à la mer ce que la rue est à la ville : je guide ceux qui passent dans le noir.|un phare|J'éclaire en tournant.
J'ai des trous partout, et pourtant c'est moi qui attrape les poissons.|un filet;un filet de pêche|Le pêcheur me jette à l'eau.
Je suis tendu à l'arbre pour la sieste.|un hamac|Je me balance entre deux troncs.
J'ai une fermeture éclair et on dort en moi à la belle étoile.|un sac de couchage;un duvet;sac de couchage|Les campeurs m'emportent.
On me plante avec des piquets et on y dort, sans que je pousse jamais.|une tente|On me trouve au camping.
Je suis au milieu du camp et on y fait griller des guimauves.|un feu de camp;un feu;le feu de camp|On chante autour de moi.
Les vacanciers qui m'oublient au fond du sac rentrent tout rouges.|la crème solaire;crème solaire|J'ai un indice.
Je suis construit au bord de l'eau et détruit par la première grosse vague.|un château de sable;château de sable|On m'élève avec un seau et une pelle.
On me ramasse sur la plage et on entend la mer dans mon oreille.|un coquillage|Un petit animal a vécu en moi.
Je suis plate, je saute sur l'eau si l'on me lance bien, et je coule sinon.|un galet;une pierre;un caillou;un ricochet;une pierre plate|On fait des ricochets avec moi.
Je suis le roi de la savane et je laisse ma femme chasser.|un lion;le lion|J'ai une crinière.
Je suis le plus gros animal du monde et je mange de minuscules crevettes.|une baleine;la baleine bleue;baleine bleue|Je respire hors de l'eau.
Je suis noire et blanche, et on m'accuse de voler les bijoux.|une pie|Je suis aussi très bavarde.
Je reviens au printemps, et on dit qu'une seule de mes semblables ne le fait pas.|une hirondelle|Je niche sous les toits.
J'ai de grands yeux ronds, je tourne la tête presque en entier et je fais « hou hou ».|une chouette;un hibou|Je chasse la nuit.
Je porte bébé dans mon bec, dit-on, et je niche en Alsace.|une cigogne|J'ai de longues pattes.
Je suis rose et je dors sur une patte.|un flamant rose;flamant;un flamant|Je vis en Camargue.
Je suis rouge à points noirs et on fait un vœu quand je m'envole.|une coccinelle|On m'appelle la bête à bon Dieu.
Je brille dans l'herbe les nuits d'été sans pile ni prise.|une luciole;un ver luisant;ver luisant|Je suis un insecte.
Je bourdonne à votre oreille juste quand la lumière est éteinte.|un moustique|Je laisse un bouton.
Je dors dans le grenier, je mange du fromage et je fais crier sur les chaises.|une souris;un rat|Le chat me court après.
Je suis le cousin de l'homme et j'adore grimper aux arbres.|un singe;un chimpanzé;un gorille|J'aime les bananes.
Je suis blanc en hiver, brun en été, et je cours bien plus vite que la tortue.|un lièvre;un lapin|J'ai de grandes oreilles.
Je suis rusé, roux, et j'ai volé le fromage du corbeau.|un renard;le renard|J'ai une belle queue touffue.
Je hurle à la lune et j'ai soufflé la maison des trois petits cochons.|un loup;le loup;le grand méchant loup|Je vis en meute.
Je suis vert, je saute et je coasse, et un baiser fait de moi un prince.|une grenouille;un crapaud|Je vis dans la mare.
Je n'ai pas de pattes et je change de peau.|un serpent|Je siffle.
Je suis roi des mers, j'ai plusieurs rangées de dents et mon aileron fait fuir les baigneurs.|un requin;le requin|Un film célèbre a fait de moi un monstre.
Je porte des enfants sur mon dos sans qu'ils avancent, au rythme de la musique, à la fête foraine.|un cheval de bois;un manège;un carrousel|On attrape le pompon.
Je fais hurler ceux qui paient pour monter sur moi.|les montagnes russes;des montagnes russes;un grand huit;montagnes russes;un manège|J'ai des rails et des loopings.
On me lance pour faire tomber dix copines alignées.|une boule de bowling;la boule de bowling;une boule|J'ai trois trous.
Je suis petite, blanche à bosses, et on me frappe pour me mettre dans un trou.|une balle de golf;balle de golf|On me suit sur un green.
On me saute par-dessus à deux bouts, dans la cour de récréation.|une corde;une corde à sauter;corde à sauter|Je tourne de plus en plus vite.
Tous veulent me toucher, mais je ne suis qu'au fond des filets : vingt-deux joueurs me courent après.|un ballon;le ballon;un ballon de football|Je suis rond.
Je suis d'or, d'argent ou de bronze, et on me mord sur le podium.|une médaille|On me gagne aux Jeux olympiques.
Je coupe la terre en deux, mais personne ne m'a jamais trébuché dessus.|l'équateur;équateur|Il fait très chaud près de moi.
On m'ouvre la bouche tous les jours, et j'avale des lettres sans savoir lire.|une boîte aux lettres;boîte aux lettres;boîte à lettres|Le facteur me nourrit.
On me signe, on me lit rarement, et j'ai toujours des petites lignes.|un contrat|On me trouve chez le banquier.
On me reçoit sans me demander, et il faut toujours me payer.|une facture;une amende;un impôt;les impôts|J'arrive dans la boîte aux lettres.
On me raconte aux enfants et je commence par « Il était une fois ».|un conte;une histoire;un conte de fées|J'ai des princesses et des ogres.
J'ai des bulles, mais je ne suis pas du champagne. On me lit.|une bande dessinée;une BD;bande dessinée|Tintin y vit.
Suis-je arrivée avant l'œuf ou après lui ? Personne n'est d'accord.|la poule;une poule|Je vis dans la basse-cour.
Je suis vide le matin et pleine le soir, et on me sort une fois par semaine.|une poubelle;la poubelle|Je sens mauvais.
Je suis à la porte de l'hôtel et on m'accroche à la poignée pour dormir tard.|ne pas déranger;un panneau ne pas déranger;une pancarte;la pancarte ne pas déranger|J'ai deux côtés.
Je n'ai qu'une jambe et une tête verte, et les enfants me laissent dans l'assiette.|un brocoli;le brocoli|Je ressemble à un petit arbre.
Je suis vert, rond, et je roule hors de la fourchette.|un petit pois;petit pois;les petits pois|Une princesse m'a senti sous ses matelas.
J'ai un cœur, mais je ne suis pas amoureux ; on m'enlève les feuilles une à une et on les trempe dans la sauce.|un artichaut;artichaut|Mon cœur est le meilleur.
On me cueille en haut de l'échelle et on se fait des boucles d'oreilles avec moi.|une cerise;des cerises|Je suis rouge et j'ai un noyau.
Je suis piquante dehors, sucrée dedans, avec une couronne de feuilles.|un ananas|Je viens des tropiques.
Un ver m'habite, un savant m'a reçue sur la tête, et une sorcière m'a empoisonnée.|une pomme|Newton et Blanche-Neige me connaissent.
On me foule aux pieds pour me boire des années plus tard.|le raisin;du raisin|Je pousse en grappes.
Je suis blonde, brune ou blanche, et j'ai une moustache de mousse.|une bière;la bière|On me sert à la pression.
On me débouche le 31 décembre et mon bouchon saute au plafond.|le champagne;une bouteille de champagne;du champagne|J'ai des bulles.
Je suis triangulaire, on me livre dans une boîte carrée et je suis née à Naples.|une pizza;une part de pizza|J'ai souvent de la mozzarella.
Je suis japonais, froid, et j'ai du poisson sur du riz.|un sushi;des sushis|On me mange avec des baguettes.
Je suis belge selon certains, on me dit pourtant française en anglais, et on me mange avec du ketchup.|une frite;des frites;les frites|Je viens de la pomme de terre.
On me porte quand on a mal au bras, et tout le monde écrit dessus.|un plâtre|Je durcis en séchant.
On me retire d'un coup sec pour avoir moins mal.|un pansement;un sparadrap|Je couvre les petites blessures.
On me met sous le bras ou dans l'oreille quand vous êtes malade.|un thermomètre|Je dis si vous avez de la fièvre.
Je pique, mais c'est pour votre bien.|un vaccin;une piqûre;une seringue|Le médecin me prépare.
`;
const PIEGES = `
Un train électrique roule vers le nord, le vent souffle vers le sud. De quel côté va la fumée ?|nulle part;aucun;il n'y a pas de fumée;pas de fumée;aucune;aucun côté|Relisez les trois premiers mots.|Un train électrique ne fait pas de fumée.
Combien de mois de l'année ont 28 jours ?|#12|Le mot « seulement » n'est pas dans la question.|Tous les mois ont au moins 28 jours.
Qu'est-ce qui pèse le plus lourd : un kilo de plumes ou un kilo de plomb ?|pareil;aucun;aucun des deux;la même chose;le même poids;ni l'un ni l'autre;égal|Relisez les quantités.|Un kilo, c'est un kilo.
Le coq pond un œuf pile au sommet d'un toit pointu. De quel côté tombe-t-il ?|aucun;aucun côté;un coq ne pond pas;nulle part;coq ne pond pas;les coqs ne pondent pas|Pensez à l'animal.|Un coq ne pond pas d'œufs.
Combien de fois peut-on soustraire 5 de 25 ?|#1|Après la première fois, ce n'est plus 25.|Une seule fois : ensuite, on soustrait 5 de 20.
Vous entrez dans une chambre. Sur le lit sont couchés 2 chiens, 4 chats et 5 canards. Combien de pieds touchent le sol, en comptant ceux du lit ?|#6|Les animaux ne sont pas par terre.|Les quatre pieds du lit et vos deux pieds.
Un fermier a 5 tas de foin dans un champ et 4 dans un autre. Il les rassemble. Combien de tas a-t-il ?|#1|Imaginez le résultat.|En les rassemblant, il n'en fait plus qu'un.
Un avion s'écrase juste sur la frontière entre la France et l'Espagne. Où enterre-t-on les survivants ?|nulle part;on ne les enterre pas;on n'enterre pas les survivants;ils sont vivants|Relisez le dernier mot.|On n'enterre pas des survivants.
Combien de gouttes d'eau peut-on verser dans un verre vide ?|#1|Après la première, le verre a changé.|Une seule : ensuite, il n'est plus vide.
Quelle est la couleur du cheval blanc d'Henri IV ?|blanc;blanche|La réponse est dans la question.|Il est blanc, tout simplement.
Un homme sort sous une grosse pluie sans parapluie ni chapeau. Pas un de ses cheveux n'est mouillé. Pourquoi ?|il est chauve;chauve;il n'a pas de cheveux;pas de cheveux|Regardez sa tête.|Il est chauve.
Que fait un kilo de plumes ajouté à un kilo de fer, en kilos ?|#2|Ne vous laissez pas distraire.|1 + 1 = 2.
Quel est le sport préféré des insectes ?|le criquet;criquet;cricket;le cricket|Les Anglais l'adorent.|Le cricket, comme le criquet.
Dix oiseaux sont sur un fil. Un chasseur en abat un. Combien en reste-t-il sur le fil ?|0;zéro;aucun|Pensez au bruit.|Tous les autres s'envolent.
Votre père a trois fils : Riri, Fifi… et comment s'appelle le troisième ?|moi;c'est moi;mon prénom;mon nom|Il s'agit de votre père.|Si vous êtes un garçon, c'est vous.
Si trois jours avant hier c'était lundi, quel jour sommes-nous aujourd'hui ?|vendredi|Avancez pas à pas.|Hier était jeudi, trois jours après lundi. Nous sommes vendredi.
Un marchand vend une poule et demie pour un euro et demi. Combien d'euros coûtent six poules ?|#6|Combien pour une seule poule ?|Une poule et demie coûte 1,50 €, donc une poule coûte 1 €.
Une poule et demie pond un œuf et demi en un jour et demi. Combien d'œufs une poule pond-elle en trois jours ?|#2|Combien une seule poule pond-elle en un jour et demi ?|Une poule pond un œuf en un jour et demi, donc deux en trois jours.
Combien font la moitié de deux plus deux ?|#3|Dans quel ordre calcule-t-on ?|La moitié de deux, c'est un. Plus deux, cela fait trois.
Divisez 30 par un demi, puis ajoutez 10. Combien obtenez-vous ?|#70|Diviser par un demi, ce n'est pas diviser par deux.|30 ÷ ½ = 60, plus 10 font 70.
Un magasin offre 50 % de remise, puis encore 50 % sur le nouveau prix. Quel pourcentage de remise avez-vous en tout ?|#75|Partez de 100 €.|100 € deviennent 50 €, puis 25 €. La remise est de 75 %.
Vous vous couchez à 20 h et vous réglez votre vieux réveil à aiguilles sur 9 h. Combien d'heures dormez-vous avant qu'il sonne ?|#1|Un réveil à aiguilles ne connaît pas le matin et le soir.|Il sonne dès 21 h.
Quatre grenouilles sont sur un nénuphar. Trois décident de sauter. Combien en reste-t-il ?|#4|Décider n'est pas faire.|Elles ont décidé de sauter, mais n'ont pas encore sauté.
Quel nombre donne le même résultat qu'on lui ajoute 2 ou qu'on le multiplie par 2 ?|#2|Essayez les plus petits.|2 + 2 = 2 × 2 = 4.
La somme de trois nombres égale leur produit. Ce sont trois nombres entiers différents et positifs. Quel est le plus grand ?|#3|Ils sont tout petits.|1 + 2 + 3 = 1 × 2 × 3 = 6.
Un homme a deux pièces qui font 30 centimes en tout. L'une n'est pas une pièce de 10. Quelles sont les valeurs, de la plus petite à la plus grande ?|10 et 20;dix et vingt;10 20;une de 10 et une de 20;10 centimes et 20 centimes|L'une ne l'est pas, mais l'autre ?|L'une est de 20, l'autre est bien de 10.
Un livre a 100 pages numérotées de 1 à 100. Combien de feuilles de papier contient-il ?|#50|Une feuille a deux côtés.|Deux pages par feuille : 50 feuilles.
J'achète un cheval 600 €, je le vends 700 €, je le rachète 800 € et le revends 900 €. Combien d'euros ai-je gagnés ?|#200|Traitez deux affaires séparées.|Deux ventes, chacune avec 100 € de bénéfice.
Un sac et un stylo coûtent 11 €. Le sac coûte 10 € de plus que le stylo. Combien de centimes coûte le stylo ?|#50|Ce n'est pas 1 €.|0,50 € et 10,50 € font 11 €, avec 10 € d'écart.
Il y a trois pommes et vous en prenez deux. Combien de pommes avez-vous ?|#2|Ce n'est pas ce qu'il reste sur la table.|Vous avez celles que vous avez prises.
Un poisson pèse 10 kilos plus la moitié de son poids. Combien de kilos pèse-t-il ?|#20|Dix kilos, c'est donc quelle part du poisson ?|10 kilos sont l'autre moitié. Il pèse 20 kilos.
Si un médecin soigne un malade en une heure, combien d'heures faut-il à trois médecins pour soigner ensemble trois malades, chacun le sien ?|#1|Ils travaillent en même temps.|Chacun soigne son malade pendant la même heure.
Un tapis roulant avance à 4 km/h et vous marchez dessus à 4 km/h en sens inverse. Au bout d'une heure, de combien de kilomètres avez-vous avancé dans le couloir ?|0;zéro;aucun|Vous restez au même endroit.|Les deux vitesses s'annulent.
Deux pères et deux fils pêchent trois poissons. Chacun rentre avec un poisson entier. Combien sont-ils ?|#3|Une même personne peut être père et fils.|Le grand-père, le père et le fils.
Dans une famille, chaque garçon a une sœur. Il y a cinq garçons. Combien y a-t-il d'enfants au minimum ?|#6|Ils peuvent avoir la même sœur.|Cinq garçons et une seule sœur.
Une femme a sept enfants, dont la moitié sont des garçons. Comment est-ce possible ?|tous des garçons;ce sont tous des garçons;les autres aussi;l'autre moitié aussi;sept garçons;tous sont des garçons|Et l'autre moitié ?|L'autre moitié aussi : ce sont sept garçons.
Un bus part vide. Au 1er arrêt, 5 montent. Au 2e, 3 montent et 2 descendent. Au 3e, 4 montent et 1 descend. Combien le bus a-t-il fait d'arrêts ?|#3|Relisez la dernière phrase.|Trois arrêts. Le nombre de passagers était un leurre.
Vous conduisez un bus de 42 places. 10 personnes montent, 3 descendent. Quel est l'âge du conducteur ?|mon âge;le mien;c'est mon âge;mon age|Relisez le premier mot.|C'est vous qui conduisez : c'est votre âge.
Huit hommes ont bâti un mur en 10 heures. Combien d'heures faut-il à 4 hommes pour bâtir ce même mur ?|0;zéro;aucune|Relisez le début.|Le mur est déjà bâti.
Combien de mètres cubes de terre y a-t-il dans un trou de 2 m sur 3 m sur 1 m ?|0;zéro;aucun|Que contient un trou ?|Un trou est vide : il ne contient pas de terre.
Un homme regarde un portrait : « Je n'ai ni frère ni sœur, mais le père de cet homme est le fils de mon père. » Qui est sur le portrait ?|son fils;son enfant;le fils;mon fils;fils|Qui est « le fils de mon père », s'il est fils unique ?|Le fils de son père, c'est lui-même. Le portrait est donc celui de son fils.
Une voiture tourne à droite. Quelle roue tourne le moins ?|la roue de secours;roue de secours|Elle est dans le coffre.|La roue de secours ne tourne pas du tout.
Quel est le mot que tout le monde prononce mal, même les professeurs ?|mal;le mot mal|Lisez la question à la lettre.|Le mot « mal ».
Deux personnes jouent cinq parties d'échecs. Chacune gagne le même nombre de parties, sans partie nulle. Comment ?|elles ne jouent pas ensemble;elles ne jouaient pas ensemble;pas l'une contre l'autre;elles ne jouent pas l'une contre l'autre;contre d'autres personnes;pas ensemble|Qui a dit qu'elles s'affrontaient ?|Elles ne jouent pas l'une contre l'autre.
Un homme pousse sa voiture jusqu'à un hôtel et perd tout son argent. Que fait-il ?|il joue au Monopoly;il joue au monopoly;monopoly;une partie de monopoly|Ce n'est qu'un jeu.|Il joue au Monopoly.
Un cow-boy arrive en ville le vendredi, reste trois jours et repart le vendredi. Comment ?|son cheval s'appelle vendredi;vendredi est son cheval;cheval;le cheval s'appelle vendredi|Vendredi n'est pas seulement un jour.|Son cheval s'appelle Vendredi.
Un plongeur saute d'un avion sans parachute et n'a pas une égratignure. Comment ?|l'avion est au sol;avion au sol;l'avion est posé;l'avion ne vole pas;il est au sol;l'avion est par terre;au sol|Où est l'avion ?|L'avion est posé au sol.
Un homme reste dix jours sans dormir et n'est pas fatigué. Comment fait-il ?|il dort la nuit;la nuit|Relisez : dix quoi ?|Il dort la nuit.
Une dame gare sa voiture en double file, prend une rue à contresens et passe devant un policier qui ne dit rien. Pourquoi ?|elle est à pied;elle marche;à pied;elle marchait;elle était à pied|Où est sa voiture à ce moment ?|Elle est à pied.
Deux garçons sont nés le même jour, de la même mère et du même père, mais ils ne sont pas jumeaux. Que sont-ils ?|des triplés;triplés;des quadruplés;quadruplés|Il manque quelqu'un.|Ce sont deux enfants d'une série de triplés.
Un homme meurt de soif dans un endroit rempli d'eau. Où est-il ?|en mer;à la mer;dans la mer;sur la mer;en pleine mer;dans l'océan;sur un bateau;l'océan;mer|Cette eau ne se boit pas.|En pleine mer : l'eau est salée.
La maison a quatre murs qui donnent tous au sud. Un ours passe. De quelle couleur est-il ?|blanc;blanche;il est blanc|Où tout est-il au sud ?|La maison est au pôle Nord. C'est un ours polaire.
Combien de fois l'aiguille des secondes fait-elle le tour du cadran en une heure ?|#60|Un tour dure combien de temps ?|Un tour par minute : 60.
Une bactérie se divise en deux chaque minute. Le bocal est plein en 60 minutes. En combien de minutes est-il plein si l'on commence avec deux bactéries ?|#59|Avec deux bactéries, on a déjà une minute d'avance.|Il ne manque que la première minute : 59.
Un père dit : « Avec le double de mes filles, moins une, j'en aurais sept. » Combien a-t-il de filles ?|#4|Ajoutez d'abord celle qu'il retire.|2 × 4 − 1 = 7.
Je pense à un nombre. Je le triple, j'enlève 6 et j'obtiens le nombre lui-même multiplié par 2. Quel est-il ?|#6|Le triple moins le double, que reste-t-il ?|3n − 6 = 2n, donc n = 6.
Il y a 5 pommes dans un panier et 5 enfants. Chacun reçoit une pomme et il en reste une dans le panier. Comment ?|le dernier a pris le panier;un enfant a le panier;le dernier prend le panier;on donne le panier;panier|La dernière pomme n'est pas donnée toute seule.|Le dernier enfant reçoit sa pomme dans le panier.
Deux voitures roulent l'une vers l'autre, à 60 et 90 km/h. À quelle distance, en kilomètres, sont-elles une minute avant de se croiser ?|#2,5|Combien de kilomètres parcourent-elles ensemble en une minute ?|Ensemble, 150 km/h, soit 2,5 km par minute.
Une montre perd 5 minutes par heure. Mise à l'heure à midi, elle indique 23 h. Quelle heure est-il vraiment ?|minuit;0 h;24 h;0h;24h;00h|Elle avance de 55 minutes par heure réelle.|En 12 heures réelles, elle avance de 11 heures. Il est minuit.
Une corde à 12 nœuds régulièrement espacés d'un mètre, sans rien qui dépasse aux bouts : combien mesure-t-elle en mètres ?|#11|Comptez les intervalles.|12 nœuds font 11 intervalles.
Un escalier a 15 marches. Je monte 5 marches, j'en redescends 2, et ainsi de suite. Combien de fois dois-je monter 5 marches pour arriver en haut ?|#5|La dernière montée ne redescend pas.|Après 4 allers-retours, je suis à 12. La cinquième montée suffit.
Une feuille de papier est pliée en deux, cinq fois de suite. Combien d'épaisseurs y a-t-il ?|#32|Doublez à chaque pli.|2, 4, 8, 16, 32.
Combien de triangles voit-on dans un carré où l'on a tracé les deux diagonales ?|#8|Il y en a de deux tailles.|Quatre petits et quatre grands.
Combien de coupes droites faut-il au minimum pour partager un gâteau rond en 8 parts égales, si l'on peut couper aussi à plat ?|#3|Pensez à l'épaisseur du gâteau.|Deux coupes en croix, puis une à mi-hauteur.
Un bateau a 26 moutons et 10 chèvres à bord. Quel âge a le capitaine ?|on ne sait pas;impossible;on ne peut pas savoir;impossible à savoir;inconnu;je ne sais pas|Les nombres ont-ils un rapport ?|On ne peut pas le savoir.
Quel est le nombre suivant : 1, 4, 9, 16, 25… ?|#36|Multipliez chaque rang par lui-même.|Ce sont les carrés : 6 × 6 = 36.
Quel est le nombre suivant : 1, 1, 2, 3, 5, 8, 13… ?|#21|Regardez les deux précédents.|Chaque nombre est la somme des deux précédents : 8 + 13.
Quelle lettre complète la suite : L, M, M, J, V, S… ?|d;la lettre d|Vous la récitez depuis l'enfance.|Lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche.
Quelle lettre complète la suite : J, F, M, A, M, J… ?|j;la lettre j|Pensez au calendrier.|Janvier, février, mars, avril, mai, juin, juillet.
Quelle lettre complète la suite : D, R, M, F, S, L… ?|s;la lettre s|Chantez.|Do, ré, mi, fa, sol, la, si.
Quel nombre est caché : 8 = 4, 5 = 4, 10 = 3, 3 = 5, donc 7 = ?|#4|Écrivez les nombres en toutes lettres.|C'est le nombre de lettres : « sept » en a quatre.
Jean est plus grand que Paul. Marc est plus petit que Paul. Qui est le plus petit ?|Marc|Rangez-les.|Jean, Paul, puis Marc.
Anne court plus vite que Zoé mais moins vite que Lise. Tom est derrière Zoé. Qui arrive deuxième ?|Anne|Placez-les sur la ligne d'arrivée.|Lise, Anne, Zoé, Tom.
La mère de Thomas a trois enfants : Avril, Mai, et… ?|Thomas|Relisez le début.|Le troisième enfant, c'est Thomas.
Combien y a-t-il de lettres dans « l'alphabet » ?|#9|Regardez bien les guillemets.|Le « l » et les huit lettres d'« alphabet » : 9 en tout.
Un boulanger vend la moitié de ses pains le matin, puis la moitié du reste l'après-midi. Il lui en reste 6. Combien en avait-il ?|#24|Remontez à l'envers.|6, puis 12, puis 24.
Un rouleau de tissu mesure 10 mètres. On en coupe un mètre chaque jour. Au bout de combien de jours donne-t-on le dernier coup de ciseaux ?|#9|Comptez les coupes, pas les morceaux.|Neuf coupes font dix morceaux.
On met 20 secondes pour monter du 1er au 3e étage. Au même rythme, combien de secondes du 1er au 6e ?|#50|Comptez les étages montés.|Deux étages en 20 secondes, donc cinq étages en 50.
Quinze bougies brûlent. Le vent en éteint quatre, puis on ferme la fenêtre. Combien de bougies reste-t-il le lendemain ?|#4|Que deviennent celles qui brûlent encore ?|Les onze autres ont entièrement fondu. Il reste les quatre éteintes.
Quand Julie avait 4 ans, sa sœur avait la moitié de son âge. Julie a maintenant 100 ans. Quel âge a sa sœur ?|#98|L'écart ne change jamais.|Deux ans d'écart pour toujours.
Un melon coûte 2 € plus la moitié de son prix. Combien d'euros coûte-t-il ?|#4|Que valent les 2 € par rapport au prix ?|2 €, c'est l'autre moitié du prix.
Dix arbres sont plantés en ligne, un tous les 5 mètres. Combien de mètres séparent le premier du dernier ?|#45|Comptez les intervalles.|Neuf intervalles de 5 mètres.
Sans papier : 1 000 plus 40, plus 1 000, plus 30, plus 1 000, plus 20, plus 1 000, plus 10. Combien ?|#4100|Beaucoup de gens disent 5 000.|4 000 et 100 font 4 100.
Vous avez trois paires de chaussettes, toutes différentes. Vous perdez deux chaussettes. Combien de paires complètes vous reste-t-il, dans le pire des cas ?|#1|Les deux chaussettes perdues ne vont pas forcément ensemble.|Si elles viennent de deux paires différentes, il ne reste qu'une paire.
Un tiroir contient dix paires de gants identiques, en vrac. Dans le noir, combien de gants faut-il prendre pour être sûr d'avoir une main gauche et une main droite ?|#11|Et si vous ne tombiez que sur des mains gauches ?|Dix gants peuvent être du même côté. Le onzième change tout.
Une personne avait 15 ans en l'an 90 et 10 ans en l'an 95. Comment est-ce possible ?|avant Jésus-Christ;avant JC;avant J-C;c'était avant Jésus-Christ;Jésus-Christ|Les années ne se sont pas toujours comptées dans ce sens.|Elle vivait avant Jésus-Christ : les années diminuaient.
Dans quel cas 10 plus 4 font-ils 2 ?|une horloge;l'heure;sur une horloge;sur une montre;une montre;les heures;un cadran|Regardez votre poignet.|Sur un cadran : 10 h plus 4 heures, il est 2 h.
Quel animal peut sauter plus haut qu'une maison ?|tous;n'importe lequel;tous les animaux;tous ceux qui sautent;n'importe quel animal|À quelle hauteur saute une maison ?|Tous ceux qui sautent : une maison ne saute pas.
Avant la découverte de l'Everest, quelle était la plus haute montagne du monde ?|l'Everest;Everest;le mont Everest|Une montagne a-t-elle besoin d'être connue pour être haute ?|C'était déjà l'Everest.
Combien de jours de la semaine contiennent les lettres « di » côte à côte ?|#7|Récitez-les tous, sans oublier le dernier.|Les sept : lundi, mardi… et dimanche, qui commence par « di ».
Un laveur de vitres tombe d'une échelle de 20 mètres sur du béton, et n'a rien. Comment ?|il était en bas;il était sur le premier barreau;premier barreau;il est tombé du premier barreau;il était tout en bas;en bas;du premier barreau;il était au premier barreau|De quel barreau est-il tombé ?|Il était sur le premier barreau.
Dans une maison de plain-pied, tout est rose : les murs, les portes, les tapis. De quelle couleur est l'escalier ?|il n'y a pas d'escalier;pas d'escalier;aucune;il n'y en a pas|Que veut dire « de plain-pied » ?|Une maison de plain-pied n'a pas d'escalier.
Un camion est coincé sous un pont, trop haut d'un centimètre. Comment le dégager simplement ?|dégonfler les pneus;en dégonflant les pneus;dégonfler;les pneus;pneus|Regardez vers le bas.|On dégonfle un peu les pneus.
Que trouve-t-on exactement au milieu de « nulle part » ?|la lettre e;e|Comptez les lettres.|Neuf lettres, et la cinquième est un « e ».
Un train part de Paris, un autre de Lyon, et ils se croisent. À cet instant, lequel est le plus loin de Paris ?|aucun;pareil;aucun des deux;les deux;la même distance;même distance;ni l'un ni l'autre|Où sont-ils quand ils se croisent ?|Ils sont au même endroit, donc à la même distance.
Deux mains ont dix doigts. Combien de doigts ont dix mains ?|#50|Ne répondez pas cent.|Cinq doigts par main : 50.
Un poteau a un tiers dans la terre, un tiers dans l'eau et 2 mètres à l'air. Combien de mètres mesure-t-il ?|#6|Quelle part est à l'air ?|Le dernier tiers mesure 2 mètres : 6 en tout.
Un père a 36 ans et son fils 6 ans. Dans combien d'années aura-t-il quatre fois l'âge de son fils ?|#4|L'écart de 30 ans vaudra trois fois l'âge du fils.|Dans 4 ans : 40 et 10.
Combien d'heures y a-t-il de dimanche 23 h à mardi 7 h ?|#32|Passez par lundi 23 h.|24 heures jusqu'à lundi 23 h, puis 8.
Un nombre, son double et son triple font 60 en tout. Quel est ce nombre ?|#10|Combien de fois le nombre y a-t-il en tout ?|Six fois le nombre font 60.
Deux sœurs ont 20 ans à elles deux, et 4 ans d'écart. Quel âge a l'aînée ?|#12|Ce n'est pas 14.|12 et 8.
La somme de trois nombres entiers qui se suivent est 48. Quel est le plus grand ?|#17|Celui du milieu est le tiers.|15, 16 et 17.
Dans un bouquet, toutes les fleurs sauf deux sont des roses, toutes sauf deux sont des tulipes, toutes sauf deux sont des marguerites. Combien y a-t-il de fleurs ?|#3|Essayez avec très peu de fleurs.|Une rose, une tulipe et une marguerite.
Combien de carrés, de toutes tailles, voit-on dans une grille de 3 cases sur 3 ?|#14|Il y a trois tailles.|9 petits, 4 moyens et 1 grand.
Un rectangle deux fois plus long que large a un périmètre de 36 cm. Combien de centimètres mesure sa longueur ?|#12|Le tour vaut six fois la largeur.|Largeur 6, longueur 12.
Je suis un multiple de 7 entre 10 et 50, et la somme de mes chiffres est 8. Qui suis-je ?|#35|Récitez la table de 7.|14, 21, 28, 35, 42, 49 : seul 35 donne 3 + 5 = 8.
J'ai 1 € en 7 pièces, seulement des pièces de 10 et de 20 centimes. Combien ai-je de pièces de 20 ?|#3|Et si toutes valaient 10 centimes ?|Sept pièces de 10 font 70. Il manque 30, soit trois pièces à changer.
Quel nombre complète la suite : 100, 99, 97, 94, 90… ?|#85|Regardez ce qu'on retire à chaque fois.|On retire 1, 2, 3, 4, puis 5.
Quel nombre complète la suite : 1, 3, 6, 10, 15… ?|#21|Regardez ce qu'on ajoute à chaque fois.|On ajoute 2, 3, 4, 5, puis 6.
Quel nombre complète la suite : 2, 6, 12, 20, 30… ?|#42|1 × 2, 2 × 3, 3 × 4…|6 × 7 = 42.
Quelle lettre complète la suite : P, D, T, Q, C, S… ?|s;la lettre s|Pensez à une arrivée de course.|Premier, deuxième, troisième, quatrième, cinquième, sixième, septième.
Quelle lettre complète la suite : R, O, J, V, B, I… ?|v;la lettre v|Regardez le ciel après la pluie.|Rouge, orange, jaune, vert, bleu, indigo, violet.
Quelle lettre complète la suite : P, É, A… ?|h;la lettre h|Vivaldi les a mises en musique.|Printemps, été, automne, hiver.
Quelle lettre complète la suite : M, V, T, M, J, S, U… ?|n;la lettre n|Éloignez-vous du Soleil.|Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune.
Quel repas ne peut-on jamais prendre au petit déjeuner ?|le dîner;le déjeuner;dîner;déjeuner;le souper;le goûter|Cherchez les autres repas de la journée.|Le déjeuner ou le dîner.
Avec quelle main vaut-il mieux remuer son café ?|une cuillère;aucune;avec une cuillère;cuillère;une petite cuillère;aucune des deux|Le café est brûlant.|Aucune : on prend une cuillère.
Un sachet contient une douzaine de timbres à 2 centimes. Combien de timbres contient-il ?|#12|Le prix ne sert à rien.|Une douzaine, c'est douze.
Il faut 3 minutes pour cuire un œuf à la coque. Combien de minutes pour en cuire six dans la même casserole ?|#3|Ils cuisent ensemble.|Trois minutes pour tous.
Trois chemises sèchent au soleil en 3 heures. Combien d'heures pour neuf chemises, sur un fil assez long ?|#3|Le soleil ne les prend pas une par une.|Elles sèchent toutes en même temps.
Un orchestre de 40 musiciens joue une symphonie en 60 minutes. Combien de minutes pour 80 musiciens ?|#60|La partition a-t-elle changé ?|La symphonie dure toujours 60 minutes.
Que peut-on mettre dans un tonneau vide pour qu'il devienne plus léger ?|un trou;des trous;trou|Il ne s'agit pas d'un liquide.|Un trou.
Avant-hier, Léo avait 8 ans. L'an prochain, il aura 11 ans. Quel est le jour de son anniversaire ?|31 décembre;le 31 décembre|La phrase est dite un 1er janvier.|Il a eu 9 ans hier, 31 décembre. Il en aura 10 cette année, 11 l'an prochain.
Hier était le lendemain de lundi. Quel jour serons-nous demain ?|jeudi|Quel jour était hier ?|Hier était mardi, aujourd'hui mercredi, demain jeudi.
Nous sommes mardi. Quel jour serons-nous dans 100 jours ?|jeudi|Combien de semaines entières dans 100 jours ?|14 semaines font 98 jours. Deux jours après mardi : jeudi.
Le 1er du mois est un jeudi. Quel jour tombe le 25 ?|dimanche|Avancez de 7 en 7.|Le 22 est un jeudi, donc le 25 est un dimanche.
Dans un verre de sirop, on boit la moitié puis on complète avec de l'eau. On recommence une fois. Quelle fraction de sirop reste-t-il ?|1/4;un quart;le quart;25 %|La moitié de la moitié.|Une moitié, puis la moitié de cette moitié : un quart.
Quel nombre est exactement au milieu entre le double de 4 et la moitié de 40 ?|#14|Calculez d'abord les deux nombres.|8 et 20 : le milieu est 14.
`;
const EXPERT = `
Un roi a 1 000 pièces dans 10 sacs. Un sac entier est faux : ses pièces pèsent 9 g au lieu de 10 g. Avec une balance à cadran, combien de pesées suffisent ?|#1|Prenez un nombre différent de pièces dans chaque sac.|On prend 1 pièce du sac 1, 2 du sac 2, etc. Le nombre de grammes manquants donne le numéro du sac.
Neuf billes identiques, une seule plus lourde. Combien de pesées au minimum avec une balance à deux plateaux ?|#2|Faites trois groupes de trois.|La première pesée désigne un groupe de trois, la seconde une bille.
Quatre-vingt-une pièces identiques, une seule plus lourde. Combien de pesées au minimum avec une balance à deux plateaux ?|#4|Chaque pesée divise par trois.|81 → 27 → 9 → 3 → 1 : quatre pesées.
Combien de personnes faut-il réunir au minimum pour être sûr que deux ont leur anniversaire le même mois ?|#13|Imaginez le pire cas.|Douze personnes peuvent avoir douze mois différents. La treizième en répète un.
Combien de personnes faut-il au minimum pour avoir plus d'une chance sur deux que deux partagent leur anniversaire ?|#23|C'est bien moins que 183.|Avec 23 personnes, la probabilité dépasse 50 %.
On lance deux dés. Quelle somme a le plus de chances de sortir ?|#7|Comptez les façons d'obtenir chaque total.|Six façons sur 36.
On tire une carte dans un jeu de 52. Quelle est la probabilité d'avoir un cœur ou un roi ?|4/13;16/52;quatre treizièmes;4 sur 13;16 sur 52|Attention au roi de cœur.|13 + 4 − 1 = 16 cartes sur 52, soit 4/13.
On lance une pièce trois fois. Quelle est la probabilité d'avoir au moins une fois face ?|7/8;sept huitièmes;7 sur 8;87,5 %;0,875|Calculez le contraire.|Une seule issue sur huit n'a aucun face.
Une famille a deux enfants, dont au moins une fille. Quelle est la probabilité que les deux soient des filles ?|1/3;un tiers;1 sur 3;une chance sur trois|Listez les familles possibles.|FF, FG, GF : un cas sur trois.
Quel est le plus petit nombre qui donne un reste de 1 quand on le divise par 2, 3, 4, 5 et 6, et qui est divisible par 7 ?|#301|Partez des multiples de 60.|60k + 1 divisible par 7 : 61, 121, 181, 241, 301.
Un nombre de six chiffres commence par 1. Si l'on déplace ce 1 à la fin, le nombre est triplé. Quel est-il ?|#142857|Il est célèbre dans les divisions par 7.|142 857 × 3 = 428 571.
Quel est le plus petit nombre égal à la somme de ses diviseurs, sauf lui-même, après 6 ?|#28|On les appelle nombres parfaits.|1 + 2 + 4 + 7 + 14 = 28.
Combien y a-t-il de façons de ranger 5 livres différents sur une étagère ?|#120|Combien de choix pour le premier, puis le deuxième ?|5 × 4 × 3 × 2 × 1 = 120.
Combien de mots différents, même sans sens, peut-on former avec les lettres de ANNA ?|#6|Les lettres se répètent par deux.|24 ÷ (2 × 2) = 6.
Un comité de 3 personnes est choisi parmi 7. Combien de comités différents ?|#35|L'ordre ne compte pas.|7 × 6 × 5 ÷ 6 = 35.
Combien de rectangles, carrés compris, contient une grille de 3 cases sur 3 ?|#36|Choisissez deux lignes et deux colonnes parmi quatre.|6 × 6 = 36.
Quelle est la somme de tous les nombres de 1 à 100 ?|#5050|Associez le premier et le dernier.|50 paires de 101.
Quelle est la somme des 20 premiers nombres impairs ?|#400|Regardez : 1, 4, 9, 16…|La somme des n premiers impairs vaut n × n.
Une même ficelle entoure un carré, puis un cercle. Laquelle des deux figures a la plus grande surface ?|le cercle;cercle;le disque;le rond|Pensez aux bulles de savon.|À périmètre égal, le cercle a la plus grande surface.
Combien d'arêtes a un cube ?|#12|Quatre en bas, et ensuite ?|Quatre en bas, quatre en haut, quatre debout.
Une fourmi va d'un coin d'un cube au coin opposé en suivant les arêtes. Combien de chemins les plus courts a-t-elle ?|#6|Elle avance une fois dans chaque direction.|Trois directions dans un ordre quelconque : 6.
On perce un cube de 3 × 3 × 3 petits cubes de part en part au centre de chaque face. Combien de petits cubes reste-t-il ?|#20|Le cube central est retiré une seule fois.|On retire 6 cubes de face et le cube central : 27 − 7 = 20.
Combien pèse un pain si la moitié du pain pèse un quart de kilo de plus que le quart du pain ? Répondez en kilos.|#1|La différence entre moitié et quart est un quart.|Un quart du pain pèse un quart de kilo.
Une bougie brûle en 1 heure par un bout. On l'allume par les deux bouts. En combien de minutes est-elle consumée ?|#30|Les deux flammes travaillent ensemble.|Deux fois plus vite : 30 minutes.
Deux mèches irrégulières brûlent chacune en une heure. Quel est, en minutes, le temps que l'on mesure en allumant l'une par les deux bouts et l'autre par un seul, puis le second bout quand la première s'éteint ?|#45|La première donne 30 minutes.|30 minutes, puis la moitié des 30 minutes restantes : 45.
Un robinet remplit une cuve en 3 heures, un autre en 6 heures. En combien d'heures la remplissent-ils ensemble ?|#2|Quelle part remplissent-ils en une heure ?|1/3 + 1/6 = 1/2 par heure.
Awa peint un mur en 4 heures, Tom en 12 heures. En combien d'heures le peignent-ils à deux ?|#3|Additionnez les parts d'une heure.|1/4 + 1/12 = 1/3 par heure.
Une cuve se remplit en 4 heures et se vide en 6 heures. Tout est ouvert. En combien d'heures est-elle pleine ?|#12|Soustrayez les parts.|1/4 − 1/6 = 1/12 par heure.
Trois interrupteurs en bas, une ampoule à l'étage. Vous ne montez qu'une fois. Outre la lumière, que faut-il vérifier sur l'ampoule pour savoir lequel la commande ?|la chaleur;sa chaleur;si elle est chaude;la température;chaude;sa température;chaleur|Allumez-en un quelques minutes, puis éteignez-le.|Allumée : le deuxième. Éteinte et chaude : le premier. Éteinte et froide : le troisième.
Un loup, une chèvre et un chou doivent traverser. La barque ne porte que vous et un seul des trois. Combien de traversées au minimum ?|#7|Il faut ramener la chèvre une fois.|Chèvre, retour, loup, retour avec la chèvre, chou, retour, chèvre : 7.
Les tours de Hanoï : combien de coups au minimum pour déplacer 5 disques ?|#31|Chaque disque ajouté double le nombre, plus un.|1, 3, 7, 15, 31.
Les tours de Hanoï : combien de coups au minimum pour déplacer 7 disques ?|#127|Chaque disque ajouté double le nombre, plus un.|2 puissance 7, moins 1.
On double les grains de blé sur chaque case d'un échiquier : 1, 2, 4… Combien y a-t-il de grains en tout sur les 10 premières cases ?|#1023|Regardez la case suivante.|1 024 − 1 = 1 023.
Un sommet reçoit 10 chefs d'État. Chacun échange un cadeau avec chacun des autres : il en donne un et en reçoit un. Combien de cadeaux en tout ?|#90|Ce n'est pas comme une poignée de main.|Chacun donne 9 cadeaux : 10 × 9 = 90.
Un homme dit : « Je mens en ce moment. » Dit-il la vérité, ment-il, ou est-ce impossible à dire ?|impossible;impossible à dire;c'est impossible;un paradoxe;paradoxe;ni l'un ni l'autre|Essayez les deux cas.|S'il ment, il dit vrai ; s'il dit vrai, il ment. C'est le paradoxe du menteur.
Un barbier rase tous ceux qui ne se rasent pas eux-mêmes, et seulement ceux-là. Se rase-t-il, oui, non, ou est-ce impossible ?|impossible;c'est impossible;un paradoxe;paradoxe;impossible à dire|Essayez « oui », puis « non ».|Les deux réponses se contredisent : un tel barbier ne peut pas exister.
Quatre cartes montrent A, K, 4 et 7. Règle : « Une voyelle a toujours un nombre pair au dos. » Quelles deux cartes faut-il retourner pour vérifier ?|A et 7;a 7;7 et A;la A et la 7;le A et le 7;a et le 7|Le 4 ne peut rien démentir.|A doit cacher un pair, et 7 ne doit pas cacher une voyelle.
Un train de 200 m entre à 72 km/h dans un tunnel de 400 m. En combien de secondes le train est-il entièrement sorti ?|#30|Il parcourt le tunnel plus sa propre longueur.|600 m à 20 m/s : 30 secondes.
Deux nombres ont pour somme 20 et pour différence 4. Quel est leur produit ?|#96|Trouvez d'abord le plus grand.|12 et 8 : 96.
Quel nombre positif, ajouté à son carré, donne 132 ?|#11|Il est entre 10 et 12.|11 + 121 = 132.
Le produit de deux nombres entiers consécutifs est 462. Quel est le plus petit ?|#21|Cherchez une racine proche.|21 × 22 = 462.
Combien de fois le chiffre 1 est-il écrit de 1 à 1 000 ?|#301|Traitez unités, dizaines et centaines.|100 + 100 + 100, plus celui de 1 000.
Quel est l'angle, en degrés, entre les aiguilles d'une horloge à 9 h 30 ?|#105|La petite aiguille a avancé aussi.|285° pour la petite, 180° pour la grande : 105°.
Un cycliste monte une côte à 15 km/h et la redescend à 45 km/h. Quelle est sa vitesse moyenne en km/h ?|#22,5|Ce n'est pas 30.|Pour 45 km : 3 h + 1 h. 90 km en 4 h font 22,5 km/h.
Quel nombre vient ensuite : 1, 2, 6, 24, 120… ?|#720|On multiplie à chaque fois par un de plus.|120 × 6 = 720.
Quel nombre vient ensuite : 2, 3, 5, 7, 11, 13… ?|#17|Qui les divise ?|Ce sont les nombres premiers.
Quel nombre vient ensuite : 0, 7, 26, 63, 124… ?|#215|Ajoutez 1 à chacun.|Ce sont les cubes moins 1 : 216 − 1.
Quel nombre vient ensuite : 4, 6, 10, 14, 22, 26… ?|#34|Divisez tout par deux.|Ce sont les doubles des nombres premiers : 2 × 17.
Un nombre donne un reste de 2 quand on le divise par 3, de 3 par 5 et de 2 par 7. Quel est le plus petit ?|#23|Cherchez d'abord un reste de 2 par 21.|23 = 21 + 2, et 23 = 4 × 5 + 3.
Quel est le plus petit nombre à trois chiffres égal à la somme des cubes de ses chiffres ?|#153|Il commence par 1.|1 + 125 + 27 = 153.
Quel est le plus petit nombre qui s'écrit de deux façons comme somme de deux cubes positifs ?|#1729|C'était le numéro d'un taxi célèbre, celui de Ramanujan.|1 000 + 729 = 1 728 + 1 = 1 729.
Combien y a-t-il de nombres premiers inférieurs à 50 ?|#15|Le nombre 1 n'est pas premier.|2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47.
Quel est le chiffre des unités de 3 puissance 2 026 ?|#9|Les unités se répètent toutes les quatre puissances.|3, 9, 7, 1. Le reste de 2 026 par 4 est 2 : c'est 9.
Quel est le reste de 2 puissance 100 quand on le divise par 7 ?|#2|2 puissance 3 donne un reste de 1.|100 = 3 × 33 + 1 : il reste 2.
Combien de diviseurs a le nombre 360 ?|#24|Décomposez-le : 8 × 9 × 5.|(3 + 1) × (2 + 1) × (1 + 1) = 24.
On glisse au hasard 4 lettres dans 4 enveloppes à leur nom. De combien de façons aucune lettre n'est-elle à sa place ?|#9|Il y a 24 rangements en tout. Retirez ceux où l'une est bien placée.|24 − 15 = 9.
De combien de façons peut-on payer 1 € avec des pièces de 10, 20 et 50 centimes ?|#10|Classez selon le nombre de pièces de 50.|6 sans pièce de 50, 3 avec une, 1 avec deux.
On monte un escalier de 10 marches, une ou deux à la fois. De combien de façons ?|#89|Comptez pour 1, 2, 3 marches, et cherchez la règle.|Chaque nombre est la somme des deux précédents : 1, 2, 3, 5, 8, 13, 21, 34, 55, 89.
En combien de régions, au maximum, cinq droites partagent-elles une feuille ?|#16|Chaque nouvelle droite coupe toutes les autres.|1 + 1 + 2 + 3 + 4 + 5 = 16.
On lance trois dés. Quelle est la probabilité d'obtenir trois nombres différents ?|5/9;20/36;120/216;cinq neuvièmes;5 sur 9|Le deuxième dé doit éviter un nombre, le troisième deux.|5/6 × 4/6 = 20/36 = 5/9.
Un sac contient 3 billes rouges et 2 blanches. On en tire deux. Quelle est la probabilité qu'elles soient de la même couleur ?|2/5;4/10;40 %;0,4;deux cinquièmes;2 sur 5|Combien de paires en tout ?|3 paires rouges et 1 blanche, sur 10 paires.
Sur 1 000 personnes, 10 sont malades. Le test repère tous les malades, mais se trompe aussi sur 90 bien-portants. Votre test est positif. Quelle est la probabilité que vous soyez malade ?|1/10;10 %;10/100;0,1;un dixième;1 sur 10;une chance sur dix|Combien de tests positifs en tout ?|10 vrais malades sur 100 tests positifs.
La moyenne de quatre nombres est 15. On en ajoute un cinquième et la moyenne passe à 17. Quel est ce nombre ?|#25|Comparez les totaux.|85 − 60 = 25.
Awa et Tom ont 30 ans à eux deux, Tom et Zoé 40, Awa et Zoé 36. Quel âge a le plus âgé des trois ?|#23|Additionnez les trois sommes.|Ils ont 53 ans à trois. Zoé en a 53 − 30 = 23.
Un homme passe un sixième de sa vie enfant, un douzième adolescent, un septième célibataire. Cinq ans après naît son fils, qui vit la moitié de la vie de son père et meurt quatre ans avant lui. À quel âge meurt cet homme ?|#84|L'âge est divisible par 12 et par 7.|14 + 7 + 12 + 5 + 42 + 4 = 84. C'est l'énigme de Diophante.
Le compteur d'une voiture affiche 15951, qui se lit dans les deux sens. Combien de kilomètres avant le prochain nombre de ce genre ?|#110|Le chiffre du milieu passe à 0, les voisins changent.|Le prochain est 16061.
Combien de nombres à 4 chiffres se lisent pareil dans les deux sens ?|#90|Les deux premiers chiffres décident du reste.|9 choix pour le premier, 10 pour le deuxième.
Combien de nombres à 3 chiffres ont trois chiffres différents ?|#648|Le premier ne peut pas être 0.|9 × 9 × 8 = 648.
Combien de fois écrit-on le chiffre 0 en écrivant tous les nombres de 1 à 1 000 ?|#192|Séparez les unités, les dizaines, puis 1 000.|99 en unités et 90 en dizaines jusqu'à 999, plus les 3 de 1 000.
Pour numéroter toutes les pages d'un livre à partir de 1, on écrit 492 chiffres. Combien a-t-il de pages ?|#200|Combien de chiffres jusqu'à la page 99 ?|189 chiffres jusqu'à 99. Il en reste 303, soit 101 pages à trois chiffres.
On place les nombres de 1 à 9 dans un carré de 3 sur 3. Toutes les lignes, colonnes et diagonales ont la même somme. Laquelle ?|#15|Quelle est la somme de tous les nombres ?|45 partagé entre trois lignes.
On retire deux coins opposés d'un échiquier. Peut-on couvrir les 62 cases restantes avec 31 dominos de deux cases ?|non;impossible;c'est impossible;on ne peut pas|De quelle couleur sont les deux coins retirés ?|Les deux coins ont la même couleur. Or chaque domino couvre une case noire et une blanche.
Quel est l'angle, en degrés, entre les aiguilles d'une horloge à 2 h 20 ?|#50|La petite aiguille a dépassé le 2.|70° pour la petite, 120° pour la grande.
Quel est l'angle, en degrés, entre les aiguilles d'une horloge à 6 h 10 ?|#125|La petite aiguille a dépassé le 6.|185° pour la petite, 60° pour la grande.
Deux trains de 150 mètres se croisent, chacun à 90 km/h. Combien de secondes dure le croisement ?|#6|Ajoutez les longueurs, ajoutez les vitesses.|300 mètres à 50 mètres par seconde.
Un bateau avance à 20 km/h dans le sens du courant et à 12 km/h à contre-courant. Quelle est la vitesse du courant en km/h ?|#4|La différence compte le courant deux fois.|(20 − 12) ÷ 2 = 4.
Combien de poids faut-il au minimum pour peser tous les kilos entiers de 1 à 40, avec une balance à deux plateaux où l'on peut poser des poids des deux côtés ?|#4|Chaque poids peut aller à gauche, à droite, ou rester sur la table.|1, 3, 9 et 27 kilos.
Combien de poids faut-il au minimum pour peser tous les kilos entiers de 1 à 63, si l'on pose les poids d'un seul côté ?|#6|Chaque poids est utilisé ou non.|1, 2, 4, 8, 16 et 32 kilos.
Sur une île, chacun dit toujours vrai ou ment toujours. Awa dit : « Tom et moi sommes tous les deux des menteurs. » Qui dit la vérité ?|Tom|Awa peut-elle dire vrai ?|Si Awa disait vrai, elle mentirait. Elle ment, donc Tom n'est pas menteur.
Cent élus se réunissent. L'un au moins est honnête, et dans toute paire l'un au moins est malhonnête. Combien sont honnêtes ?|#1|Peut-il y en avoir deux ?|Deux honnêtes formeraient une paire interdite.
Sur une feuille, dix phrases. La phrase numéro 1 dit « une seule de ces dix phrases est fausse », la 2 dit « exactement deux sont fausses », et ainsi de suite jusqu'à 10. Quel est le numéro de la phrase vraie ?|#9|Combien peuvent être vraies ensemble ?|Elles se contredisent toutes : une seule est vraie, donc neuf sont fausses.
Huit équipes se rencontrent toutes, à l'aller et au retour. Combien de matchs ?|#56|Combien de matchs joue chaque équipe à domicile ?|Chacune reçoit les sept autres : 8 × 7.
Quel nombre vient ensuite : 1, 2, 4, 7, 11, 16… ?|#22|Regardez ce qu'on ajoute.|On ajoute 1, 2, 3, 4, 5, puis 6.
Quel nombre vient ensuite : 1, 5, 14, 30, 55… ?|#91|Regardez les écarts : 4, 9, 16, 25.|On ajoute le carré suivant : 36.
Quel nombre vient ensuite : 1, 2, 5, 14, 41… ?|#122|Multipliez par 3, puis corrigez.|Trois fois le précédent, moins 1.
Quel nombre vient ensuite : 1, 4, 27, 256… ?|#3125|Chaque nombre est une puissance de son rang.|1¹, 2², 3³, 4⁴, puis 5⁵ = 3 125.
Quel nombre vient ensuite : 77, 49, 36, 18… ?|#8|Regardez les chiffres de chaque nombre.|On multiplie les chiffres : 7 × 7, 4 × 9, 3 × 6, 1 × 8.
Quel nombre vient ensuite : 1, 8, 27, 64… ?|#125|Pensez à des volumes.|Ce sont les cubes : 5 × 5 × 5.
Un grand triangle équilatéral est découpé en 9 petits triangles égaux. Combien de triangles voit-on, de toutes tailles ?|#13|Il y a trois tailles.|9 petits, 3 moyens et 1 grand.
On peint un cube, puis on le découpe en 64 petits cubes égaux. Combien ont exactement deux faces peintes ?|#24|Ils sont sur les arêtes, mais pas dans les coins.|Deux par arête, et 12 arêtes.
Le quart d'un nombre plus son cinquième font 18. Quel est ce nombre ?|#40|Il est divisible par 4 et par 5.|10 + 8 = 18.
Trois frères héritent de 17 chameaux : la moitié pour le premier, un tiers pour le deuxième, un neuvième pour le troisième. Combien de chameaux doivent-ils emprunter, puis rendre, pour partager sans en couper ?|#1|Cherchez un nombre divisible par 2, 3 et 9.|Avec 18 chameaux : 9, 6 et 2, soit 17. On rend le dernier.
Une échelle de 5 mètres touche un mur, le pied à 3 mètres du mur. À combien de mètres de haut arrive-t-elle ?|#4|Pythagore.|25 − 9 = 16, le carré de 4.
Une pièce roule sans glisser autour d'une pièce identique et fixe, jusqu'à son point de départ. Combien de tours fait-elle sur elle-même ?|#2|Ce n'est pas 1. Essayez avec deux pièces.|Son centre parcourt un cercle deux fois plus grand que la pièce.
Combien de codes à 4 chiffres ont quatre chiffres différents ? Un code peut commencer par 0.|#5040|Combien de choix pour chaque chiffre ?|10 × 9 × 8 × 7.
De combien de façons cinq amis peuvent-ils s'asseoir autour d'une table ronde, si seul compte qui est à côté de qui, à gauche et à droite ?|#24|Fixez un ami, placez les autres.|4 × 3 × 2 × 1 = 24.
`;
module.exports = { DEVINETTES, PIEGES, EXPERT };
