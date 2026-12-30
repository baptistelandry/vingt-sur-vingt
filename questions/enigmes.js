// Énigmes, en trois niveaux nettement séparés :
// 1. devinettes et charades ; 2. pièges et déductions ; 3. vraie logique, papier conseillé.
// Une ligne : énoncé | réponses acceptées, séparées par « ; » (« # » : un nombre) | indice | explication
const lire = (t) => t.trim().split("\n").map((l) => { const [q, r, i, e] = l.split("|"); return { q, r: r.split(";"), i, e }; });
const DEVINETTES = lire(`
J'ai des dents mais je ne mords jamais. Que suis-je ?|un peigne;un râteau;une scie;une fermeture éclair;une fourchette|On me trouve dans la salle de bains.|Les dents du peigne démêlent les cheveux.
Plus il y a de gens qui me gardent, moins je suis bien gardé. Que suis-je ?|un secret|On me confie à voix basse.|Plus il y a de personnes au courant, plus le secret risque de sortir.
Plus je sèche, plus je suis mouillée. Que suis-je ?|une serviette;une éponge;un torchon|On m'utilise en sortant de la douche.|La serviette se mouille en séchant le corps.
Je fais le tour du monde en restant dans un coin. Que suis-je ?|un timbre;timbre-poste|Je voyage sur une enveloppe.|Le timbre reste dans le coin de l'enveloppe pendant tout le voyage.
J'ai un chapeau mais pas de tête, un pied mais pas de chaussure. Que suis-je ?|un champignon|On me cherche en forêt à l'automne.|Un champignon a un pied et un chapeau.
Je vous suis partout le jour, mais je disparais dans le noir. Que suis-je ?|une ombre;mon ombre;votre ombre;ton ombre|Il me faut de la lumière.|Sans lumière, il n'y a pas d'ombre.
J'ai des aiguilles mais je ne couds pas, et je dis quelque chose sans parler. Que suis-je ?|une montre;une horloge;un réveil;une pendule;une boussole|On me consulte pour ne pas être en retard.|Les aiguilles de la montre donnent l'heure.
Il faut me casser avant de se servir de moi. Que suis-je ?|un œuf;une noix;une noisette;une tirelire|Une poule me connaît bien.|On casse l'œuf pour le cuisiner.
Je monte et je descends sans jamais bouger. Que suis-je ?|un escalier;une route;une pente;une côte;un chemin|Je relie deux étages.|L'escalier monte et descend, mais reste à sa place.
J'ai quatre pieds mais je ne marche pas, et on mange sur moi. Que suis-je ?|une table|Il y a souvent des chaises autour.|Les pieds de la table la portent sans la déplacer.
Je suis pleine de trous et pourtant je retiens l'eau. Que suis-je ?|une éponge|Je sers à faire la vaisselle.|Les trous de l'éponge se remplissent d'eau.
Je réponds dans toutes les langues sans en avoir appris une seule. Que suis-je ?|un écho|On m'entend en montagne.|L'écho répète tout ce qu'on lui dit, dans n'importe quelle langue.
Je grandis sans être vivant. J'ai besoin d'air, et l'eau me tue. Que suis-je ?|le feu;une flamme;un incendie|Je suis très chaud.|Le feu grandit, a besoin d'air et s'éteint avec de l'eau.
On me jette quand on a besoin de moi et on me reprend quand on n'en a plus besoin. Que suis-je ?|une ancre;un filet|Je travaille au fond de l'eau.|On jette l'ancre pour s'arrêter et on la remonte pour partir.
J'ai des villes sans maisons, des forêts sans arbres et des rivières sans eau. Que suis-je ?|une carte;un plan;un atlas;une mappemonde;un globe|On me déplie en voyage.|Sur une carte, tout est dessiné.
Je suis à vous, mais les autres s'en servent plus que vous. Que suis-je ?|votre nom;votre prénom;mon prénom;mon nom;le prénom;le nom;ton prénom;ton nom|On vous l'a donné à la naissance.|Ce sont surtout les autres qui prononcent votre prénom.
On peut me tenir sans les mains et me briser sans me toucher. Que suis-je ?|une promesse;parole;un serment|On me fait à un ami.|On tient ou on brise une promesse par ses actes.
Plus on m'enlève de matière, plus je deviens grand. Que suis-je ?|un trou|On me fait avec une pelle.|Plus on enlève de terre, plus le trou est grand.
J'ai un œil mais je ne vois rien. Que suis-je ?|une aiguille;un cyclone;un ouragan|Le fil me traverse. Je peux aussi être une tempête.|Le trou de l'aiguille s'appelle le chas, ou l'œil. Le cyclone a aussi un œil.
J'ai un lit mais je ne dors jamais, et je cours sans jambes. Que suis-je ?|une rivière;un fleuve;un ruisseau;un torrent|Je finis dans la mer.|Une rivière court dans son lit.
Je vole sans ailes et je pleure sans yeux. Que suis-je ?|un nuage|Regardez en l'air un jour de pluie.|Le nuage avance dans le ciel et la pluie en tombe.
On m'attrape facilement en hiver, mais on ne peut pas me lancer. Que suis-je ?|un rhume;la grippe;une maladie;froid;une angine|Prévoyez des mouchoirs.|On attrape un rhume, on ne le lance pas.
J'ai un col mais pas de tête, et on me débouche. Que suis-je ?|une bouteille|Je peux contenir de l'eau ou du vin.|Le haut d'une bouteille s'appelle le col.
J'ai des feuilles sans être un arbre, et un dos sans être un animal. Que suis-je ?|un livre;un cahier;un bouquin|On me lit.|Un livre a des feuilles et un dos.
Je suis plus léger qu'une plume, mais personne ne peut me retenir plus de quelques minutes. Que suis-je ?|le souffle;la respiration;mon souffle;son souffle;votre souffle;l'air|Essayez sous l'eau.|Retenir son souffle longtemps est presque impossible.
J'ai cinq doigts mais je ne suis pas vivant. Que suis-je ?|un gant|On me met en hiver.|Un gant a cinq doigts comme la main.
Dès qu'on prononce mon nom, je disparais. Que suis-je ?|le silence|Écoutez bien : rien.|Dire « silence » suffit à le rompre.
Je suis toujours devant vous, mais vous ne pouvez pas me voir. Que suis-je ?|l'avenir;le futur;demain;l'air|C'est une question de temps.|L'avenir est devant nous, mais personne ne le voit.
Je suis noir quand je suis propre et blanc quand je suis sale. Que suis-je ?|un tableau;une ardoise|J'ai longtemps été dans toutes les salles de classe.|Le tableau noir devient blanc de craie.
Je passe devant le soleil sans faire d'ombre. Que suis-je ?|le vent;l'air|On me sent, mais on ne me voit pas.|Le vent est invisible : il ne fait pas d'ombre.
Grande quand je suis jeune, petite quand je suis vieille, je brille avant de disparaître. Que suis-je ?|une bougie;une chandelle;un cierge|On souffle dessus aux anniversaires.|La bougie raccourcit en brûlant.
J'ai une couronne sans être roi et des racines sans être une plante. Que suis-je ?|une dent;une molaire|Le spécialiste qui me soigne a un fauteuil qui se penche.|La dent a une couronne et des racines.
On m'achète pour manger, mais on ne me mange jamais. Que suis-je ?|une assiette;une fourchette;un couteau;une cuillère;des couverts;un bol|On me pose sur la table.|L'assiette sert au repas, mais ne se mange pas.
Je me lève sans jambes et je me couche sans lit. Que suis-je ?|le soleil;la lune|Je le fais tous les jours, à l'est puis à l'ouest.|On dit que le soleil se lève et se couche.
Il faut me taper sur la tête pour que je tienne bien en place. Que suis-je ?|un clou;un piquet;un pieu|J'ai souvent affaire au marteau.|On frappe la tête du clou pour l'enfoncer.
Je tombe sans jamais me faire mal, et je disparais dès qu'il fait chaud. Que suis-je ?|la neige;un flocon;la grêle|On fait des boules avec moi.|La neige tombe en douceur et fond.
J'ai des touches noires et blanches, mais je n'ouvre aucune porte. Que suis-je ?|un piano;un orgue;un synthétiseur;un clavecin;un accordéon|Chopin m'aimait beaucoup.|Les touches du piano jouent des notes.
J'ai deux branches mais aucune feuille, et je me pose sur le nez. Que suis-je ?|des lunettes;une paire de lunettes|On me porte pour mieux voir.|Les branches des lunettes passent derrière les oreilles.
Plus je travaille, plus je rapetisse, et j'efface les erreurs. Que suis-je ?|une gomme|J'accompagne souvent un crayon.|La gomme s'use en effaçant.
Noir quand on m'achète, rouge quand on m'utilise, gris quand on me jette. Que suis-je ?|le charbon;le charbon de bois|Je sers au barbecue.|Le charbon noir rougit en brûlant, puis devient cendre.
On me trouve une fois dans une minute, deux fois dans un moment, et jamais dans une heure. Que suis-je ?|m;lettre m|Regardez l'orthographe, pas le temps.|« Minute » contient un M, « moment » en contient deux, « heure » aucun.
Je commence la nuit et je termine le matin. Que suis-je ?|n;lettre n|Regardez les mots eux-mêmes.|« Nuit » commence par N et « matin » finit par N.
Pendant quel mois les gens dorment-ils le moins ?|février|Comptez les nuits.|Février est le mois le plus court : il a moins de nuits.
Où deux murs se rencontrent-ils toujours ?|au coin;dans un coin;à l'angle;au angle;angle;coin|On y met parfois un enfant puni.|Deux murs se rejoignent dans un coin.
Je sais ouvrir et fermer, mais je n'ai pas de mains. Que suis-je ?|une clé;une clef;une serrure;une porte|On me perd souvent.|La clé ouvre et ferme la serrure.
Je vous montre votre visage, mais je ne garde aucun souvenir de vous. Que suis-je ?|un miroir;une glace;un reflet|On me regarde pour se coiffer.|Le miroir ne montre que le présent.
Mon premier ronronne. Mon second se boit et tombe du ciel. Mon tout est la maison d'un roi.|château|Prononcez les deux mots l'un après l'autre.|Chat + eau = château.
Mon premier est un métal précieux. Mon second a des ailes et une auréole. Mon tout est un fruit.|orange|C'est aussi une couleur.|Or + ange = orange.
Mon premier est un petit légume rond et vert. Mon second s'entend. Mon tout nage.|poisson|Il a des écailles.|Pois + son = poisson.
Mon premier est une fleur qui pique. Mon second se boit. Mon tout pousse au bord des étangs.|roseau|Dans la fable, il plie mais ne rompt pas.|Rose + eau = roseau.
Mon premier est un arbre à aiguilles. Mon second sert à porter de l'eau. Mon tout sert au peintre.|pinceau|On le trempe dans la couleur.|Pin + seau = pinceau.
Mon premier est le contraire de haut. Mon second est le contraire de tard. Mon tout flotte.|bateau|Il a parfois des voiles.|Bas + tôt = bateau.
Mon premier vieillit en cave. Mon second pique la langue comme le citron. Mon tout assaisonne la salade.|vinaigre|Il va avec l'huile.|Vin + aigre = vinaigre.
Mon premier est le contraire de « sur ». Mon second est une céréale blanche. Mon tout aime le fromage.|souris|Le chat la poursuit.|Sous + riz = souris.
Mon premier ronronne. Mon second contient des fleurs. Mon tout se met sur la tête.|chapeau|On le retire pour saluer.|Chat + pot = chapeau.
Mon premier est l'ensemble de nos membres et de nos organes. Mon second est le contraire de laid. Mon tout est un oiseau noir.|corbeau|Dans la fable, il perd son fromage.|Corps + beau = corbeau.
`);
const PIEGES = lire(`
Le père de Julie a cinq filles. Quatre s'appellent Lala, Lélé, Lili et Lolo. Comment s'appelle la cinquième ?|Julie|Relisez le tout début.|C'est le père de Julie : la cinquième fille est donc Julie.
Un nénuphar double de surface chaque jour. Il couvre tout l'étang en 48 jours. En combien de jours en couvre-t-il la moitié ?|#47|Partez de la fin et reculez d'un jour.|S'il double chaque jour, il couvrait la moitié la veille : le 47e jour.
Une raquette et une balle coûtent 1,10 € ensemble. La raquette coûte 1 € de plus que la balle. Combien de centimes coûte la balle ?|#5|Ce n'est pas 10 : vérifiez l'écart.|La balle coûte 0,05 € et la raquette 1,05 € : le total fait 1,10 € et l'écart 1 €.
Cinq machines fabriquent 5 objets en 5 minutes. Combien de minutes faut-il à 100 machines pour fabriquer 100 objets ?|#5|Combien de temps faut-il à une seule machine pour un objet ?|Chaque machine fait un objet en 5 minutes. Cent machines en font cent en 5 minutes.
Une fille a autant de frères que de sœurs. Chacun de ses frères a deux fois plus de sœurs que de frères. Combien y a-t-il d'enfants ?|#7|Il y a une fille de plus que de garçons.|Quatre filles et trois garçons. Chaque fille a 3 sœurs et 3 frères, chaque garçon a 4 sœurs et 2 frères.
Une brique pèse un kilo plus une demi-brique. Combien de kilos pèse la brique ?|#2|À quoi correspond l'autre moitié ?|L'autre moitié pèse un kilo, donc la brique entière en pèse deux.
Un homme habite au dixième étage. Il descend en ascenseur, mais au retour il s'arrête au septième et finit à pied, sauf quand quelqu'un est avec lui. Pourquoi ?|il est petit;petit;trop petit;de petite taille;petite taille;nain;un enfant;pas assez grand;taille|Imaginez le panneau de boutons.|Il est trop petit pour atteindre les boutons au-dessus du septième.
Combien de fois écrit-on le chiffre 9 en écrivant tous les nombres de 1 à 100 ?|#20|N'oubliez pas la série des quatre-vingt-dix.|Dix fois dans les unités (9, 19… 99) et dix fois dans les dizaines (90 à 99).
Trois chats attrapent trois souris en trois minutes. Combien de chats faut-il pour attraper cent souris en cent minutes ?|#3|Ces trois chats attrapent une souris par minute.|À eux trois, ils en attrapent une par minute, donc cent en cent minutes.
Un train d'un kilomètre de long roule à 60 km/h et traverse un tunnel d'un kilomètre. Combien de minutes entre l'entrée de l'avant et la sortie de l'arrière ?|#2|Quelle distance l'avant du train parcourt-il ?|L'avant doit parcourir le tunnel plus la longueur du train : 2 km, à 1 km par minute.
Un père a 30 ans de plus que son fils. Dans 5 ans, il aura trois fois son âge. Quel âge a le fils aujourd'hui ?|#10|Dans 5 ans, l'écart de 30 ans sera deux fois l'âge du fils.|Dans 5 ans, l'écart (30) vaudra deux fois l'âge du fils : 15 ans. Il en a donc 10.
Combien d'animaux de chaque espèce Moïse a-t-il fait monter dans son arche ?|0;aucun;zéro;c'est Noé;Noé|Lisez bien le nom.|Aucun : l'arche est celle de Noé, pas de Moïse.
Un garçon est opéré à l'hôpital. Le chirurgien dit : « C'est mon fils ! » Pourtant, ce n'est pas son père. Qui est-ce ?|sa mère;la mère;mère;maman;sa maman;son deuxième père;son autre père;beau-père|Le mot « chirurgien » trompe.|C'est sa mère : elle est chirurgien.
Les pauvres en ont, les riches en manquent, et si on en mange, on meurt. Qu'est-ce que c'est ?|rien|C'est un mot de quatre lettres.|Les pauvres n'ont rien, les riches ne manquent de rien, et si l'on ne mange rien, on meurt.
Quel être marche sur quatre pattes le matin, deux à midi et trois le soir ?|l'homme;l'être humain;un humain;homme;humain|Le matin, le midi et le soir sont ceux d'une vie.|L'homme marche à quatre pattes bébé, sur deux jambes adulte, avec une canne quand il est vieux. C'est l'énigme du Sphinx.
Ce sont deux sœurs. La première fait naître la seconde, et la seconde fait naître la première. Qui sont-elles ?|jour et nuit;nuit et jour;la nuit et la journée;journée et nuit;le jour et la nuit;la nuit;jour|Elles se suivent toutes les vingt-quatre heures.|La journée et la nuit naissent chacune de l'autre. C'est une énigme de la Grèce antique.
Celui qui le fabrique n'en veut pas, celui qui l'achète ne s'en sert pas, celui qui s'en sert ne le sait pas. Qu'est-ce que c'est ?|un cercueil;une tombe;une urne|On n'en a besoin qu'une fois.|C'est un cercueil.
Plus on en fait, plus on en laisse derrière soi. Qu'est-ce que c'est ?|des pas;les pas;un pas;des traces de pas;des traces;des empreintes|Regardez le sable de la plage.|Plus on fait de pas, plus on en laisse derrière soi.
C'est une boîte sans charnière, sans clé et sans couvercle, qui cache un trésor doré. Qu'est-ce que c'est ?|un œuf|On la casse pour l'ouvrir.|La coquille de l'œuf cache un jaune doré.
Un homme est étendu au milieu d'un désert, sans une trace de pas autour. Près de lui, un sac resté fermé. Que contient le sac ?|un parachute|D'où l'homme est-il venu ?|Il est tombé d'un avion et son parachute ne s'est pas ouvert.
Roméo et Juliette sont étendus sur le sol, entourés d'eau et d'éclats de verre. Qui sont-ils ?|des poissons;poissons rouges;des poissons rouges;poisson|Ce ne sont pas des humains.|Ce sont deux poissons rouges, et leur bocal vient de tomber.
Au milieu d'un pré, au printemps, on trouve une carotte, deux boutons et un vieux chapeau. Personne ne les a jetés là. Qu'y avait-il avant ?|bonhomme de neige;un bonhomme de neige|Pensez à la saison précédente.|Un bonhomme de neige a fondu.
Il reste jusqu'à minuit la moitié du temps déjà écoulé depuis minuit dernier. Quelle heure est-il ?|#16|Partagez les 24 heures en trois parts égales.|Deux parts sont passées et une reste : 24 ÷ 3 = 8, donc 16 heures.
Une horloge met 5 secondes pour sonner 6 heures. Combien de secondes met-elle pour sonner midi ?|#11|Comptez les intervalles, pas les coups.|Six coups font 5 intervalles d'une seconde. Douze coups en font 11.
Il faut 12 minutes pour scier un tronc en 4 morceaux. Combien de minutes pour le scier en 8 morceaux ?|#28|Combien de coups de scie faut-il ?|Quatre morceaux demandent 3 coupes, soit 4 minutes chacune. Huit morceaux en demandent 7 : 28 minutes.
Un tiroir contient 10 chaussettes noires et 10 blanches. Dans le noir, combien faut-il en prendre pour être sûr d'avoir une paire de la même couleur ?|#3|Imaginez le pire tirage possible.|Avec deux, elles peuvent être différentes. La troisième ressemble forcément à l'une des deux.
Une basse-cour abrite des poules et des lapins : 10 têtes et 28 pattes. Combien y a-t-il de lapins ?|#4|Et si tous étaient des poules ?|Dix poules auraient 20 pattes. Les 8 pattes de plus viennent de 4 lapins.
Un prix de 100 € augmente de 20 %, puis baisse de 20 %. Quel est le prix final en euros ?|#96|La baisse se calcule sur le nouveau prix.|100 devient 120. La baisse de 20 % de 120 vaut 24 : il reste 96 €.
On peint un cube en rouge, puis on le découpe en 27 petits cubes égaux. Combien n'ont aucune face rouge ?|#1|Où se cache un cube qui n'a jamais vu le pinceau ?|Seul le petit cube du centre n'a pas été touché.
Quel nombre complète cette suite : 2, 3, 5, 9, 17… ?|#33|Regardez les écarts.|Les écarts doublent : 1, 2, 4, 8, puis 16. 17 + 16 = 33.
Quelle lettre complète cette suite : U, D, T, Q, C, S… ?|s;lettre s|Comptez à voix haute.|Un, deux, trois, quatre, cinq, six… sept : S.
Marc a deux fois l'âge de Léa. Il y a 5 ans, il avait trois fois son âge. Quel âge a Marc ?|#20|Essayez avec des âges ronds pour Léa.|Marc a 20 ans et Léa 10. Il y a 5 ans, ils avaient 15 et 5 ans.
Six personnes se serrent toutes la main une fois. Combien de poignées de main y a-t-il ?|#15|La première en serre 5, la suivante 4 nouvelles…|5 + 4 + 3 + 2 + 1 = 15.
Un tournoi à élimination directe réunit 32 joueurs. Combien de matchs faut-il jouer pour connaître le vainqueur ?|#31|Combien de joueurs faut-il éliminer ?|Chaque match élimine un joueur, et il faut en éliminer 31.
Je suis un nombre à deux chiffres. Mon premier chiffre est le double du second. Si on inverse mes chiffres, je perds 27. Qui suis-je ?|#63|Il n'y a que quatre candidats : 21, 42, 63 et 84.|63 − 36 = 27.
Un livre coûte 10 € plus la moitié de son prix. Combien d'euros coûte-t-il ?|#20|À quoi correspondent les 10 € ?|Les 10 € sont l'autre moitié du prix.
Un pot plein de miel pèse 500 g. À moitié plein, il pèse 300 g. Combien de grammes pèse le pot vide ?|#100|Combien pèse la moitié du miel ?|La moitié du miel pèse 200 g, donc tout le miel 400 g. Le pot pèse 100 g.
Deux mères et deux filles se partagent des pommes : une chacune, sans rien laisser. Combien de pommes au minimum ?|#3|Une personne peut être les deux à la fois.|Ce sont une grand-mère, sa fille et sa petite-fille : trois personnes.
Un avion met 1 heure 20 à l'aller et 80 minutes au retour. Qu'est-ce qui explique cette différence ?|rien;même durée;c'est pareil;pareil;même temps;aucune différence;il n'y en a pas;c'est la même chose;c'est la même durée;égal|Convertissez.|Il n'y a pas de différence : 1 heure 20 fait 80 minutes.
C'est l'enfant de votre père et de votre mère, mais ce n'est ni votre frère ni votre sœur. Qui est-ce ?|moi;vous;toi;c'est moi;moi-même;vous-même|Cherchez près de vous.|C'est vous.
Avec trois coups de couteau bien droits, en combien de parts au maximum peut-on couper une galette, sans déplacer les morceaux ?|#7|Les coupes ne passent pas forcément toutes par le centre.|Chaque coupe croise les précédentes en des points différents : 2, puis 4, puis 7 parts.
Un champ carré a un poteau à chaque coin et 7 poteaux sur chaque côté, coins compris. Combien de poteaux en tout ?|#24|Les coins servent à deux côtés.|4 × 7 = 28, moins les 4 coins comptés deux fois : 24.
Vous avez une seule allumette. Dans la pièce : une bougie, une lampe à huile et une cheminée. Qu'allumez-vous en premier ?|l'allumette;allumette|C'est encore plus simple que cela.|Sans allumette allumée, rien d'autre ne s'allume.
Une échelle de corde pend d'un bateau. L'eau couvre 2 barreaux, espacés de 20 cm. La marée monte de 60 cm. Combien de barreaux sont sous l'eau ?|#2|Que fait le bateau quand la mer monte ?|Le bateau monte avec la mer, et l'échelle avec lui.
Un berger a 17 moutons. Tous s'enfuient sauf 9. Combien lui en reste-t-il ?|#9|Aucun calcul.|« Tous sauf 9 » : il en reste 9.
Vous doublez le deuxième d'une course. À quelle place êtes-vous ?|deuxième;2;second;seconde;2e|Vous prenez la place de quelqu'un.|Vous prenez la place du deuxième. Le premier est toujours devant.
Une voiture et sa roue de secours font 20 000 km en utilisant ses 5 pneus autant les uns que les autres. Combien de kilomètres fait chaque pneu ?|#16000|Quatre pneus roulent à la fois.|4 × 20 000 = 80 000 km de pneu, à partager entre 5 pneus : 16 000.
Un médecin vous donne 3 comprimés, à prendre un toutes les demi-heures. Au bout de combien de minutes avez-vous pris le dernier ?|#60|Le premier se prend tout de suite.|0, 30 et 60 minutes.
`);
const EXPERT = lire(`
Quel nombre vient ensuite : 1, 11, 21, 1211, 111221… ?|#312211|Lisez chaque nombre à voix haute, chiffre par chiffre.|Chaque nombre décrit le précédent. 111221 se lit « trois 1, deux 2, un 1 » : 312211.
Quatre personnes traversent un pont de nuit avec une seule lampe, à deux au plus, au pas du plus lent. Seules, elles mettent 1, 2, 5 et 10 minutes. Combien de minutes au minimum pour que toutes passent ?|#17|Les deux plus lentes doivent traverser ensemble.|1 et 2 passent (2), 1 revient (1), 5 et 10 passent (10), 2 revient (2), 1 et 2 passent (2) : 17.
Une pastèque de 10 kg contient 99 % d'eau. Au soleil, elle n'en contient plus que 98 %. Combien de kilos pèse-t-elle ?|#5|Suivez la matière sèche, qui ne change pas.|Il y a 100 g de matière sèche. Ils valaient 1 % du poids, ils en valent 2 % : le poids est de 5 kg.
Parmi 12 pièces identiques, une fausse est plus lourde ou plus légère, on ne sait pas. Combien de pesées au minimum, avec une balance à deux plateaux, pour toujours la trouver ?|#3|Combien de cas possibles, et combien de résultats par pesée ?|Il y a 24 cas. Deux pesées ne distinguent que 9 cas, trois en distinguent 27, et une méthode en trois existe.
Par combien de zéros se termine le produit 1 × 2 × 3 × … × 100 ?|#24|Chaque zéro vient d'un 2 et d'un 5. Les 5 sont les plus rares.|20 multiples de 5, plus 4 multiples de 25 qui apportent un 5 de plus : 24.
Une bouteille sur 1 000 est contaminée. Une bandelette réagit à la moindre goutte, mais ne sert qu'une fois et donne son résultat le lendemain. Combien de bandelettes suffisent pour trouver la bouteille en un seul jour ?|#10|Numérotez les bouteilles en base 2.|Chaque bandelette teste un chiffre binaire du numéro. 2 puissance 10 = 1 024, donc 10 suffisent.
Vous avez deux œufs et un immeuble de 100 étages. Combien d'essais au pire faut-il, avec la meilleure méthode, pour trouver le premier étage d'où un œuf se casse ?|#14|Réduisez l'écart d'un étage à chaque essai.|On essaie 14, puis 14 + 13, puis + 12… Comme 14 + 13 + … + 1 = 105, 14 essais suffisent, et 13 ne couvrent que 91 étages.
SEND + MORE = MONEY. Chaque lettre cache un chiffre différent, et aucun nombre ne commence par 0. Combien vaut MONEY ?|#10652|M ne peut valoir qu'un seul chiffre.|M = 1, O = 0, S = 9. On trouve 9567 + 1085 = 10652.
Quel est l'angle, en degrés, entre les deux aiguilles d'une horloge à 3 h 15 ?|#7,5|La petite aiguille a déjà avancé.|En 15 minutes, l'aiguille des heures avance d'un quart de 30°, soit 7,5°. Celle des minutes est pile sur le 3.
Trois portes : une voiture et deux chèvres. Vous en choisissez une. L'animateur, qui sait tout, en ouvre une autre avec une chèvre. Quelle est la probabilité de gagner si vous changez de porte ?|2/3;deux tiers;66;67;66 %;67 %;66,6;66,7;0,66;0,67;2 sur 3;deux chances sur trois;2 chances sur 3|Quand votre premier choix est-il mauvais ?|Le premier choix est mauvais deux fois sur trois. Dans ces cas, changer fait gagner.
Cent casiers fermés. La 1re personne change tous les casiers, la 2e un sur deux, la 3e un sur trois, et ainsi de suite jusqu'à la 100e. Combien de casiers restent ouverts ?|#10|Combien de fois touche-t-on au casier numéro 12 ? Et au 9 ?|Un casier reste ouvert s'il a un nombre impair de diviseurs. Ce sont les carrés : 1, 4, 9… 100, soit 10.
Cent personnes numérotées sont en cercle. Le 1 élimine le 2, le 3 élimine le 4, et ainsi de suite en tournant. Quel numéro reste le dernier ?|#73|Essayez avec 4, puis 8 personnes : que remarquez-vous ?|Avec une puissance de 2, le premier à jouer gagne. Après 36 éliminations, il reste 64 personnes et c'est au 73 de jouer.
Trois boîtes : pommes, poires, mélange. Toutes les étiquettes sont fausses. Combien de fruits faut-il sortir au minimum, sans regarder dedans, pour tout remettre en ordre ?|#1|Choisissez bien la boîte.|On pioche dans la boîte « mélange ». Elle ne contient qu'une sorte de fruit, et les deux autres s'en déduisent.
On additionne tous les chiffres écrits dans les nombres de 1 à 100. Quel total obtient-on ?|#901|Associez 0 et 99, 1 et 98, 2 et 97…|De 0 à 99, chaque paire donne 18 : 50 × 18 = 900. On ajoute 1 pour le nombre 100.
Combien y a-t-il de carrés, de toutes tailles, sur un échiquier de 8 cases sur 8 ?|#204|Comptez taille par taille.|64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 204.
Un quartier en damier compte 4 pâtés de maisons sur 4. On va d'un coin au coin opposé en n'avançant que vers la droite ou vers le bas, soit 8 pas. Combien de chemins différents ?|#70|Il s'agit de choisir quels pas vont vers la droite.|On choisit 4 pas vers la droite parmi 8 : 70 façons.
Deux trains distants de 100 km foncent l'un vers l'autre à 50 km/h chacun. Une mouche fait l'aller-retour entre eux à 75 km/h jusqu'à la rencontre. Combien de kilomètres parcourt-elle ?|#75|Combien de temps vole-t-elle ?|Les trains se rejoignent en une heure. La mouche vole une heure à 75 km/h.
Quel nombre vient ensuite : 2, 12, 36, 80, 150… ?|#252|Cherchez un carré et un cube.|Ce sont 1 + 1, 4 + 8, 9 + 27, 16 + 64, 25 + 125, puis 36 + 216 = 252.
Dans un nombre à 4 chiffres, le premier est le tiers du deuxième, le troisième est la somme des deux premiers, et le dernier est le triple du deuxième. Quel est ce nombre ?|#1349|Le dernier est au plus 9.|Le deuxième vaut donc 3, le premier 1, le troisième 4 et le dernier 9.
On peint un cube, puis on le découpe en 125 petits cubes égaux. Combien n'ont aucune face peinte ?|#27|Retirez une couche partout.|L'intérieur est un cube de 3 de côté : 27.
Quel est le plus petit nombre divisible à la fois par tous les nombres de 1 à 10 ?|#2520|Gardez la plus grande puissance de chaque nombre premier.|8 × 9 × 5 × 7 = 2 520.
« Le produit des âges de mes trois filles est 36, et leur somme est le numéro de la maison d'en face. » Le visiteur regarde le numéro et dit que cela ne suffit pas. « L'aînée joue du piano. » Quel âge a l'aînée ?|#9|Deux séries d'âges donnent la même somme.|1, 6, 6 et 2, 2, 9 font toutes deux 13. Comme il y a une seule aînée, les âges sont 2, 2 et 9.
Une corde entoure exactement la Terre à l'équateur. On l'allonge d'un mètre et on l'écarte partout de la même hauteur. À combien de centimètres du sol se trouve-t-elle, à l'unité près ?|16;15;15,9;15,92;16 cm|La taille de la Terre ne compte pas.|La hauteur vaut 1 mètre divisé par 2π, soit environ 16 cm, quelle que soit la taille de la boule.
Deux bougies de même hauteur, allumées ensemble, brûlent l'une en 4 heures, l'autre en 5 heures. Au bout de combien de minutes l'une est-elle deux fois plus haute que l'autre ?|#200|Écrivez la hauteur restante de chacune.|On résout 1 − t/5 = 2 × (1 − t/4). On trouve t = 10/3 d'heure, soit 200 minutes.
Dix prisonniers en file portent un chapeau noir ou blanc et ne voient que ceux de devant. Chacun, du dernier au premier, annonce une couleur. Avec la meilleure entente, combien sont sûrs de deviner juste ?|#9|Le dernier peut se sacrifier pour donner une information.|Le dernier annonce la parité des chapeaux noirs qu'il voit. Tous les autres en déduisent leur couleur.
Combien de diagonales a un polygone à 12 côtés ?|#54|De chaque sommet, combien en part-il ?|Neuf par sommet, soit 12 × 9 = 108, et chacune est comptée deux fois : 54.
Quel est le chiffre des unités de 7 puissance 100 ?|#1|Calculez les premières puissances et guettez la répétition.|Les unités se répètent : 7, 9, 3, 1. Comme 100 est un multiple de 4, on tombe sur 1.
Par combien de zéros se termine le produit 1 × 2 × 3 × … × 1 000 ?|#249|Comptez les multiples de 5, de 25, de 125, de 625.|200 + 40 + 8 + 1 = 249.
On fait un trajet à 60 km/h et le retour à 40 km/h. Quelle est la vitesse moyenne, en km/h, sur l'aller-retour ?|#48|Ce n'est pas 50 : prenez une distance de 120 km.|Pour 120 km, on met 2 h puis 3 h. 240 km en 5 h font 48 km/h.
En 24 heures, combien de fois les deux aiguilles d'une horloge se superposent-elles ?|#22|En 12 heures, ce n'est pas 12.|La grande aiguille fait 11 tours de plus que la petite en 12 heures. Cela fait 11 rencontres, donc 22 en 24 heures.
Quelle est la somme de tous les nombres inférieurs à 1 000 qui sont multiples de 3 ou de 5 ?|#233168|Additionnez les deux séries, puis retirez ce qui compte double.|166 833 + 99 500 − 33 165 = 233 168.
On lance deux dés. On sait que l'un au moins affiche 6. Quelle est la probabilité que l'autre affiche aussi 6 ?|1/11;un onzième;1 sur 11;une chance sur onze;1 chance sur 11|Ce n'est pas 1/6 : comptez les cas.|Il y a 11 lancers avec au moins un 6, et un seul avec deux 6.
Combien de nombres entre 1 et 1 000 contiennent au moins une fois le chiffre 7 ?|#271|Comptez plutôt ceux qui n'en contiennent pas.|De 0 à 999, 9 × 9 × 9 = 729 nombres n'ont pas de 7. Il en reste 271.
Un escargot est au fond d'un puits de 30 mètres. Le jour il monte de 5 mètres, la nuit il glisse de 3. Quel jour sort-il ?|#14|Le dernier jour, il ne glisse plus.|Il gagne 2 mètres par jour. Au matin du 14e jour, il est à 26 mètres et sort dans la journée.
`);

// Suite des énigmes, rangée par genre : `fam` sert à varier les genres dans une même manche.
const Textes = require("./enigmes/textes.js"), Mots = require("./enigmes/mots.js");
const champs = (t) => t.trim().split("\n").map((l) => l.split("|"));
const nu = (s) => s.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[^a-z]/g, ""), trie = (s) => [...nu(s)].sort().join("");
const suite = (t, fam) => lire(t).map((x) => ({ ...x, q: x.q.includes("?") ? x.q : x.q + " Que suis-je ?", e: x.e || x.i, fam: /comble/.test(x.q) ? "comble" : /la suite|vient ensuite/.test(x.q) ? "suite" : fam }));
const syllabe = new Map(champs(Mots.SYLLABES));
const charades = champs(Mots.CHARADES).map(([r, s, tout]) => {
  const l = s.split("+"), rang = ["premier", "deuxième", "troisième"]; if (l.length === 2) rang[1] = "second";
  return { q: l.map((x, i) => `Mon ${rang[i]} ${syllabe.get(x)}.`).join(" ") + ` Mon tout ${tout}.`, r: r.split(";"), i: `Mon premier est « ${l[0]} ».`, e: `${l.map((x) => `« ${x} »`).join(" + ")} : à l'oreille, on entend « ${r.split(";")[0]} ».`, fam: "charade" };
});
const doubles = champs(Mots.DOUBLES).map(([r, a, b]) => ({ q: `Un seul mot pour deux définitions : « ${a} » et « ${b} ». Lequel ?`, r: r.split(";"), i: `Il a ${nu(r.split(";")[0]).length} lettres et commence par « ${r[0].toUpperCase()} ».`, e: `Le mot « ${r.split(";")[0]} » a les deux sens.`, fam: "double" }));
// ce qu'il faut faire pour passer du premier mot au second ; null si aucune consigne simple ne convient
function consigne(a, b) {
  const x = nu(a), y = nu(b), sans = (s, i) => s.slice(0, i) + s.slice(i + 1), mot = `« ${a} »`;
  if (x === y) return null;
  if (x.length === y.length) return [...x].filter((c, i) => c !== y[i]).length === 1 ? `Changez une seule lettre au mot ${mot}` : trie(a) === trie(b) ? `Mélangez toutes les lettres du mot ${mot}` : null;
  const [p, g] = x.length < y.length ? [x, y] : [y, x], plus = p === x; if (g.length - p.length !== 1) return null;
  const l = [...g].map((_, i) => sans(g, i));
  if (l.includes(p)) return plus ? `Ajoutez une lettre au mot ${mot}, sans changer l'ordre des autres` : `Retirez une lettre au mot ${mot}, sans changer l'ordre des autres`;
  return l.some((s) => trie(s) === trie(p)) ? (plus ? `Ajoutez une lettre au mot ${mot}, puis mélangez le tout` : `Retirez une lettre au mot ${mot}, puis mélangez les autres`) : null;
}
const lettres = champs(Mots.LETTRES).map(([m, d]) => { const [a, b] = m.split(">"); return { q: `${consigne(a, b)}. Définition : ${d}. Quel mot obtient-on ?`, r: [b], i: `Il commence par « ${b[0].toUpperCase()} ». Les accents ne comptent pas.`, e: `« ${a} » devient « ${b} ».`, fam: "lettres" }; });
const TOUTES = [null,
  [...DEVINETTES.map((x) => ({ ...x, fam: /^Mon premier/.test(x.q) ? "charade" : "" })), ...suite(Textes.DEVINETTES, ""), ...charades, ...lettres],
  [...PIEGES.map((x) => ({ ...x, fam: /suite/.test(x.q) ? "suite" : "" })), ...suite(Textes.PIEGES, ""), ...doubles],
  [...EXPERT.map((x) => ({ ...x, fam: /vient ensuite/.test(x.q) ? "suite" : "" })), ...suite(Textes.EXPERT, "")]];

module.exports = ({ alea, norme, empreinte }) => {
  const P = ["Awa", "Léo", "Inès", "Tom", "Zoé", "Hugo", "Lina", "Malik", "Sara", "Paul"];
  const nb = (q, r, i, e) => ({ q, r: ["#" + r], i, e });
  /* ---------- niveau 2 : petites énigmes à nombres variables ---------- */
  const VARIABLES = [
    function bassecour(r) { const l = r.e(3, 12), p = r.e(3, 12), t = l + p; return nb(`Un enclos abrite des poules et des lapins : ${t} têtes et ${4 * l + 2 * p} pattes. Combien y a-t-il de lapins ?`, l, "Et si tous étaient des poules ?", `${t} poules auraient ${2 * t} pattes. Les ${2 * l} pattes de plus viennent de ${l} lapins, à deux pattes de plus chacun.`); },
    function ages(r) { const k = r.e(3, 5), f = r.e(3, 9), n = r.e(2, 6), p = k * f, a = p - f; if (a < 20 || a > 40 || f <= n) return null; return nb(`Une mère a ${a} ans de plus que sa fille. Dans ${n} ans, elle aura ${k} fois l'âge de sa fille. Quel âge a la fille aujourd'hui ?`, f - n, `Dans ${n} ans, l'écart vaudra ${k - 1} fois l'âge de la fille.`, `L'écart de ${a} ans vaut ${k - 1} fois l'âge de la fille dans ${n} ans, soit ${f} ans. Elle a donc ${f - n} ans.`); },
    function puits(r) { const m = r.e(3, 6), g = r.e(1, m - 1), j = r.e(5, 12), h = (j - 1) * (m - g) + m; return nb(`Un escargot est au fond d'un puits de ${h} mètres. Le jour il monte de ${m} mètres, la nuit il glisse de ${g}. Au bout de combien de jours sort-il ?`, j, "Le dernier jour, il sort avant de glisser.", `Après ${j - 1} jours et nuits, il est à ${(j - 1) * (m - g)} mètres. Le ${j}e jour, il monte de ${m} mètres et sort.`); },
    function ecart(r) { const j = r.e(5, 30), d = r.e(2, 9), k = r.e(2, 4), a = j + d; return nb(`Deux cousins ont ${j + a} ans à eux deux, et ${d} ans d'écart. Quel âge aura l'aîné dans ${k} ans ?`, a + k, "Retirez l'écart, puis partagez en deux.", `Sans l'écart, ils auraient ${2 * j} ans à deux, soit ${j} ans chacun. L'aîné a donc ${a} ans, et ${a + k} dans ${k} ans.`); },
    function pieces(r) { const n = r.e(6, 15), d = r.e(2, n - 2); return nb(`Une tirelire contient ${n} pièces, seulement de 1 € et de 2 €, pour ${n + d} € en tout. Combien y a-t-il de pièces de 2 € ?`, d, "Et si toutes valaient 1 € ?", `${n} pièces de 1 € feraient ${n} €. Les ${d} € de plus viennent de ${d} pièces de 2 €.`); },
    function poteaux(r) { const n = r.e(5, 15), d = r.e(2, 9); return nb(`On plante des poteaux en ligne droite, un tous les ${d} mètres. Il y a ${(n - 1) * d} mètres du premier au dernier. Combien y a-t-il de poteaux ?`, n, "Il y a un poteau à chaque bout.", `${(n - 1) * d} ÷ ${d} = ${n - 1} intervalles, donc ${n} poteaux.`); },
    function jours(r) { const J = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], j = r.e(0, 6), n = r.e(30, 300), f = J[(j + n) % 7]; if (n % 7 === 0) return null; return { q: `Nous sommes ${J[j]}. Quel jour serons-nous dans ${n} jours ?`, r: [f], i: "Retirez toutes les semaines entières.", e: `${n} jours font ${Math.floor(n / 7)} semaines et ${n % 7} jour${n % 7 > 1 ? "s" : ""} : ${f}.` }; },
    function robinets(r) { const [a, b, t] = r.un([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [5, 20, 4], [6, 30, 5], [12, 24, 8], [20, 30, 12], [7, 42, 6], [8, 24, 6], [9, 18, 6], [15, 30, 10]]), [x, y] = r.mix([a, b]); return nb(`Un robinet remplit une cuve en ${x} minutes, un autre en ${y} minutes. En combien de minutes la remplissent-ils ensemble ?`, t, "Quelle part de la cuve chacun remplit-il en une minute ?", `En ${a * b} minutes, ils rempliraient ${b} cuves et ${a} cuves, soit ${a + b}. Une seule cuve prend donc ${t} minutes.`); },
    function morceaux(r) { const a = r.e(3, 5), t = r.e(2, 6), b = r.e(6, 10); return nb(`Il faut ${(a - 1) * t} minutes pour couper une corde en ${a} morceaux. Combien de minutes pour la couper en ${b} morceaux, au même rythme ?`, (b - 1) * t, "Comptez les coupes.", `${a} morceaux demandent ${a - 1} coupes, soit ${t} minutes chacune. ${b} morceaux demandent ${b - 1} coupes : ${(b - 1) * t} minutes.`); },
  ];
  /* ---------- niveau 3 : énigmes fabriquées, dont l'unique solution est vérifiée ---------- */
  const perm = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => perm([...l.slice(0, i), ...l.slice(i + 1)]).map((p) => [x, ...p])));
  const P4 = perm([0, 1, 2, 3]), et = (l) => l.slice(0, -1).join(", ") + " et " + l.at(-1);
  const LOGIQUE = [
    function restes(r) {
      const m = r.un([[3, 4, 5], [3, 5, 7], [4, 5, 7], [2, 5, 9], [5, 7, 8], [4, 7, 9]]), M = m[0] * m[1] * m[2], x = r.e(12, M - 1), c = m.map((k) => x % k);
      if (c.includes(0) || new Set(c).size === 1) return null;
      return nb(`Je suis un nombre inférieur à ${M}. Si on me divise par ${m[0]}, il reste ${c[0]} ; par ${m[1]}, il reste ${c[1]} ; par ${m[2]}, il reste ${c[2]}. Qui suis-je ?`, x, `Écrivez les nombres qui donnent un reste de ${c[2]} par ${m[2]}, puis éliminez.`, m.map((k, i) => `${x} = ${k} × ${Math.floor(x / k)} + ${c[i]}`).join(" ; ") + ". C'est le seul en dessous de " + M + ".");
    },
    function course(r) {
      const n = r.mix(P).slice(0, 5), pl = r.mix([0, 1, 2, 3, 4]), P5 = perm([0, 1, 2, 3, 4]), I = [];
      for (let a = 0; a < 5; a++) { for (let b = 0; b < 5; b++) if (a !== b) { const d = pl[b] - pl[a];
        if (d > 0) I.push({ t: `${n[a]} arrive avant ${n[b]}.`, f: (s) => s[a] < s[b] });
        if (d === 2) I.push({ t: `Une seule personne arrive entre ${n[a]} et ${n[b]}.`, f: (s) => Math.abs(s[a] - s[b]) === 2 });
        if (Math.abs(d) > 1 && a < b) I.push({ t: `${n[a]} et ${n[b]} n'arrivent pas l'un juste après l'autre.`, f: (s) => Math.abs(s[a] - s[b]) > 1 }); }
        if (pl[a] > 0 && pl[a] < 4) I.push({ t: `${n[a]} n'arrive ni en tête ni en queue.`, f: (s) => s[a] > 0 && s[a] < 4 }); }
      let reste = P5, pris = []; for (const x of r.mix(I)) { const s = reste.filter(x.f); if (s.length < reste.length) { reste = s; pris.push(x); } if (reste.length === 1) break; }
      if (reste.length !== 1) return null;
      for (let i = pris.length - 1; i >= 0; i--) { const l = pris.filter((_, j) => j !== i); if (P5.filter((s) => l.every((x) => x.f(s))).length === 1) pris.splice(i, 1); }
      if (pris.length < 4) return null;
      const k = r.e(0, 4), ordre = [0, 1, 2, 3, 4].map((p) => n[pl.indexOf(p)]);
      return { q: `${et(n)} font une course, sans ex æquo. ${pris.map((x, i) => `(${i + 1}) ${x.t}`).join(" ")} Qui arrive en position ${k + 1} ?`, r: [ordre[k]], i: "Tracez cinq cases, de la première à la dernière place, et barrez ce qui est impossible.", e: `Dans l'ordre : ${ordre.join(", ")}.` };
    },
    function menteurs(r) {
      const n = r.mix(P).slice(0, 4);
      for (let t = 0; t < 400; t++) {
        const dits = n.map((x, i) => { const [a, b] = r.mix([0, 1, 2, 3].filter((j) => j !== i)); return r.un([
          { t: `${n[a]} ment.`, f: (v) => !v[a] }, { t: `${n[a]} et ${n[b]} mentent tous les deux.`, f: (v) => !v[a] && !v[b] }, { t: `Un seul de nous quatre dit la vérité.`, f: (v) => v.filter(Boolean).length === 1 },
          { t: `${n[a]} et ${n[b]} sont du même genre.`, f: (v) => v[a] === v[b] }, { t: `${n[a]} ou ${n[b]} ment, mais pas les deux.`, f: (v) => v[a] !== v[b] }, { t: `Au moins deux d'entre nous mentent.`, f: (v) => v.filter((z) => !z).length >= 2 }]); });
        if (new Set(dits.map((d) => d.t)).size < 4) continue;
        const l = []; for (let m = 0; m < 16; m++) { const v = [0, 1, 2, 3].map((i) => !!(m >> i & 1)); if (dits.every((d, i) => d.f(v) === v[i])) l.push(v); }
        if (l.length !== 1) continue;
        const vrais = n.filter((_, i) => l[0][i]), faux = n.filter((_, i) => !l[0][i]), un = vrais.length === 1 ? vrais : faux.length === 1 ? faux : null;
        if (!un) continue;
        return { q: `Sur une île, chacun dit toujours la vérité ou ment toujours. ${n.map((x, i) => `${x} : « ${dits[i].t} »`).join(" ")} Un seul des quatre ${un === vrais ? "dit la vérité" : "ment"} : qui ?`, r: un, i: `Supposez que ${n[0]} dit la vérité et cherchez une contradiction.`, e: `Seule possibilité sans contradiction : ${et(vrais.length > 1 ? vrais : ["", vrais[0]]).replace(/^ et /, "")} ${vrais.length > 1 ? "disent" : "dit"} la vérité, ${et(faux.length > 1 ? faux : ["", faux[0]]).replace(/^ et /, "")} ${faux.length > 1 ? "mentent" : "ment"}.` };
      }
    },
    function maisons(r) {
      // quatre maisons en ligne : habitant, couleur, animal
      const n = r.mix(P).slice(0, 4), c = r.mix(["rouge", "verte", "bleue", "jaune", "blanche"]).slice(0, 4), a = r.mix(["le chat", "le chien", "le perroquet", "la tortue", "le lapin", "le cheval"]).slice(0, 4), G = [n, c, a];
      const vrai = [0, 1, 2].map(() => r.un(P4)); // vrai[g][k] : maison de l'élément k
      const dit = (g, k) => (g === 0 ? n[k] : g === 1 ? `l'habitant de la maison ${c[k]}` : `le propriétaire ${/^le /.test(a[k]) ? "du " + a[k].slice(3) : "de " + a[k]}`), maj = (s) => s[0].toUpperCase() + s.slice(1), I = [];
      for (let g = 0; g < 3; g++) for (let k = 0; k < 4; k++) {
        const m = vrai[g][k]; if (m === 0 || m === 3) I.push({ p: 1, t: `${maj(dit(g, k))} habite à une extrémité.`, f: (s) => s[g][k] === 0 || s[g][k] === 3 });
        I.push({ p: 1, t: `${maj(dit(g, k))} n'habite pas la maison ${[1, 2, 3, 4].filter((x) => x !== m + 1)[r.e(0, 2)]}.`, x: 1, g, k });
        for (let h = 0; h < 3; h++) for (let j = 0; j < 4; j++) if (h !== g) { const d = vrai[h][j] - m;
          if (d === 0 && h > g) I.push({ p: 2, t: g === 0 && h === 1 ? `${n[k]} habite la maison ${c[j]}.` : g === 0 ? `${n[k]} possède ${a[j]}.` : `${maj(a[j])} vit dans la maison ${c[k]}.`, f: (s) => s[h][j] === s[g][k] });
          if (d === 1) I.push({ p: 3, t: `${maj(dit(g, k))} est juste à gauche ${dit(h, j).replace(/^l'/, "de l'").replace(/^le /, "du ").replace(/^(?=[A-ZÉ])/, "de ").replace(/^de (?=[AEIÉ])/, "d'")}.`, f: (s) => s[h][j] === s[g][k] + 1 });
          if (Math.abs(d) === 1) I.push({ p: 3, t: `${maj(dit(g, k))} et ${dit(h, j)} sont voisins.`, f: (s) => Math.abs(s[h][j] - s[g][k]) === 1 }); } }
      for (const x of I) if (x.x) { const z = +x.t.match(/(\d)\.$/)[1] - 1; x.f = (s) => s[x.g][x.k] !== z; }
      const tout = []; for (const x of P4) for (const y of P4) for (const z of P4) tout.push([x, y, z]);
      let reste = tout; const pris = [];
      for (const x of r.mix(I).sort((x, y) => y.p - x.p + (r() - 0.5) * 3)) { if (pris.length > 8) break; const s = reste.filter(x.f); if (s.length < reste.length) { reste = s; pris.push(x); } if (reste.length === 1) break; }
      if (reste.length !== 1) return null;
      for (let i = pris.length - 1; i >= 0; i--) { const l = pris.filter((_, j) => j !== i); if (tout.filter((s) => l.every((x) => x.f(s))).length === 1) pris.splice(i, 1); }
      const k = r.e(0, 3), qui = n[vrai[0].indexOf(vrai[2][k])], indices = r.mix(pris);
      if (indices.length < 4 || indices.some((x) => x.t === `${qui} possède ${a[k]}.`)) return null;
      const ligne = [0, 1, 2, 3].map((m) => `${n[vrai[0].indexOf(m)]} (${c[vrai[1].indexOf(m)]}, ${a[vrai[2].indexOf(m)]})`);
      return { q: `Quatre maisons en ligne, numérotées de 1 à 4 de gauche à droite : ${et(c)}. ${et(r.mix(n))} y habitent, chacun avec un animal : ${et(a)}. ${indices.map((x, i) => `(${i + 1}) ${x.t}`).join(" ")} Qui possède ${a[k]} ?`, r: [qui], i: "Dessinez les quatre maisons et commencez par les indices sur leur place.", e: `De gauche à droite : ${ligne.join(" ; ")}.` };
    },
    function coffre(r) {
      const code = r.mix([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), note = (x, y) => { let b = 0, m = 0; for (let i = 0; i < 3; i++) if (x[i] === y[i]) b++; else if (y.includes(x[i])) m++; return b * 10 + m; };
      const tout = []; for (let x = 0; x < 1000; x++) { const t = [...String(x).padStart(3, "0")].map(Number); if (new Set(t).size === 3) tout.push(t); }
      let reste = tout; const l = [];
      for (let e = 0; e < 40 && reste.length > 1 && l.length < 6; e++) { const t = r.un(tout), v = note(t, code); if (v >= 20 || v === 11) continue; const s = reste.filter((c) => note(t, c) === v); if (s.length < reste.length * 0.8) { reste = s; l.push([t, v]); } }
      if (reste.length !== 1 || l.length < 3) return null;
      const dire = (v) => ({ 0: "aucun chiffre juste", 1: "un chiffre juste, mal placé", 2: "deux chiffres justes, mal placés", 3: "trois chiffres justes, tous mal placés", 10: "un chiffre juste, bien placé", 12: "trois chiffres justes, un seul bien placé" })[v];
      return { q: `Un coffre s'ouvre avec trois chiffres différents. ${l.map(([t, v]) => `${t.join(" ")} : ${dire(v)}.`).join(" ")} Quel est le code ?`, r: [code.join("")], code: true, i: l.some((x) => x[1] === 0) ? "Commencez par barrer les chiffres de l'essai où rien n'est juste." : "Comparez les essais qui ont un chiffre en commun.", e: `Le code est ${code.join(" ")}. C'est le seul qui respecte tous les essais.` };
    },
  ];
  const NIVEAUX = [null, { n: 10, duree: 45, l: TOUTES[1], g: [], part: 0, max: { charade: 3, lettres: 3, comble: 1 } }, { n: 8, duree: 100, l: TOUTES[2], g: VARIABLES, part: 0.15, max: { double: 4, suite: 1 } }, { n: 5, duree: 300, l: TOUTES[3], g: LOGIQUE, part: 0.4, max: { suite: 1 } }];
  const maj = (s) => s[0].toUpperCase() + s.slice(1);
  const cle = (x) => (x.k ||= empreinte("enigme:" + x.q)), GENERE = 10000;
  // t = 0 : tirage au hasard selon la graine ; t de 1 à 9 999 : énigme écrite numéro t ; au-delà : énigme fabriquée
  function fabrique(graine, n, i, t) {
    const N = NIVEAUX[n], r = alea(`${graine}/enigme${n}/${i}/${t}`); let x = null, fam = "";
    if (t >= GENERE) for (let e = 0; e < 60 && !x; e++) { const f = r.un(N.g.length ? N.g : [() => null]); x = f(r); if (x && x.r[0][0] === "#" && +x.r[0].slice(1) < 1) x = null; fam = f.name; }
    if (!x) { x = t > 0 && t <= N.l.length ? N.l[t - 1] : alea(`${graine}/enigme${n}`).mix(N.l)[i]; fam = x.fam; }
    const nombre = x.r[0][0] === "#", reponse = nombre ? x.r[0].slice(1).replace(/\B(?=(\d{3})+$)/g, "\u202f") : maj(x.r[0]);
    const libre = nombre ? { nb: +x.r[0].slice(1).replace(",", ".") } : { ok: [...new Set(x.r.map(norme))], non: [], souple: !x.code, code: !!x.code };
    return { d: "enigme", q: x.q, c: [reponse], bon: 0, reponse, k: empreinte("enigme:" + x.q), fam, theme: "", libre, indice: x.i, duree: N.duree, e: { court: x.e, detail: [x.e], autres: [], aussi: [] } };
  }
  // Choisit une manche : d'abord des énigmes jamais vues, puis celles vues il y a le plus longtemps.
  // `rang` : empreinte -> ancienneté (0 : la plus ancienne). Au plus une fois la même réponse par manche.
  function choisir(graine, n, rang) {
    const N = NIVEAUX[n], pris = new Set(), rep = new Set(), fam = {}, l = N.l.map((x, j) => ({ x, t: j + 1, a: rang.has(cle(x)) ? rang.get(cle(x)) : -1, h: Math.random() })).sort((a, b) => a.a - b.a || a.h - b.h);
    return Array.from({ length: N.n }, (_, i) => {
      // stock écrit épuisé : au lieu de répéter, on fabrique
      const neuf = l.some((c) => c.a < 0 && !pris.has(c.t));
      if (Math.random() < N.part || (N.g.length && !neuf)) for (let e = 0; e < 60; e++) { const t = GENERE + e, q = fabrique(graine, n, i, t); if (rang.has(q.k) || pris.has(q.k) || (e < 40 && fam[q.fam])) continue; pris.add(q.k); fam[q.fam] = 1; return t; }
      const bon = (c, strict) => !pris.has(c.t) && (!neuf || c.a < 0) && (!strict || (!rep.has(norme(c.x.r[0])) && (fam[c.x.fam] || 0) < (N.max[c.x.fam] || 99)));
      const c = l.find((c) => bon(c, true)) || l.find((c) => bon(c, false));
      pris.add(c.t); if (c.x.r[0][0] !== "#") rep.add(norme(c.x.r[0])); fam[c.x.fam] = (fam[c.x.fam] || 0) + 1;
      return c.t;
    });
  }
  return { NIVEAUX, fabrique, choisir, nombre: (n) => NIVEAUX[n].n };
};
