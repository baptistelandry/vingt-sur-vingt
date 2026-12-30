// Jeux de mots des énigmes de niveau 1. Les énoncés, indices et explications sont composés par questions/enigmes.js.

// Charades. Chaque syllabe et sa définition, qui suit « Mon premier… »
const SYLLABES = `
chat|ronronne sur le canapé
eau|coule du robinet
pot|contient des fleurs
or|est un métal précieux
riz|est une petite céréale blanche
pain|sort du four du boulanger
pin|est un arbre à aiguilles
la|est une note de musique, juste après sol
mi|est une note de musique, entre ré et fa
mou|est le contraire de dur
lin|est une plante dont on fait du tissu
thon|est un gros poisson souvent vendu en boîte
drap|se met sur le matelas
gond|permet à la porte de tourner
cerf|brame dans la forêt et porte des bois
veau|est le petit de la vache
mare|est l'étang des canards
tôt|est le contraire de tard
dos|est à l'opposé du ventre
rat|vit dans les égouts et aime le fromage
cou|porte la tête
trou|se creuse avec une pelle
scie|coupe le bois
tronc|est la partie de l'arbre entre les racines et les branches
car|transporte les élèves en sortie
hotte|se porte sur le dos du Père Noël
fin|est le contraire de début
seau|sert à porter de l'eau
mont|est une montagne, comme le Blanc
père|est le mari de la mère
vie|commence à la naissance
haie|sépare deux jardins
son|s'entend
tort|est le contraire de raison
tu|vient entre « je » et « il »
four|sert à cuire les gâteaux
pie|est un oiseau noir et blanc réputé voleur
vert|est la couleur de l'herbe
cor|est un instrument à vent utilisé à la chasse
ail|éloigne les vampires
corps|va de la tête aux pieds
don|est un cadeau fait à une association
mot|est fait de lettres
mois|dure trente ou trente et un jours, sauf février
lait|vient de la vache
rue|est bordée de maisons
pitre|fait rire toute la classe
grain|se trouve dans l'épi de blé
bon|est le contraire de mauvais
jour|est le contraire de nuit
soir|vient après l'après-midi
bas|est le contraire de haut
long|est le contraire de court
saint|a une auréole et une fête sur le calendrier
barre|est tenue par le capitaine du bateau
laine|vient du mouton
fort|est le contraire de faible
raie|est un poisson plat
je|est la première personne du singulier
nous|est la première personne du pluriel
gui|porte bonheur au Nouvel An
tard|est le contraire de tôt
lit|sert à dormir
masse|est un très gros marteau
mite|fait des trous dans les pulls
rond|a la forme d'un cercle
mer|est salée et a des vagues
veille|est le jour d'avant
nuit|est le moment où l'on dort
mousse|flotte sur le bain
tache|salit la nappe
tique|s'accroche à la peau des chiens
rage|est une colère très forte
faim|se calme en mangeant
part|est un morceau de gâteau
pas|se fait en marchant
thym|parfume les grillades
thé|se boit à cinq heures en Angleterre
jonc|pousse au bord de l'eau
plat|vient entre l'entrée et le dessert
fond|est le contraire de surface
poire|est un fruit, ou ce qui fait la belle Hélène
porc|donne le jambon
taille|se mesure sous la toise
table|a quatre pieds et reçoit les assiettes
porte|s'ouvre avec une poignée
feuille|tombe de l'arbre en automne
pou|se cache dans les cheveux
vin|vieillit en cave
banc|permet de s'asseoir dans un parc
sang|circule dans les veines
dalle|recouvre la terrasse
paon|fait la roue
sous|est le contraire de sur
pire|est le contraire de meilleur
tas|est un amas de feuilles ou de sable
temps|passe et ne revient pas
bourg|est un gros village
tour|est la pièce du jeu d'échecs qui avance tout droit
vent|fait tourner les éoliennes
ver|sert d'appât au pêcheur
glas|est la cloche qui sonne aux enterrements
roue|tourne sous la voiture
vol|est puni par la loi, ou se fait en avion
camp|se monte avec des tentes
phare|guide les bateaux la nuit
gare|voit passer les trains
âge|augmente à chaque anniversaire
gris|est un mélange de noir et de blanc
jus|sort de l'orange pressée
pont|passe au-dessus de la rivière
lion|est le roi des animaux
mât|porte la voile du bateau
mur|soutient le toit
pied|se met dans une chaussure
quai|est l'endroit où l'on attend le train
peau|recouvre tout le corps
lisse|est le contraire de rugueux
pré|est l'endroit où broutent les vaches
haut|est le contraire de bas
lot|se gagne à la tombola
reine|est la femme du roi
moins|est le contraire de plus
âtre|est l'endroit de la cheminée où brûle le feu
rang|se forme à l'école, deux par deux
bois|brûle dans la cheminée
bout|est l'extrémité
buis|est un arbuste qu'on taille en boule
canne|aide à marcher
art|s'expose dans les musées
casse|est ce que fait un vase qui tombe
cent|vaut dix fois dix
char|défile au carnaval
clair|est le contraire de foncé
col|entoure le cou de la chemise
lent|est le contraire de rapide
serre|abrite les plantes du jardinier
croix|sert à marquer l'emplacement du trésor
daim|est un cousin du cerf
flan|est un dessert qui tremble
beau|est le contraire de laid
ma|est le féminin de « mon »
mie|est la partie tendre du pain
trait|se trace à la règle
bord|est le contraire de milieu
toux|se soigne avec du sirop
cas|est ce que résout un détective`;
// mot ; variantes | syllabes | définition du tout
const CHARADES = `
lapin|la+pin|aime les carottes
moulin|mou+lin|a des ailes mais ne vole pas
mouton|mou+thon|se compte pour s'endormir
dragon|drap+gond|crache du feu
cerveau|cerf+veau|sert à réfléchir
chaton|chat+thon|est un bébé qui miaule
marteau|mare+tôt|enfonce les clous
rideau|riz+dos|se tire devant la fenêtre
cadeau|cas+dos|se déballe à Noël
radeau|rat+dos|sauve les naufragés
couteau|cou+tôt|coupe la viande
poteau|pot+tôt|encadre le but au football
drapeau|drap+pot|flotte devant la mairie
troupeau|trou+pot|suit le berger
citron|scie+tronc|est un fruit jaune et acide
carotte|car+hotte|fait le nez du bonhomme de neige
persil|père+scie|décore les plats en petits brins verts
dauphin|dos+fin|est un mammifère marin très joueur
saumon|seau+mont|remonte la rivière et finit souvent fumé
hérisson|haie+riz+son|se met en boule et pique
vipère|vie+père|est un serpent venimeux
tortue|tort+tu|avance lentement avec sa maison
fourmi|four+mi|travaille tout l'été, dit la fable
pivert;pic-vert|pie+vert|tape sur les arbres avec son bec
corail|cor+ail|forme des récifs sous la mer
cordon|corps+don|relie le bébé à sa mère
chameau|chat+mot|traverse le désert avec deux bosses
chamois|chat+mois|saute de rocher en rocher en montagne
chalet|chat+lait|est une maison en bois à la montagne
charrue|chat+rue|laboure les champs
chapitre|chat+pitre|découpe un livre
chagrin|chat+grain|fait pleurer
bonbon|bon+bon|est sucré et donne des caries
bonjour|bon+jour|se dit en arrivant
bonsoir|bon+soir|se dit quand la nuit approche
balai|bas+lait|transporte les sorcières
ballon|bas+long|se gonfle et rebondit
bassin|bas+saint|accueille les poissons rouges du parc
barreau|barre+eau|empêche le prisonnier de sortir
baleine|bas+laine|est le plus gros des animaux
coussin|cou+saint|est moelleux et se pose sur le canapé
forêt|fort+raie|est peuplée d'arbres
genou|je+nous|se plie au milieu de la jambe
guitare|gui+tard|a six cordes
homard|eau+mare|a deux grosses pinces et devient rouge à la cuisson
limace|lit+masse|ressemble à un escargot sans maison
marmite|mare+mite|chauffe la soupe
marron|mare+rond|se mange grillé en hiver
merveille|mer+veille|laisse bouche bée, comme les sept du monde antique
minuit|mi+nuit|fait fuir Cendrillon
moustache|mousse+tache|pousse sous le nez
moustique|mousse+tique|pique les nuits d'été
orage|or+rage|gronde avec des éclairs
parfum|part+faim|sent bon et se vaporise
patin|pas+thym|glisse sur la glace
pâté|pas+thé|se tartine à l'apéritif
pigeon|pie+jonc|roucoule sur les places des villes
pinson|pain+son|est un oiseau réputé très gai
placard|plat+car|range les vêtements
plafond|plat+fond|est au-dessus de nos têtes
plateau|plat+tôt|sert au garçon de café
poireau|poire+eau|est un légume long, blanc et vert
portail|porc+taille|ferme l'entrée du jardin
portable|porc+table|sonne dans la poche
portefeuille;porte-feuille|porte+feuille|contient les billets
poulain|pou+lin|est le petit de la jument
poulet|pou+lait|se mange rôti le dimanche
poumon|pou+mont|se remplit d'air
poussin|pou+saint|est jaune et sort de l'œuf
raton|rat+thon|est un petit animal, laveur quand il porte un masque
râteau|rat+tôt|ramasse les feuilles mortes
ravin|rat+vin|est un trou profond en montagne
ruban|rue+banc|entoure les paquets cadeaux
sandale|sang+dalle|se porte aux pieds en été
saucisson|seau+scie+son|se coupe en rondelles
serpent|cerf+paon|rampe et siffle
soupir|sous+pire|sort de la bouche quand on s'ennuie
tableau|table+eau|s'accroche au mur du musée
talon|tas+long|est à l'arrière du pied
tambour|temps+bourg|se joue avec des baguettes
tapis|tas+pie|vole dans les contes orientaux
taureau|tort+eau|fonce dans l'arène
vampire|vent+pire|sort la nuit pour boire du sang
vautour|veau+tour|tourne au-dessus des animaux morts
verglas|ver+glas|fait déraper les voitures en hiver
verrou|ver+roue|ferme la porte à double tour
virage|vie+rage|oblige à tourner le volant
volcan|vol+camp|crache de la lave
fardeau|phare+dos|est très lourd à porter
garage|gare+âge|abrite la voiture
garçon|gare+son|est le contraire de fille
grimace|gris+masse|déforme le visage
jumeau|jus+mot|est né le même jour que son frère
jupon|jus+pont|se porte sous la robe
lionceau|lion+seau|est un bébé de la savane
matin|mât+thym|est le début de la journée
muraille|mur+ail|est grande en Chine
palais|pas+lait|loge les rois
papier|pas+pied|se plie, se déchire et s'écrit
passoire|pas+soir|égoutte les pâtes
perroquet|père+eau+quai|répète tout ce qu'on dit
police|peau+lisse|arrête les voleurs
préau|pré+haut|abrite la récréation quand il pleut
rouleau|roue+lot|étale la pâte ou la peinture
sirène|scie+reine|a une queue de poisson et chante
souci|sous+scie|est une fleur orange, ou un problème
témoin|thé+moins|a tout vu et raconte au juge
théâtre|thé+âtre|a une scène, un rideau et des acteurs
torrent|tort+rang|dévale la montagne
violon|vie+eau+long|se joue avec un archet
boisson|bois+son|se commande au café
boulon|bout+long|se serre avec une clé
bourgeon|bourg+jonc|annonce le printemps sur les branches
bouton|bout+thon|ferme la chemise
buisson|buis+son|cache les lièvres
canard|canne+art|barbote et cancane
cartable|car+table|va à l'école sur le dos
carreau|car+eau|est le losange rouge du jeu de cartes
castor|casse+tort|construit des barrages
centaure|cent+tort|est mi-homme, mi-cheval
cerceau|cerf+seau|tourne autour de la taille
chardon|char+don|est une plante qui pique, emblème de l'Écosse
charbon|char+bon|est noir et brûle dans le barbecue
clairon|clair+rond|réveille les soldats
colis|col+lit|est livré par le facteur
collant|col+lent|couvre les jambes de la danseuse
corsaire|corps+serre|attaquait les navires au nom du roi
croissant|croix+sang|se trempe dans le café
dindon|daim+don|glougloute et se retrouve souvent farci
flambeau|flan+beau|éclaire et se passe de main en main
pharmacie|phare+ma+scie|a une croix verte
permis|père+mie|autorise à conduire
perron|père+rond|est l'escalier devant la maison
portrait|porc+trait|représente un visage
bandeau|banc+dos|cache l'œil du pirate
bambou|banc+bout|nourrit le panda
Bordeaux|bord+dos|est une ville célèbre pour son vin
Paris|pas+riz|est une capitale avec une tour de fer
Toulon|toux+long|est un grand port militaire du Var
Calais|cas+lait|est la ville française la plus proche de l'Angleterre
judo|jus+dos|se pratique en kimono avec une ceinture
hareng|art+rang|est un poisson du Nord, souvent fumé ou mariné`;
// Un seul mot, deux sens : mot ; variantes | premier sens | second sens
const DOUBLES = `
avocat|un fruit vert à gros noyau|celui qui défend les accusés
souris|un petit rongeur|un accessoire d'ordinateur
grue|un oiseau aux longues pattes|un engin de chantier
glace|un dessert froid|un miroir
opéra|un spectacle chanté|un gâteau au café et au chocolat
timbre|ce qu'on colle sur une lettre|le son particulier d'une voix
pêche|un fruit à la peau douce|l'activité de celui qui tient une canne au bord de l'eau
mousse|un dessert au chocolat|un jeune marin
bouchon|ce qui ferme une bouteille|un embouteillage
lentille|une petite légumineuse|ce qui remplace les lunettes
farce|une bonne blague|ce qu'on met dans une dinde
fraise|un fruit rouge|l'outil du dentiste
bretelle|ce qui tient le pantalon|une voie d'accès à l'autoroute
fourchette|un couvert à dents|un écart entre deux prix
feuille|ce qui pousse sur l'arbre|ce sur quoi on écrit
canard|un oiseau de la mare|un journal, en langage familier
voile|ce qui fait avancer un bateau|ce que porte la mariée
moule|un coquillage qu'on mange avec des frites|un récipient pour les gâteaux
tour|une pièce des échecs|un monument parisien en fer
cavalier|celui qui monte à cheval|celui qui invite à danser
pièce|de la monnaie|une partie de la maison
palais|la demeure d'un roi|le haut de l'intérieur de la bouche
bouton|ce qui ferme une chemise|une imperfection de la peau
aiguille|ce qui sert à coudre|ce qui indique les minutes
langue|ce qu'on parle|ce qu'on tire
carte|ce qui montre les routes|ce qu'on distribue pour jouer à la belote
note|ce que donne le professeur|ce que joue le musicien
pile|ce qui alimente une télécommande|le contraire de face
bureau|un meuble pour travailler|la pièce où se trouve ce meuble
étoile|un astre qui brille|la récompense d'un grand restaurant
croissant|une viennoiserie|la forme de la lune
toile|le piège de l'araignée|le support du peintre
baguette|un pain long|l'objet du magicien
tableau|ce qu'on accroche au musée|ce sur quoi écrit le professeur
vol|le délit du cambrioleur|un voyage en avion
mine|le crayon en contient une|le lieu de travail du mineur
livre|ce qu'on lit|la monnaie anglaise
marron|une couleur|un fruit de l'automne
orange|une couleur|un fruit
rose|une couleur|une fleur
addition|une opération de calcul|ce qu'on demande à la fin du repas
règle|ce qui sert à tracer des traits|ce qu'il faut respecter dans un jeu
racine|la partie cachée d'une plante|la base d'une dent
couronne|la coiffe du roi|ce que pose le dentiste
bâton|ce que rapporte le chien|ce qui aide le skieur
chaîne|ce qui fait tourner la roue du vélo|TF1 en est une
batterie|un instrument de percussion|ce qui permet à la voiture de démarrer
balle|ce qui rebondit au tennis|ce qui sort du pistolet
boîte|un récipient à couvercle|un lieu où l'on danse la nuit
botte|une chaussure haute|un paquet de radis
bourse|un petit sac pour l'argent|l'endroit où s'échangent les actions
brique|ce qui sert à construire un mur|un emballage de lait
bulle|ce que fait le savon|l'endroit où parlent les personnages de BD
café|une boisson noire|l'endroit où on la boit
caisse|une grosse boîte en bois|l'endroit où l'on paie
campagne|le contraire de la ville|la période avant une élection
canon|une arme de gros calibre|un chant à plusieurs voix décalées
carton|une boîte pour déménager|la sanction rouge de l'arbitre
casque|la protection du motard|l'accessoire pour écouter de la musique
cellule|la chambre du prisonnier|la plus petite partie d'un être vivant
chair|la partie tendre d'un fruit|celle “de poule” donne des frissons
champignon|ce qu'on cueille en forêt|la pédale d'accélérateur, en langage familier
chapeau|ce qu'on porte sur la tête|le dessus d'un champignon
charge|un poids à porter|l'attaque de la cavalerie
cheminée|là où brûle le feu dans le salon|ce qui dépasse du toit et fume
chou|un légume|une petite pâtisserie ronde
clé;clef|ce qui ouvre une porte|le signe placé au début d'une portée
col|le haut d'une chemise|un passage entre deux montagnes
colle|ce qui fait tenir deux feuilles|une punition après l'école
colonne|un pilier de temple grec|une rangée verticale dans un tableau
comédie|une pièce de théâtre drôle|le caprice d'un enfant qui fait semblant
corde|ce qui sert à grimper|ce que frotte l'archet du violon
cornet|ce qui tient les boules de glace|un instrument proche de la trompette
côte|le bord de la mer|un os de la poitrine
couche|ce que porte le bébé|une épaisseur de peinture
coude|le milieu du bras|le virage d'un tuyau
coupe|le trophée du vainqueur|le travail du coiffeur
courant|ce qui passe dans les fils électriques|ce qui entraîne le nageur
cours|une leçon|le tracé d'un fleuve
crapaud|un animal couvert de verrues|un petit fauteuil bas
crêpe|ce qu'on fait sauter à la Chandeleur|la semelle souple de certaines chaussures
crochet|la main du capitaine ennemi de Peter Pan|un coup de poing du boxeur
cuisine|la pièce où l'on prépare le repas|l'art du chef
dame|une pièce des échecs|une carte entre le valet et le roi
défense|ce qui empêche de marquer un but|la longue dent de l'éléphant
dent|ce que soigne le dentiste|une pointe de la fourchette
disque|ce que lance l'athlète|ce qu'on pose sur une platine
droite|le contraire de gauche|une ligne sans fin en géométrie
échelle|ce qui permet de monter sur le toit|le rapport entre la carte et la réalité
écran|ce qu'on regarde au cinéma|la crème solaire en est un
éclair|ce qu'on voit pendant l'orage|un gâteau au chocolat ou au café
enveloppe|ce qui contient une lettre|une somme d'argent prévue
éponge|ce qui sert à la vaisselle|un animal marin
épreuve|un examen|une compétition sportive
esprit|l'intelligence|un fantôme
essence|ce qu'on met dans la voiture|une espèce d'arbre
étiquette|ce qui indique le prix|les règles de politesse à la cour
facteur|celui qui apporte le courrier|un nombre dans une multiplication
faux|le contraire de vrai|l'outil que tient la Mort
fer|un métal qui rouille|ce qui repasse les chemises
ferme|la maison des vaches et des poules|le contraire de mou, au féminin
feu|ce que combattent les pompiers|ce qui passe au vert
figure|le visage|le mouvement d'un patineur
filet|ce que tend le pêcheur|un morceau de viande tendre
filtre|ce qui retient le marc de café|ce qui embellit une photo
fourmi|un insecte travailleur|ce qu'on sent, au pluriel, dans une jambe endormie
foyer|là où brûle le feu|la maison familiale
front|le haut du visage|la ligne de combat pendant la guerre
fuite|ce que répare le plombier|l'évasion du prisonnier
fusée|ce qui emmène les astronautes|ce qui éclate dans un feu d'artifice
gorge|ce qui fait mal pendant une angine|une vallée très étroite
goutte|une petite quantité d'eau|une maladie douloureuse du gros orteil
grain|celui de beauté est sur la peau|celui de blé finit en farine
graine|ce que sème le jardinier|la “mauvaise” est un garnement
grenade|un fruit plein de petits grains rouges|une arme qu'on dégoupille
griffe|ce que sort le chat|la marque d'un couturier
grille|celle des mots croisés|celle qui ferme un parc
cafard|un insecte de cuisine peu apprécié|un coup de déprime
histoire|ce qu'on lit avant de dormir|la matière des rois et des guerres
jeton|ce qu'on met dans le chariot du supermarché|ce qu'on mise au casino
jumelle|la sœur née le même jour|au pluriel, elles permettent de voir loin
lame|la partie coupante du couteau|une grosse vague
lune|elle éclaire la nuit|celle “de miel” suit le mariage
lunette|celle de l'astronome vise les étoiles|celle des toilettes se rabat
main|ce qu'on serre pour dire bonjour|les cartes que tient un joueur
manche|la partie du pull où passe le bras|la mer entre la France et l'Angleterre
mannequin|celle qui défile|la fausse personne d'une vitrine
marche|chaque élément d'un escalier|l'activité du randonneur
masque|ce qu'on porte au carnaval|ce qu'on met pour voir sous l'eau
menu|la liste des plats|ce qu'on ouvre en haut d'un site
meule|un tas de foin|une grosse pierre du moulin
mirage|ce qu'on croit voir dans le désert|un avion de chasse français
montre|ce qu'on porte au poignet|l'ordre donné à celui qui cache quelque chose
moteur|ce qui fait avancer la voiture|ce que crie le réalisateur avant “action”
noyau|ce qu'on recrache d'une cerise|le centre d'un atome
œil|ce qui sert à voir|le centre calme d'un cyclone
ombre|elle vous suit au soleil|un poisson de rivière
onde|ce qui se propage à la surface de l'eau|la radio en utilise
opération|une addition ou une soustraction|le travail du chirurgien
orchestre|un groupe de musiciens|les places du bas au théâtre
organe|le cœur ou le foie|la voix d'un chanteur
page|ce qu'on tourne|un jeune garçon au service du seigneur
panier|ce qu'on emporte au marché|deux points au basket
papillon|un insecte aux ailes colorées|une nage
patron|le chef|le modèle de la couturière
pavé|une grosse pierre de rue|un livre très épais
perle|on la trouve dans une huître|une réponse d'élève involontairement drôle
piano|un instrument à touches|le grand fourneau du cuisinier
pied|ce qu'on met dans une chaussure|la base d'un verre ou d'une table
pigeon|un oiseau des villes|celui qui se fait avoir
pince|ce que possède le crabe|ce qui tient le linge
pion|une petite pièce des échecs|un surveillant, au collège
piste|là où l'avion se pose|ce que suit le détective
place|un siège au cinéma|un espace au centre du village
plage|là où l'on fait des châteaux|une période de temps
plan|le dessin d'une ville|un projet bien préparé
planche|un morceau de bois plat|une page de bande dessinée
plante|elle pousse dans un pot|celle du pied est dessous
plaque|une grosse tablette de chocolat|elle porte le numéro de la voiture
plateau|ce que porte le serveur|un relief plat et élevé
plomb|un métal lourd|ce qui saute quand il y a trop de courant
plume|elle couvre l'oiseau|elle servait à écrire
poêle|elle cuit les œufs au plat|il chauffe la pièce
point|il termine la phrase|on le marque dans un match
pointe|le bout du couteau|un exercice de la danseuse
poire|un fruit|une personne naïve
pompe|elle gonfle les pneus|une chaussure, en langage familier
pont|il enjambe la rivière|un jour de congé entre deux
port|là où dorment les bateaux|là où se branche la clé USB
poste|là où on envoie un colis|un emploi
poulet|une volaille rôtie|un policier, en argot
prise|là où l'on branche un appareil|ce que cherche le grimpeur
pouce|le plus gros doigt|ce qu'on dit pour arrêter le jeu
prune|un fruit violet|une amende, en langage familier
puce|elle fait gratter le chien|elle fait marcher la carte bancaire
punaise|un insecte qui sent mauvais|elle fixe une affiche au mur
quartier|une partie de la ville|une partie de l'orange
queue|elle remue quand le chien est content|on la fait devant le cinéma
radio|on l'écoute en voiture|elle montre les os
rame|elle fait avancer la barque|un métro entier
rayon|il vient du soleil|une partie du supermarché
rideau|il cache la fenêtre|il se lève au théâtre
robe|un vêtement de femme|la couleur du cheval ou du vin
roi|il porte une couronne|la carte juste sous l'as
rouge|la couleur du sang|un vin qui n'est ni blanc ni rosé
rouleau|une grosse vague|celui de printemps se mange
salade|elle se mange en vinaigrette|un mensonge, en langage familier
sardine|un petit poisson en boîte|ce qui tient la tente au sol
scène|là où joue l'acteur|celle de ménage fait du bruit
secrétaire|une personne qui tape le courrier|un petit meuble pour écrire
sens|la vue ou l'odorat|“interdit”, il se signale par un panneau rouge
serveur|il apporte les plats|un gros ordinateur qui héberge les sites
siège|on s'assoit dessus|l'encerclement d'une ville par une armée
sirène|elle a une queue de poisson|elle hurle sur le camion de pompiers
sommet|le haut de la montagne|une réunion de chefs d'État
son|ce qu'on entend|l'enveloppe du grain de blé
souffleur|il aide l'acteur qui oublie son texte|il fabrique des vases en verre
station|on y prend le métro|on y va skier
table|on mange dessus|on l'apprend pour savoir multiplier
tampon|celui de l'administration laisse de l'encre|celui du train amortit les chocs
taupe|un animal qui vit sous terre|un espion infiltré
terre|la planète où nous vivons|ce que retourne le jardinier
ticket|il permet de prendre le bus|celui de caisse prouve l'achat
tirage|celui du loto donne les numéros|celui de la photo est sur papier
titre|le nom d'un livre|ce que gagne le champion
train|il roule sur des rails|celui d'atterrissage sort sous l'avion
tribune|on y suit le match|un article d'opinion
trompe|le nez de l'éléphant|l'instrument du chasseur
tube|celui de dentifrice se presse|une chanson que tout le monde connaît
tuile|elle couvre le toit|un problème inattendu
tuyau|l'eau y coule|un bon conseil aux courses
vague|elle se brise sur la plage|le contraire de précis
valet|un domestique|la carte juste sous la dame
vedette|une star|un bateau rapide
verre|on boit dedans|la matière des vitres
veste|un vêtement qui se porte sur la chemise|un échec, quand on se la “prend”
volant|le conducteur le tient|le joueur de badminton le frappe
voix|elle sert à parler|elle se compte dans une élection
zèbre|un cheval rayé|un “drôle de” personnage`;
// Jeux de lettres : mot de départ > réponse ; variantes | définition. Le programme trouve seul s'il faut changer, ajouter, retirer ou mélanger.
const LETTRES = `
poule>boule|un objet parfaitement rond
poire>foire|une fête avec des manèges
loup>coup|ce que donne un boxeur
pain>main|elle a cinq doigts
pain>bain|on le prend dans une baignoire
lapin>sapin|l'arbre de Noël
sapin>satin|un tissu brillant
matin>patin|il glisse sur la glace
mouche>bouche|elle sert à manger
mouche>douche|elle lave plus vite que le bain
louche>souche|ce qui reste d'un arbre coupé
route>voûte|un plafond arrondi
rose>pose|ce que prend le modèle du peintre
nuit>huit|un chiffre
nuit>fuit|ce que fait un robinet abîmé
carte>tarte|un dessert aux pommes
tarte>tartre|il jaunit les dents
ville>fille|le contraire de garçon
fille>bille|une petite boule de verre pour la récréation
lune>dune|une montagne de sable
livre>givre|il blanchit le pare-brise en hiver
livre>libre|le contraire de prisonnier
livre>lièvre|il perd la course contre la tortue
singe>linge|il sèche sur un fil
singe>signe|un geste de la main
chien>niche|la maison du chien
chien>chine|un pays avec une grande muraille
poisson>poison|il peut tuer
poison>prison|on y enferme les voleurs
dessert>désert|il est couvert de sable
cousin>coussin|il est moelleux
roue>rouge|la couleur des tomates
gare>garde|elle surveille un château
garde>grade|celui de colonel ou de capitaine
marche>charme|un pouvoir de séduction
arbre>marbre|une pierre lisse des statues
ange>mange|l'ordre donné devant une assiette pleine
ange>nage|une activité à la piscine
image>magie|l'art de faire disparaître un lapin
parc>carpe|un poisson d'étang muet
crâne>carne|une viande très dure
crâne>nacre|l'intérieur brillant d'un coquillage
crâne>écran|celui de la télévision
nacre>ancre|elle retient le bateau
ancre>cancre|le dernier de la classe
vache>cave|on y garde le vin
cage>page|elle se tourne
page>plage|on y pose sa serviette
plage>plagie|ce que fait un copieur
place>glace|elle fond au soleil
glace>grâce|l'élégance d'une danseuse
glace>lace|ce qu'on fait avec ses chaussures
place>palace|un hôtel de grand luxe
balle>salle|celle de bains a une douche
balle>malle|un gros coffre de voyage
balle>dalle|elle couvre la terrasse
malle>maille|le tricot en est fait
maille>paille|on boit avec
paille>taille|elle se mesure
taille>caille|un petit oiseau dodu
canne>panne|elle arrête la voiture
cane>canne|elle aide à marcher
canard>canari|un petit oiseau jaune
cape>carpe|un poisson d'étang
rat>raté|le contraire de réussi
rat>art|il s'expose au musée
chat>achat|ce qu'on fait dans un magasin
chat>char|un blindé
char>chair|elle est sous la peau
chaise>chaire|le professeur d'université en occupe une
loup>loupe|elle grossit
loupe>soupe|elle se mange à la cuillère
soupe>coupe|le trophée du champion
coupe>couple|deux amoureux
couple>souple|le contraire de raide
poupe>poupée|un jouet qui ressemble à un bébé
croupe>coupe|le travail du coiffeur
main>malin|le contraire de bête
main>maïs|il éclate en pop-corn
malin>matin|le début du jour
marin>malin|rusé
marin>mari|l'époux
mari>rami|un jeu de cartes
mari>maire|il marie les couples
maire>marie|le prénom de la mère de Jésus
maire>aimer|avoir un cœur qui bat
mère>merle|un oiseau noir au bec jaune
mère>mètre|cent centimètres
père>perle|elle vient de l'huître
perle>perte|le contraire de gain
porte>poste|on y envoie des colis
porte>portée|elle reçoit les notes de musique
port>sport|on le pratique en baskets
sport>spot|une lampe ou une publicité
port>porc|il se roule dans la boue
fort>forêt|elle est pleine d'arbres
fort>mort|la fin de la vie
sort>sorte|un synonyme d'espèce
corde>code|il protège le téléphone
code>coude|il se plie au milieu du bras
coude>soude|ce que fait celui qui assemble du métal
corne>borne|elle marque les kilomètres
corne>cornet|il tient la glace
nain>main|on l'agite pour dire au revoir
rein>reine|elle porte une couronne
rein>rien|le contraire de tout
reine>renne|il tire le traîneau
train>trait|il se trace à la règle
train>grain|il est dans l'épi
grain>graine|on la sème
vin>vain|inutile
vent>vente|ce que fait le commerçant
vent>dent|la petite souris l'emporte
vent>avent|la période avant Noël
ver>vert|la couleur de la salade
ver>rêve|il arrive en dormant
verre>verrue|un petit bouton sur la main de la sorcière
terre>serre|elle protège les tomates du froid
terre>tertre|une petite butte
tasse>casse|ce que fait un vase qui tombe
casse>chasse|l'activité du dimanche en forêt
chasse>chaise|on s'assoit dessus
table>stable|il ne bouge pas
table>étable|la maison des vaches
sable>stable|le contraire de bancal
sable>sabre|l'arme du samouraï ou du pirate
sabre>arbres|une forêt en est pleine
fable>faible|le contraire de fort
fable>sable|il coule dans le sablier
bras>bar|on y boit un verre
gant>géant|un homme immense
géant>gérant|il dirige un magasin
roman>romain|César en était un
maison>saison|il y en a quatre
saison>raison|le contraire de tort
raison>raisin|on en fait du vin
crime>crème|elle est chantilly ou solaire
prince>pince|le crabe en a deux
pince>mince|le contraire de gros
brise>bise|un petit baiser sur la joue
brise>frise|une décoration en haut du mur
frise>fraise|un fruit rouge
fraise>braise|elle rougeoie dans le barbecue
braise>baiser|un bisou
cerise>crise|un moment très difficile
crise>grise|la couleur de la souris, au féminin
bateau>gâteau|on y plante des bougies
gâteau>râteau|il ramasse les feuilles
râteau>bateau|il flotte
marteau>manteau|on le porte en hiver
château>chapeau|il se porte sur la tête
rideau>radeau|une embarcation de naufragé
radeau>cadeau|il est sous le sapin
cheval>chenal|un passage pour les bateaux
cheveu>chevet|la lampe du lit y est posée
aile>ail|il donne mauvaise haleine
ail>rail|le train roule dessus
aile>laie|la femelle du sanglier
bol>vol|un délit
bol>col|le haut de la chemise
sol>sole|un poisson plat
bulle>nulle|le contraire de géniale
mule>mulet|le croisement d'un âne et d'une jument
mule>meule|une grosse roue de fromage
mûre>murer|fermer avec des briques
pilote>pelote|une boule de laine
robot>rabot|l'outil du menuisier
rabot>sabot|la chaussure du cheval
roche>poche|on y met son mouchoir
poche>pioche|elle creuse la terre
pioche>proche|le contraire de loin
poche>porche|l'entrée couverte
broche>brioche|elle est dorée et se mange au goûter
tigre>titre|le nom du film
lion>filon|le rêve du chercheur d'or
lion>loin|le contraire de près
lion>pion|une petite pièce des échecs
ours>cours|une leçon
ours>jours|la semaine en a sept
ruse>russe|on le parle à Moscou
ruse>sucre|il fond dans le café
sucre>curés|ils disent la messe
nager>range|ce qu'un parent dit devant une chambre en désordre
ranger>danger|il est signalé par un panneau
étoile>toile|l'araignée la tisse
toile>voile|elle fait avancer le bateau
voile>olive|on en tire de l'huile
violet>violent|très brutal
piano>pion|le surveillant du collège
moto>mots|on les croise dans les journaux
lente>tente|on y dort au camping
tente>trente|trois fois dix
fente>fiente|la crotte de pigeon`;
module.exports = { SYLLABES, CHARADES, DOUBLES, LETTRES };
