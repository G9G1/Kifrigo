"""Photos des plats en vidéo, dans l'ordre de src/data/videos.json : fichier Wikimedia Commons | auteur | licence | largeur si petite.
Choisies et vérifiées à l'œil. Produit src/data/photos-videos.json."""
import json, hashlib, urllib.parse as U
LIC = {f'{a}{v}': (f'CC {n} {v}', f'https://creativecommons.org/licenses/{n.lower()}/{v}/') for a, n in (('s', 'BY-SA'), ('b', 'BY')) for v in ('2.0', '2.5', '3.0', '4.0')}
LIC['0'] = ('CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'); LIC['P'] = ('domaine public', '')
L = '''
Spaghetti alla Carbonara (Madrid).JPG|Tamorlan|s3.0
Pasta Carbonara.jpg|Kabu Sawsaw|s4.0
Pasta+broccoli.jpg|Yknott|s3.0
Baked Ziti and breadsticks, Fazoli's.jpg|Michael Rivera|s4.0
Spaghetti Squash Marinara.jpg|Scott Veg|b2.0
Spaghetti Bolognese - Figaros, Brighton 2023-10-06.jpg|Andy Li|0
Trofie with green beans and tomatoes (7421440386).jpg|Luca Nebuloni|b2.0
Chilli sine carne Zur Tanne Harsdorf.jpg|Benreis|s4.0
Flickr - cyclonebill - Chili con carne (2).jpg|cyclonebill|s2.0
Chili con carne (7556966148).jpg|cyclonebill|s2.0
Coronation Quiche, May 2023 03.jpg|No Swan So Fine|s4.0
Quiche - Lily's Cafe, Brighton 2024-02-03.jpg|Andy Li|0
Potato gratin on stove.jpg|Dreamyshade|s3.0
Gratin dauphinois p1040878.jpg|David Monniaux|s3.0
Gratin 4.jpg|Wxao Zexw|0
Beef medallion topped with fried onions.jpg|Armineaghayan|s4.0
Hachis parmentier.jpg|Jérémy Couture|b2.0
Shepherd's pie at restaurant Hell Hunt, Tallinn.jpg|JIP|s4.0
Hachis Parmentier - Boston, MA.jpg|Daderot|0
Shepherd's pie (22470901009).jpg|Abhinaba Basu|b2.0
Confit byaldi 2.jpg|Stef48|P|999
Ratatouille francaise 2020.jpg|Johnbrel|s4.0|697
Ratatouille.jpg|Marcus Guimarães|b2.0
Roasted Vegetables (2897937502).jpg|Mack Male|s2.0
Poulet basquaise.jpg|Arnaud 25|s4.0
Poulet à la basquaise et sa piperade.JPG|Marianne Casamance|s4.0
Poulet à la basquaise.jpg|Warren Layton|s2.0
Poulet basquaise 01.jpg|Arnaud 25|s4.0
Gravy Chicken Curry.jpg|Gaurav Dhwaj Khadka|s4.0
Green Curry, Siam House, Paris 002.jpg|Guilhem Vellut|b2.0
Cheese Risotto with Prosciutto (312530332).jpg|Sebastian Mary|s2.0
-2015-07-29 Chicken and Chorizo Risotto, Trimingham.JPG|Kolforn|s4.0
Risotto cu creveți.jpg|MagdaBarascu|s4.0
Risotto of leek, mushroom, pea, spinach - Relish Food Store AUD14 (4139673555).jpg|Alpha|s2.0
Shakshuka1.jpg|Joe Mahoney|b2.0
Salmon Risotto (4413732190).jpg|Katrin Gilger|s2.0
Saumon grillé et riz, Le Choupinet, Paris 6e.jpg|Artisbenjamin|s4.0|1080
Salmon with cauliflower.jpg|JIP|s4.0
Salmon steak with with Beurre Maitre d'Hotel and spinach.jpg|Kimberly Vardeman|b2.0
DFC 1189 Pan-seared salmon fillet served with creamy mashed potatoes a lime wedge and a side of sauce.jpg|PattayaPatrol|s4.0
Salmon and radishes on wild rice, all cold - Massachusetts.jpg|Daderot|0
Pan roasted salmon on a bed of succotash, brown rice mix, and cherry San Marzano tomatoes ローストサーモンのサコタッシュ添え、五穀玄米とプチサンマルツァーノトマトを添えて.jpg|naotakem|b2.0|1080
Pasta met zalm en rucola.jpg|Jw2c|P
Pan-Seared Salmon.jpg|HarshLight|b2.0
Steckenroth, salmon on baked vegetables.jpg|Gerda Arendt|0
Casa Del Sol - November 2022 - Sarah Stierch 04.jpg|Missvain|b4.0
Gambas al ajillo.jpg|Javier Lastras|b2.0|1024
Grilled Shrimp Skewers.jpg|Eximiousincorp|s4.0
Grilled shrimp, French fries, and rice - Cambridge, MA.jpg|Daderot|0
Gambas al ajillo en madrid.jpg|Krista|b2.0|1000
Briouat (cropped).jpg|Christian Muise|s2.0
Shrimp curry on plate.jpg|Jon Sullivan|P|1000
Seafood by the Sea.png|Sea37|s4.0|750
Chili prawns (2854967774).jpg|David Pursehouse|b2.0
Sweet sour shrimp pea pods asparagus food dinner.jpg|Jon Sullivan|P|1000
Vegan lentil burgers - Hamburguesas de lentejas (6210688693).jpg|Lablascovegmenu|b2.0
Harira..JPG|Miansari66|0
Dal soup (Indian lentil dish).jpg|Pelican|s2.0
Veggie burger made from chickpeas oats rye flour carrot onion garlic spices an egg to bind ingredients.jpg|Geo Lightspeed7|b4.0
Chickpea Curry - Kolkata 2011-03-05 1910.JPG|Biswarup Ganguly|b3.0
Seitan 20210219 ubt.jpg|Tomasz Sienicki|b4.0
Juicy sliced pork neck marinated in Jack Daniel’s sauce, served with roasted potatoes.jpg|VANOCE2022|0
Auberge Saint-Roch Filet mignon de porc.JPG|Marianne Casamance|s4.0
Pork Tenderloin Wellington.jpg|Randolph Croft|b2.0|1000
Garin's pork tenderloin 2007.jpg|Timothy Vollmer|b2.0
Pork Tenderloin on cutting board.jpg|Taylorderek|b4.0
Filet mignon de porc en croûte.jpg|r.g-s|s2.0
Seared and roasted Pork Tenderloin in Cast Iron Skillet.jpg|Taylorderek|b4.0
Pork on Skewers (1096168550).jpg|Lord of the Wings|s2.0
Tian provençal de légumes.jpg|Arnaud 25|s4.0
Tian provençal de légumes 02.jpg|Arnaud 25|s4.0
Préparation gratin de courgettes-tomates (019) - à table.jpg|Benoît Prieur|0
Eggplant Lasagna (Vegitarian) (2 of 6).jpg|Wheeler Cowperthwaite|b2.0
Chicken yakisoba from up by Merelymel13.jpg|Merelymel13|s2.0
Afternoon Tea Set C - Stir-fried Shredded Duck with Udon Noodles - CK Bistro 2024-01-16.jpg|Andy Li|0
Chicken yakisoba Merelymel13.jpg|Merelymel13|s2.0
Liat Portal for Foodie Disorder - Homemade Chinese style orange chicken with chow mein and broccoli.jpg|HaJunkiyada|s4.0
Spicy pad see ew - yummy.jpg|Eric Chan|b2.0
SAMYANG INSTANT NOODLES HOT CHICKEN CHEESE FLAVOUR (2).jpg|Dinkun Chen|s4.0
Pan Fry Beef Rice Noodles - Stir Fry by CK.jpg|Andy Li|0
Swedish cheese scones.jpg|W.carter|s4.0
Brandade dans caquelon.jpg|Eugene Kim|b2.0
Mmm... tuna salad on rye.jpg|jeffreyw|b2.0
Smoked chicken and avocado wrap.jpg|Takeaway|s3.0
Солени мафини со сирење.jpg|Viktorija N. Ivanov|s4.0
HK TST 尖沙咀 Tsim Sha Tsui 金馬倫道 Cameron Road bakery 咖哩角 September 2022 Px3.jpg|WaikalAMPO Cheiasah 30|s4.0
Préparation d'une tarte à la tomate (06) - sortie du four.jpg|Benoît Prieur|0
Tærte med spinat og gedeost (5155634302).jpg|cyclonebill|s2.0
Tartiflette 3.jpg|Aerith|P
Bol de aligot..jpg|Slastic|P
Tian tomates et épinards.jpg|pelican|s2.0
Kuřecí maso se špenátem, bramborová kaše.jpg|Dezidor|b3.0
Une tartiflette sortie du four.jpg|Benoît Prieur|0
Potato gratin (7620845914).jpg|pelican|s2.0
Tagine de boeuf sucrée salée aux figues séchées.png|Fzlaissi|s4.0
Molokheya hi res.JPG|Yosi I|b2.5
Boeuf bourguignon servi avec des pâtes.jpg|DC|b3.0
Tajine mangue.JPG|Arnaud 25|s3.0
Meatballtajine.jpg|Slothtysloth|s4.0|827
Autumn Soup (Unsplash) cropped.jpg|Cala|0|765
Pumpkin soup with seeds and croutons in Bosnia and Herzegovina-bs.jpg|Minja Klarić|s4.0|1200
Butternut squash soup (5171665819).jpg|Karen and Brad Emerson|b2.0
Cremas de calabaza-2.jpg|Boca Dorada, Itzuvit|s2.0|758
Vegan Savory French Toast (4218891865).jpg|Vegan Feast Catering|b2.0
Chocolate mousse and coffee at Antell Martintalo.jpg|JIP|s4.0
Chocolate mousse using silken tofu and soymilk flickr user crystl.jpg|Crystl|b2.0
Mousse au Chocolat 2010 004.JPG|Bin im Garten|s3.0
Mousse au Chocolat 2010 006.JPG|Bin im Garten|s3.0
Chocolate Pot de Crème (16250666700).jpg|Ralph Daily|b2.0
Eleven inch apple tart.jpg|Gobonobo|s4.0
French Apple Tart .jpg|Henry116116|s4.0
Tarte aux pommes 002.JPG|Adri08|s3.0
Camembert apples.jpg|MOs810|s3.0
Fondant au chocolat (250g de beurre).jpg|Mathieu MD|s3.0
Fondant au Chocolat 1.jpg|Rogi.Official|s4.0
Flourless chocolate cake picture.JPG|Nithyasrm|s4.0
Chocolate cake on white plate.jpg|Peulle|0
Chocolate hazelnut crepe cake (9476210730).jpg|Neil Conway|b2.0
Fondant au chocolat fait maison - French Coffee Shop, Dieppe 2026-05-11.jpg|Andy Li|0
Chocolate Chip Cookie Cake.jpg|روتانا|b4.0|985
Classic Italian Tiramisu-3 (29989504485).jpg|Sharon Chen|b2.0|1000
Tiramisu in a cup from Cafe Nero.jpg|Peter Alfred Hess|b2.0
Buche Tiramisu 2.jpg|Lionel Allorge|s3.0
Pavlova cake - Down under dessert.jpg|William Brawley|b2.0
Raspberry pastry dessert (43779461702).jpg|Ella Olsson|b2.0
Strawberry sorbet zoomed.jpg|star5112|s2.0
Mixed berry & apple crumble, vanilla ice cream - One Kitchen.jpg|Andy Li|0
Strawberry pie in springform pan with drip tray in Tuntorp, Brastad 3.jpg|W.carter|b4.0
A Lemon Meringue Tart.jpg|PDPhoto.org|P|1024
Pâtes de fruits d'Auvergne 2.JPG|Patafisik|s4.0
Chocolate Chip Banana Bread.jpg|Ajwren|0
Sliced Filipino Homemade Banana Bread.jpg|Joost Nusselder|b2.0|750
2020-04-10 12 14 49 A slice of home-made chocolate chip banana bread in the Franklin Farm section of Oak Hill, Fairfax County, Virginia.jpg|Famartin|s4.0
Banana bread without nuts plus strawberries.JPG|Tomwsulcer|0
Banana bread cut into slices.jpg|Shisma|b4.0
Two slices of banana bread on a plate, May 2009.jpg|Ross Berteig|b2.0
Banana bread slices.jpg|Shisma|b4.0
Crepes dsc07085.jpg|David Monniaux|s3.0
Bistro Jeanty - Sarah Stierch - May 2018 05.jpg|Missvain|b4.0
Maple Bacon Crêpe - Crêpeaffaire 2023-10-07.jpg|Andy Li|0
Creamed fruit filling.jpg|Janine|b2.0|1024
Crepe cake3.jpg|Khaled|s4.0
Crêperie Le Bouchon Breton (La Valbonne) - crêpe au sucre (février 2023).jpg|Benoît Prieur|0
Crêpe au sucre au Bouchon breton (octobre 2021).jpg|Benoît Prieur|0
Lemon Chiffon Cake.jpg|Kimberly Vardeman|b2.0|1280
Lemon bundt cake (2), January 2010.jpg|Stacy|b2.0
Lemon bundt cake (3), January 2010.jpg|Stacy|b2.0
Sliced lemon cake 01.jpg|Umasoyee|b4.0
Raspberry & Almond Financier - Bond Street Coffee 2025-03-14.jpg|Andy Li|0
Vegan Strawberry Fields Forever Cake (5370370505).jpg|Veganbaking.net|s2.0|960
Cookies 2 (13904384630).jpg|Jim Lukach|b2.0
Handmade cookie in american style.jpg|Geoffreyrabbit|s4.0
Peanut butter nutella cookies (6316654485).jpg|Phil Denton|s2.0
Cookie stack.jpg|Lisa Fotios|0
Chocolate chip cookies 14 Nov 2026 - 2 undercooked.jpg|Infrogmation|s4.0
White chocolate and macadamia cookies.jpg|Andie712b|b2.0
Cookie sheet with balls of chocolate chip cookie dough ready for baking, March 2008.jpg|Sarah Fleming|b2.0
American Chocolate Chip Cookies (KETO, LCHF, Low Carb, Gluten free).jpg|Ewelina Podrez-Siama|b2.0
Waffles with Strawberries.jpg|Parkerman & Christie|b2.0
FrenchToast.JPG|Jonathunder|s3.0
French toast 001.jpg|Ocdp|0
Waffles on a tray with two small glass bowls of fruit glaze - 51642490145.jpg|Nenad Stojkovic|b2.0
French toast with cinnamon and coconut flakes.jpg|W.carter|s4.0
DFC 4062 Decadent fruit-topped brioche thick honeyed toast with whipped cream berries orange slices and strawberry sauce.jpg|PattayaPatrol|s4.0
Halloween cookie tray (Unsplash).jpg|Cala|0
'''.strip().split('\n')
V = json.load(open('src/data/videos.json')); assert len(L) == len(V), (len(L), len(V))
out = {}
for v, l in zip(V, L):
    t, a, lic, *w = l.split('|'); w = int(w[0]) if w else 9999
    n = t.replace(' ', '_'); m = hashlib.md5(n.encode()).hexdigest(); q = U.quote(n, safe="(),!'*:;@$-_."); d = f'{m[0]}/{m[:2]}/{q}'
    base = 'https://upload.wikimedia.org/wikipedia/commons/'
    fin = ('thumbnail.jpg' if t.lower().endswith('.jpg') else 'thumbnail.png') if len(n.encode()) > 160 else q
    url = lambda x: base + d if w <= x else f'{base}thumb/{d}/{x}px-{fin}'
    page = 'https://commons.wikimedia.org/wiki/File:' + q
    out[v['id']] = dict(petite=url(500), grande=url(960), immense=url(1280), auteur=a, licence=LIC[lic][0], licenceUrl=LIC[lic][1] or page, page=page, source='Wikimedia Commons')
json.dump(out, open('src/data/photos-videos.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'photos')
