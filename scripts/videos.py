"""Construit src/data/videos.json : recettes de créateurs TikTok. « * » marque l'aliment principal.
Ingrédients relevés dans la description de chaque vidéo."""
import json, re, unicodedata
L = '''
Pâtes carbonara de Lucas|p|_toscanelucas|7272623466715598113|pâtes*,guanciale,œufs,parmesan,pecorino,poivre
Carbonara crème et champignons|p|cuisineavec_parvaflos|7498816743670811926|pâtes*,lardons fumés,champignons de Paris,crème liquide
Pâtes au brocoli et bacon|p|bienmangeraveclyd|7421948184869522720|pâtes*,brocoli*,bacon,tomates séchées,oignons,ail,crème liquide,parmesan,basilic
Gratin de spaghetti bolognaise|p|750g|7306498740431392032|spaghetti*,bœuf haché*,coulis de tomates,oignons,ail,parmesan,mozzarella râpée,lait,beurre,farine,muscade,huile d’olive
Courge spaghetti bolognaise|p|lesrecettesdemmmeat|7182597833332149510|courge spaghetti*,bœuf haché*,oignons,ail,carottes,concentré de tomates,huile d’olive,thym,laurier
Spaghetti bolognaise mijotée|p|mamajisma|7410192426628877600|spaghetti*,bœuf haché*,oignons,céleri,carottes,ail,tomates concassées,concentré de tomates,fond de veau,parmesan,thym,laurier,huile d’olive
Pâtes aux haricots verts|p|francimontinaro|7398135825634037025|pâtes*,haricots verts*,coulis de tomates,oignons,huile d’olive
Chili sin carne|p|fairyangeleytb|7331755756024270112|haricots rouges*,pois chiches*,maïs en boîte,poivrons,oignons,ail,tomates concassées,cumin,quatre-épices
Chili de La grande bouffe|p|lagrande_bouffe|7386224724973604129|bœuf haché*,haricots rouges*,oignons rouges,ail,piment frais,cumin,paprika,vinaigre de cidre,sucre
Chili au chocolat noir|p|_toscanelucas|7377636447358160161|bœuf haché*,oignons rouges,ail,cumin,paprika fumé,coriandre en poudre,cannelle,concentré de tomates,tomates concassées,bouillon de bœuf,chocolat noir,maïs,avocats,cheddar,crème fraîche épaisse,oignons nouveaux
Quiche lardons et oignons caramélisés|p|lesrecettesdebouille|7510894138221415702|lardons fumés*,œufs,oignons,échalotes,crème liquide,lait,gruyère râpé,pâte brisée,vinaigre balsamique,persil
Quiche au gruyère de papi|p|helloandfood|7480227423204789526|œufs*,lardons fumés*,crème liquide,lait,gruyère râpé,pâte brisée,muscade
Gratin dauphinois à la patate douce|p|fadwathermomix|7439051984994438432|patates douces*,pommes de terre*,crème liquide,ail,cheddar,muscade,huile d’olive
Gratin dauphinois au comté|p|figsolivess|7426044159561141536|pommes de terre*,crème liquide,crème fraîche épaisse,beurre,ail,thym,comté
Gratin d’Hélène Darroze|p|cuisineactuelle|7291231437884378401|pommes de terre*,crème liquide,lait,ail,thym,piment d’Espelette
Entrecôte, gratin et pleurotes|p|chesterfoodies|7436427184710946080|steak*,pommes de terre*,pleurotes,crème liquide,lait,ail,beurre,muscade,vin blanc
Hachis parmentier à la crème|p|norberttarayre.off|7604762745589746977|bœuf haché*,pommes de terre*,beurre,lait,crème fraîche épaisse,oignons,ail,carottes,gruyère râpé,thym,muscade
Hachis parmentier de patate douce|p|margaukitchen|7433831718781537568|patates douces*,bœuf haché*,crème liquide,beurre,chapelure,oignons,ail,tomates,sriracha,farine,parmesan
Hachis végétarien au soja|p|jeromesplantkitchen|7593009786292096278|protéines de soja texturées*,pommes de terre*,farine,oignons,ail,tomates concassées,herbes de Provence
Hachis à l’effiloché de bœuf|p|tay_liicious|7326876486420401440|bœuf à braiser*,pommes de terre*,mozzarella râpée,concentré de tomates,oignons,ail,carottes,crème fraîche épaisse,beurre,lait,muscade
Ratatouille façon film|p|_toscanelucas|7280784090977127712|courgettes*,aubergines*,tomates*,poivron rouge,ail,échalotes,basilic,thym,laurier,vin rouge,sucre,huile d’olive
Ratatouille d’hiver au curry|p|poutivacook|7327717038061849889|butternut*,carottes,patates douces,oignons,champignons de Paris,crème liquide,curry,riz
Ratatouille à l’italienne|p|cuisinefoodaddict|7215600660128091398|pommes de terre*,aubergines*,courgettes,poivron rouge,tomates,ail,oignons,laurier,thym,basilic,huile d’olive
Ratatouille à l’airfryer|p|chantalafolie|7513561944368975126|courgettes*,poivron rouge,oignons rouges,tomates cerises,huile d’olive,thym,laurier,ail en poudre
Poulet basquaise traditionnel|p|chesterfoodies|7641985083116735766|poulet entier*,poivron vert,poivron rouge,tomates,oignons,ail,huile d’olive,laurier,thym,piment d’Espelette
Pilons à la basquaise|p|recettes.maison6|7611893664893390083|pilons de poulet*,oignons,poivron rouge,poivron jaune,ail,tomates concassées,bouillon de poulet,bouquet garni,sucre,huile d’olive
Poulet basquaise au four|p|nichelattikyria|7160603003077119237|blanc de poulet*,poivron rouge,poivron jaune,échalotes,basilic,bouquet garni,ail,coulis de tomates
Poulet basquaise à l’airfryer|p|chocmiel|7405605194844687648|blanc de poulet*,tomates,ail,poivron jaune,oignons,olives noires,jambon cru,thym,paprika
Poulet curry coco et tagliatelles de légumes|p|janette594|7275048624474705185|blanc de poulet*,lait de coco,oignons rouges,ail,curry,cumin,piment en poudre,gingembre en poudre,huile d’olive,carottes,courgettes
Curry vert thaï au poulet|p|_toscanelucas|7401015310423199009|hauts de cuisse*,aubergines,haricots verts,ail,gingembre,lait de coco,sauce soja,sucre,piment frais,échalotes,coriandre fraîche,cumin,citronnelle,basilic thaï
Risotto champignons et jambon cru|p|marinesg|7395617787806305568|riz à risotto*,champignons de Paris*,jambon cru,bouillon de poulet,beurre,huile d’olive,oignons,parmesan,ail,persil
Risotto champignons et chorizo|p|marjolainecooking|7478209945301749014|riz à risotto*,champignons de Paris*,chorizo*,oignons,bouillon,parmesan,huile d’olive
Risotto champignons et crevettes|p|doujamouna|7233049133597199642|riz à risotto*,crevettes*,champignons de Paris,oignons,bouillon de légumes,beurre,parmesan,oignons nouveaux
Risotto express épinards|p|vivredeaufraiche|7271932102445141280|riz basmati*,champignons de Paris*,épinards*,oignons,ail,bouillon,fromage à tartiner
Chakchouka de grand-mère|p|yumiaouss|7371873333190610209|poivrons*,œufs*,oignons,tomates,ail,huile d’olive,paprika,curcuma,quatre-épices,concentré de tomates
Saumon fumé, crème et riz|p|cookyamna|7276119452251393313|saumon fumé*,riz,champignons de Paris,ail,crème fraîche épaisse,persil,échalotes
Pavé de saumon à la crème|p|taty.iscooking|7275994107116375328|saumon*,paprika,échalotes,ail,tomates cerises,basilic,crème fraîche épaisse,jus de citron
Saumon, crème à l’aneth|p|a.d.l.c.t.cherifa|7485341153642990870|saumon*,paprika,oignons,ail,crème liquide,maïzena,concentré de tomates,persil,aneth,huile d’olive
Saumon crème, épinards et tomates|p|mag_en_cuisine|7227934184281476379|saumon*,épinards*,oignons,ail,crème liquide,tomates cerises,bouillon,parmesan
Saumon crémeux au Cookeo|p|sofsorecette|7286421459348606241|saumon*,épinards*,huile d’olive,ail,tomates cerises,beurre,crème fraîche épaisse,parmesan,basilic
Riz et saumon à la crème|p|tay_liicious|7280113716786433312|saumon*,riz*,tomates cerises,persil,citrons,ail,herbes de Provence,paprika fumé,salade verte,oignons,crème liquide,beurre
Saumon à la toscane|p|louloukitchen_|7415231491027832097|saumon*,épinards,crème liquide,tomates cerises,tomates séchées,oignons rouges,basilic,parmesan,ail
Pâtes au saumon|p|julienlcuisine|7490613419004022038|saumon*,pâtes*,crème fraîche épaisse,échalotes,ail,vin blanc,jus de citron
Tataki de saumon|p|chef_theo_lignani|7442369785175772449|saumon*,graines de sésame,oignons nouveaux,œufs,sauce soja,vinaigre de riz,gingembre en poudre,fromage à tartiner,citrons,citrons verts,ail,crème liquide
Saumon méditerranéen au four|p|louloukitchen_|7287514814405004577|saumon*,courgettes*,olives vertes,citrons,oignons rouges,tomates cerises,fromage blanc,aneth,menthe,coriandre fraîche,huile d’olive,paprika,miel
Crevettes crème, ail et parmesan|p|imaneskitchen|7224192067507850501|crevettes*,crème liquide,ail,échalotes,beurre,bouillon de bœuf,persil,parmesan,huile d’olive
Crevettes à l’ail|p|alexcook.in|7392300951232630049|crevettes*,ail,beurre,huile d’olive,piment en poudre,persil,pain
Brochettes de crevettes rapides|p|paumrch|7531046020382264598|crevettes*,ail,huile d’olive
Crevettes grillées au miso|p|martinator007|7214552569346067718|crevettes*,ail,persil,miso,huile d’olive
Tajine pil-pil aux crevettes|p|cooking_by_ibtissam|7345780492647583008|crevettes*,tomates,tomates cerises,ail,piment frais,coriandre fraîche,persil,citrons,huile d’olive,cumin,curcuma
Bouchées croustillantes aux crevettes|p|unepausehealthyf|7312891439694744865|crevettes*,feuilles de brick,fromage à tartiner,jus de citron,crème de soja,ail,paprika,ciboulette,huile d’olive
Curry de crevettes et carottes|p|takethepowerjuly|7191804178027597062|crevettes*,carottes*,oignons,ail,lait de coco,riz basmati,curry,curcuma,concentré de tomates,gingembre,huile de sésame,citrons verts
Gambas farcies|p|tay_liicious|7408875985040362784|gambas*,pommes de terre,chapelure,mozzarella râpée,ail,persil,paprika fumé,beurre
Crevettes sauce piquante|p|lerizjaune|7243841811683314970|crevettes*,oignons,ail,gingembre,concentré de tomates,sauce soja,huile de sésame,fécule de pomme de terre,piment frais,sucre
Crevettes sucrées au miel|p|latelierdekhady|7699547539166596384|crevettes*,oignons,poivron vert,poivron rouge,oignons nouveaux,miel,sauce soja
Steak de lentilles|p|foodon_fr|7293924841726545184|lentilles vertes*,champignons de Paris,oignons,ail,farine,sauce soja,concentré de tomates
Harira marocaine|p|kaoutarbenkirane2|7418244662302969120|pois chiches*,lentilles vertes*,oignons,tomates,céleri,coriandre fraîche,persil,steak,gingembre en poudre,curcuma,maïzena
Dahl de lentilles corail et courgettes|p|sissy.healthy|7508066805378731286|lentilles corail*,pois chiches*,courgettes,huile d’olive,oignons,ail,coulis de tomates,curry,cumin,lait de coco,persil
Steaks végétaux maison|p|handy_mum|7343259812962012448|haricots rouges*,lentilles vertes*,concentré de tomates,chapelure,farine,œufs,sucre,pois chiches,maïzena,ail en poudre,herbes de Provence,bouillon,semoule
Pois chiches coco et cacahuète|p|livionna02|7219251352084466949|pois chiches*,oignons,ail,curry,beurre de cacahuète,lait de coco,coulis de tomates,concentré de tomates,cacahuètes,coriandre fraîche,huile d’olive
Seitan maison|p|thecheftomy|7100870976971263237|pois chiches*,farine,bouillon de légumes,curry,herbes de Provence
Filet mignon en croûte de sel|p|chesterfoodies|7442743155180588320|filet mignon de porc*,moutarde,moutarde à l’ancienne,estragon,œufs,farine,échalotes,beurre,vin blanc,crème liquide
Filet mignon sauce au poivre|p|comment_cuisiner|7619739549652012310|filet mignon de porc*,échalotes,ail,beurre,poivre,cognac,fond de veau,crème liquide
Filet mignon Wellington|p|chef_theo_lignani|7427889085731097889|filet mignon de porc*,pâte feuilletée,poitrine de porc,œufs,tomates séchées,olives vertes,persil,pignons de pin,moutarde,échalotes,ail,vin rouge,bouillon de bœuf,beurre
Filet mignon au chorizo|p|750g|7506083698375200022|filet mignon de porc*,chorizo*,mozzarella,courgettes,tomates,thym,huile d’olive,herbes de Provence,paprika
Filet mignon au nuoc-mâm|p|lilymotivation13|7308328980992494881|filet mignon de porc*,oignons nouveaux,ail,nuoc-mâm
Filet mignon en croûte aux champignons|p|lacuisinedegarance|7436451882169584928|filet mignon de porc*,champignons de Paris,pâte feuilletée,oignons,moutarde,comté,œufs,fond de veau,huile d’olive
Filet mignon sauce au miel|p|sofsorecette|7344282374974262560|filet mignon de porc*,beurre,miel,thym,crème liquide,maïzena,fond de veau
Brochettes filet mignon et chorizo|p|peque_faugeres|7535506188281367830|filet mignon de porc*,chorizo*,poivron vert,échalotes,crème fraîche épaisse,moutarde,miel,vinaigre de cidre,huile d’olive
Flan de légumes à la ricotta|p|ameliezen5|7376335813375692064|aubergines*,courgettes*,œufs,ricotta,gruyère râpé,graines de tournesol,graines de courge,huile d’olive,paprika,herbes de Provence
Gratin de courgettes au comté|p|750g|7659435145149173014|courgettes*,oignons,ail,œufs,crème liquide,comté,ciboulette,muscade,huile d’olive
Gratin de courgettes à la béchamel|p|jycuisine|7335493638706744608|courgettes*,beurre,farine,lait,oignons,échalotes,mozzarella râpée
Lasagnes courgette et aubergine|p|lagrande_bouffe|7516488650717236502|courgettes*,aubergines*,lasagnes*,huile d’olive,origan,thym,ail,vin rouge,concentré de tomates,harissa,coulis de tomates,bouquet garni
Nouilles sautées poulet et légumes|p|jules.cuisine|7431290411966123296|nouilles chinoises*,hauts de cuisse*,carottes,chou chinois,oignons rouges,oignons nouveaux,shiitakés,germes de soja,huile de sésame,sauce soja,maïzena,sauce d’huître,sucre,bouillon de poulet
Udon sautés au poulet|p|lerizjaune|7365173717808188705|udon*,blanc de poulet*,sauce soja,sauce d’huître,fécule de pomme de terre,champignons de Paris,ail,vin blanc
Nouilles poulet, poivron et brocoli|p|bint.medellin|7437590665342618902|nouilles chinoises*,blanc de poulet*,carottes,poivron rouge,poivron jaune,champignons de Paris,brocoli,sauce d’huître,sauce soja,miel
Nouilles sautées express|p|gateauxavecnono|7253471656847379738|nouilles chinoises*,blanc de poulet*,sauce soja,carottes,oignons,sauce d’huître,miel,gingembre en poudre,ail en poudre
Pad see ew au poulet|p|whoogys|7617011238807063830|nouilles de riz*,cuisses de poulet*,brocoli,œufs,sauce soja,sauce d’huître,sucre,citrons verts
Nouilles au poulet au Cookeo|p|mimicuisine|7330150424613260577|nouilles chinoises*,blanc de poulet*,carottes,petits pois,bouillon de légumes,oignons,concentré de tomates,sauce soja,huile d’olive
Nouilles sautées au bœuf|p|lerizjaune|7432726701462850848|nouilles chinoises*,steak*,oignons,oignons nouveaux,ail,sauce soja,sauce d’huître,bicarbonate,huile de tournesol
Cookies salés au thon|p|recettesaveur|7295665443233107232|thon en boîte*,œufs,fromage à tartiner,gruyère râpé,piment en poudre,graines de sésame
Brandade de thon|p|harmonie.cuisine|7280190917238197536|thon en boîte*,pommes de terre*,échalotes,ail,persil,huile d’olive
Sandwich thon crudités|p|khaoutar_cuisine|7270988121762794784|thon en boîte*,pain,concombre,oignons rouges,œufs,mayonnaise,jus de citron,salade verte
Wrap au thon|p|mimicuisine|7223426422021410075|thon en boîte*,tortillas de blé,œufs,oignons,mayonnaise,citrons,tomates,concombre,basilic
Muffins au thon|p|alainlelievre|7359838271838473505|thon en boîte*,œufs*,oignons,lait,yaourt nature,farine,gruyère râpé
Feuilleté thon et fromage|p|chesterfoodies|7434861927660047648|thon en boîte*,pâte feuilletée,fromage à tartiner,gruyère râpé,paprika,ail en poudre,œufs
Tarte au thon et tomates|p|claire_mum_fit_|7647190637212618016|thon en boîte*,tomates*,pâte brisée,moutarde,œufs,skyr,basilic
Quiche sans pâte épinards et chèvre|p|linna.morata|7357675167134387488|épinards*,pommes de terre*,patates douces,chèvre frais*,œufs,crème liquide,muscade,beurre,romarin
Tarte savoyarde au reblochon|p|debo_gateaux|7331076621153160480|reblochon*,pommes de terre*,pâte feuilletée,crème fraîche épaisse,ail,oignons rouges,huile d’olive,champignons de Paris,épinards,crème liquide
Purée au reblochon|p|doriane.et.ses.robots|7238162715468991770|pommes de terre*,reblochon*,beurre
Gratin d’épinards au blanc de poulet|p|by_wazzy|7361377954514963745|épinards*,pommes de terre*,carottes,ail,beurre,huile de tournesol,farine,lait,crème liquide,muscade,mozzarella râpée,blanc de dinde en tranches
Purée aux épinards et Boursin|p|perledeslys|7477893065152204054|pommes de terre*,épinards*,beurre,crème fraîche épaisse,fromage ail et fines herbes
Pommes de terre au reblochon|p|philippe.etchebest.fan|7452658038193818902|pommes de terre*,reblochon*,poitrine de porc,oignons,ail,vin blanc,huile d’olive
Gratin épinards et béchamel|p|byagathe_foodie|7319554180408986912|épinards*,pommes de terre*,mozzarella râpée,beurre,lait,farine,muscade
Tajine de bœuf façon bourguignon|p|cookwithbash|7466853471157783830|bœuf à braiser*,oignons,ail,carottes,champignons de Paris,bouquet garni,concentré de tomates,bouillon de bœuf,olives vertes,coriandre fraîche,cumin,gingembre en poudre,ail en poudre,huile d’olive
Mloukhiya de bœuf|p|cookwithbash|7473945291176103190|bœuf à braiser*,laurier,huile d’olive,paprika,coriandre en poudre,ail,harissa,concentré de tomates,piment frais,menthe
Bœuf bourguignon|p|unzestepourdeux|7348103796712574240|bœuf à braiser*,vin rouge,fond de veau,oignons,carottes,poireaux,ail,bouquet garni,farine,chocolat noir,huile de tournesol
Tajine d’agneau aux pruneaux|p|la.table.de.zouli|7571926209295174934|épaule d’agneau*,pruneaux*,abricots secs,oignons,ail,curcuma,gingembre en poudre,safran,cannelle,huile d’olive
Tajine de bœuf aux olives|p|cookwithbash|7514323556818357526|bœuf à braiser*,oignons,pommes de terre,carottes,olives vertes,coriandre fraîche,curcuma,gingembre en poudre,ail en poudre,cumin,huile d’olive
Velouté de potimarron crémeux|p|philippe.etchebest.fan|7462686309111303446|potimarron*,crème liquide,beurre,oignons,ail,huile d’olive,bouillon,piment d’Espelette
Velouté de légumes rôtis et ricotta|p|charlie.ma.vie|7286014109995240736|potimarron*,oignons,ail,tomates cerises,carottes,crème de coco,huile d’olive,huile de sésame,sauce soja,vinaigre balsamique,miel,paprika fumé,ricotta,bacon,pistaches,coriandre fraîche,ciboulette
Velouté potimarron, carottes et pommes de terre|p|la_cuisine_de_nanou|7323667956901121312|potimarron*,pommes de terre,carottes,oignons,ail,crème fraîche épaisse,paprika,muscade,bouillon de poulet,laurier,huile d’olive,beurre
Velouté potimarron et coco|p|thecheftomy|7436349424567160096|potimarron*,gingembre,échalotes,ail,graines de moutarde,huile d’olive,curry,margarine,lait de coco
Brioche perdue salée|p|tay_liicious|7287169109471644960|brioche*,beurre,œufs*,lait,blanc de dinde en tranches,lardons fumés,cheddar,paprika fumé
Mousse au chocolat de Roxane|d|latelierderoxane|7492117637715987734|chocolat noir*,œufs,sucre,beurre
Mousse au chocolat et crème|d|latelierderoxane|7418989362613947681|chocolat noir*,crème liquide,œufs
Mousse deux chocolats|d|hugo.desserts|7292442456107355424|chocolat noir*,chocolat au lait*,crème liquide,beurre,œufs,sucre
Mousse façon Marie Morin|d|charlenecookss|7357013623476079905|chocolat noir*,crème liquide,lait,œufs,sucre
Mousse au chocolat à l’huile d’olive|d|_toscanelucas|7356858887770967328|chocolat noir*,œufs,sucre,huile d’olive,fleur de sel
Tarte pommes et pralin|d|marionprnc.diet|7170801507451849989|pommes*,pâte brisée,compote de pommes,praliné
Tarte fine de Cyril Lignac|d|cyril_lignac|7418148994452426016|pommes*,bananes,sucre,miel,gingembre,citrons,pâte feuilletée,cassonade,oranges
Tarte normande|d|ben.lith|7356249668914777376|pommes*,pâte brisée,crème liquide,œufs,sucre
Tarte pommes et camembert|p|ninametayercheffe|7459355987074452758|camembert*,pommes*,farine,beurre,lait,oignons,vinaigre balsamique,sucre,noix
Fondant au chocolat de Jo|d|partagesderecettes_|7341402497459834144|chocolat noir*,chocolat au lait,œufs,sucre,farine,cacao en poudre,beurre
Fondant chocolat au mascarpone|d|papillonmignon|7301279092362480929|chocolat noir*,mascarpone*,œufs,sucre,sucre vanillé,farine
Gâteau chocolat fondant au lait de coco|d|julya66_|7191881858580221190|chocolat noir*,boisson à l’amande,lait de coco,œufs,sucre roux,farine
Gâteau au chocolat caramel|d|alisoncuisine|7296477944556375329|chocolat au lait*,beurre,sucre,œufs,farine
Fondant sans beurre à la noisette|d|marie.boudia|7386711124722470176|chocolat noir*,crème liquide,noisettes,sucre,œufs,farine
Fondant sans œufs|d|paumrch|7532895287715597590|chocolat noir*,beurre,sucre,farine,lait
Fondant cookies|d|partagesderecettes_|7357008898596900128|chocolat noir*,œufs,cassonade,farine,beurre,vergeoise,pépites de chocolat,levure chimique
Tiramisu de Cyril Lignac|d|cyril_lignac|7378536970676342049|mascarpone*,café,biscuits à la cuillère,œufs,sucre,cacao en poudre
Tiramisu de Francesca|d|charlene_et_francesca|7281977883373980961|mascarpone*,œufs,sucre,biscuits à la cuillère,café,cacao en poudre
Bûche tiramisu|d|partagesderecettes_|7446076978278583574|mascarpone*,crème liquide,sucre glace,café,œufs,farine
Gâteau multifruits|d|iletaitunefoislapatisse|7262407939800010017|fraises*,framboises*,mangue*,myrtilles,abricots,cerises,œufs,sucre,farine,crème liquide,mascarpone
Framboise trompe-l’œil|d|hugo.desserts|7527329532718615830|framboises*,fraises,citrons verts,crème liquide,chocolat blanc,vanille
Sorbet fraise sans sorbetière|d|nonofoodies|7509907111703219478|fraises*,miel,yaourt grec,jus de citron
Crumble fraise et chocolat|d|slight_pearl|7370293272167583008|fraises*,flocons d’avoine,compote de pommes,chocolat noir
Tarte aux fraises sans cuisson|d|hervecuisine|7366347008417877281|fraises*,biscuits sablés,beurre,citrons,crème liquide,mascarpone,vanille,sucre,confiture
Tarte citron meringuée en verrine|d|marmiton_org|7532157360446426390|citrons*,beurre,sucre,farine,jus de citron,œufs,citrons verts
Pâtes de fruits framboise|g|margauxseydouxx|7335879871131897120|framboises*,sucre,sirop de glucose,jus de citron
Banana bread aux pépites|g|un_zeste_de_marion|7296569875923750177|bananes*,beurre,sucre,œufs,farine,levure chimique,lait,pépites de chocolat
Banana bread ultime|g|laurenbouffe|7461555768043523350|bananes*,œufs,petits-suisses,compote de pommes,boisson à l’amande,farine,vanille,pépites de chocolat,noix de pécan,levure chimique,beurre de cacahuète
Banana bread cacahuète et chocolat|g|kitcheneatt|7424171683486928161|bananes*,œufs,sucre,farine,levure chimique,beurre,chocolat noir,beurre de cacahuète
Banana bread aux amandes|g|clement_food|7335140910218415393|bananes*,compote de pommes,œufs,lait,vanille,bicarbonate,sucre,farine,poudre d’amandes,pépites de chocolat
Banana bread au sirop d’érable|g|lesparisdelaura|7261513204096830746|bananes*,œufs,compote de pommes,sirop d’érable,boisson à l’avoine,farine,levure chimique,pépites de chocolat
Banana bread sans farine ni œufs|g|nichelattikyria|7338870684745059616|bananes*,flocons d’avoine,noix de pécan,lait,pépites de chocolat
Banana bread au yaourt|g|kenousdiary|7505713561600052485|bananes*,œufs,yaourt nature,vanille,farine,levure chimique,cannelle,lait,chocolat noir,beurre de cacahuète
Crêpes inratables (30 crêpes)|g|cook_nais|7330320930188561696|farine*,œufs*,lait*,sucre,huile de tournesol,rhum
Crêpes sans beurre|g|cuisineaz|7322511131464043808|farine*,œufs*,lait*,huile de tournesol,sucre vanillé
Crêpes légères d’Hervé|g|hervecuisine|7195875406833044742|farine*,maïzena,œufs*,lait*,huile de tournesol,vanille
Crêpes sans grumeaux|g|norberttarayre.off|7331076596855622945|farine*,lait*,œufs*,beurre,sucre,rhum
Crêpes en portion solo|g|cook_nais|7331028462293011745|œufs*,sucre,farine*,huile de tournesol,lait*
Crêpes dentelle|g|hervecuisine|7193279265213811974|farine*,œufs*,lait*,beurre,sucre,vanille,confiture,pâte à tartiner
Crêpes 4-3-2-1|g|marjosamiracook|7330761929331330336|lait*,œufs*,farine*,huile de tournesol,vanille
Gâteau au yaourt grec|g|papillonmignon|7250824122861636890|yaourt grec*,beurre,sucre,œufs,farine,levure chimique,sucre vanillé
Gâteau au yaourt de Fadila|g|fadilascooking|7389308981035961633|yaourt nature*,beurre,farine,œufs,sucre,sucre vanillé,levure chimique
Gâteau yaourt et citron|g|lespetitsplatsdenass|7624608417642056982|yaourt grec*,citrons*,œufs,sucre,farine,levure chimique,huile de tournesol,sucre glace
Cake au yaourt et citron|g|danslacuisinedejeremy|7543267094150778134|yaourt nature*,citrons,sucre,farine,huile de tournesol,œufs,levure chimique,sucre vanillé,beurre
Gâteau yaourt et framboises sans farine|g|nichelattikyria|7426828066590068000|yaourt grec*,framboises,sirop d’érable,œufs,maïzena,pépites de chocolat
Gâteau au yaourt aux fraises|g|binajessyjeffreyjulyan|7359606685511519521|yaourt nature*,fraises*,farine,sucre,huile de tournesol,œufs,levure chimique
Cookies tout chocolat|g|papillonmignon|7289760376441294112|chocolat noir*,beurre,sucre,œufs,farine,sucre vanillé,levure chimique,pépites de chocolat
Cookies faciles|g|cuisine_11__facile|7657933662138141984|pépites de chocolat*,beurre,cassonade,sucre,œufs,vanille,farine,levure chimique
Cookies Kinder Bueno|g|ikrcook|7299510708708953376|chocolat au lait*,œufs,farine,sucre vanillé,beurre,sucre roux,vanille,levure chimique,pépites de chocolat,noisettes,pâte à tartiner
Cookies cœur pâte à tartiner|g|partagesderecettes_|7338103453673147681|pâte à tartiner*,beurre,farine,bicarbonate,œufs,vanille,vergeoise,pépites de chocolat
Cookies de Fadila|g|fadilascooking|7411245376235195680|pépites de chocolat*,beurre,sucre,vergeoise,œufs,farine,levure chimique
Cookies au chocolat blanc|g|sofeskitchen|7372100569881644320|chocolat blanc*,beurre,sucre,vergeoise,œufs,farine
Cookies à congeler|g|mariegourmandise|7548733674875899169|pépites de chocolat*,farine,beurre,sucre roux,œufs,levure chimique
Cookies américains|g|latelierderoxane|7481340745929149718|pépites de chocolat*,farine,levure chimique,maïzena,vergeoise,sucre,œufs,vanille,beurre
Gaufres express|g|naomiimarion|7307944959636802849|farine*,œufs*,lait*,levure chimique,sucre vanillé
Mini-brioches perdues|g|thefattyferia|7355147612133002528|brioche*,lait,crème liquide,œufs,vanille,beurre,sucre
Pain perdu brioché|g|pofeloucooking|7179319664449719558|brioche*,œufs,lait,sucre
Gaufres de la foire|g|tay_liicious|7651573038118489376|farine*,œufs,sucre,vanille,sucre vanillé,beurre,lait,levure de boulanger sèche
Brioche perdue à la cannelle|g|pariswithcharlotte|7244985281131056411|brioche*,œufs,sucre,cannelle,lait,beurre,cassonade
Brioche façon Cédric Grolet|d|salement_sucre|7316969128105905440|brioche*,sucre,beurre demi-sel,crème liquide,mascarpone,vanille,lait,œufs
Biscuits d’Halloween|g|pofeloucooking|7293948204196924704|farine*,beurre,sucre glace,sucre vanillé,œufs,chocolat noir
'''.strip().split('\n')
def n(s):
    s = s.lower().replace('œ', 'oe').replace('’', "'")
    return re.sub(r'\s+', ' ', ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))).strip()
ing = json.load(open('src/data/ingredients.json'))
idx = {n(o.get('court', o['nom'])): i for i, o in ing.items()}
rec = json.load(open('src/data/recettes.json')); deja = {r['tiktok']['id'] for r in rec}
out, vus, err = [], set(), []
try: ko = set(json.load(open('scripts/videos-indisponibles.json')))
except FileNotFoundError: ko = set()
for l in L:
    nom, t, a, i, s = l.split('|')
    if i in vus or i in deja: err.append('doublon ' + nom); continue
    vus.add(i)
    if i in ko: continue
    ids, pr = [], []
    for x in s.split(','):
        p = x.endswith('*'); k = idx.get(n(x.rstrip('*')))
        if not k: err.append(f'{nom} : {x}'); continue
        if k not in ids: ids.append(k)
        if p: pr.append(k)
    if not pr: err.append('sans principal ' + nom)
    out.append(dict(id=i, nom=nom, type=dict(p='plat', d='dessert', g='gouter')[t], auteur=a, principal=pr, ingredients=ids))
if err: raise SystemExit('\n'.join(err))
json.dump(out, open('src/data/videos.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'vidéos'); json.dump([v['id'] for v in out], open('/tmp/vids.json', 'w'))
