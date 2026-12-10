import type { CategoryMeta, ChemicalElement, CrystalStructure, ElementBlock, ElementCategory, ElementPhase } from '../types/element';

export const CATEGORY_META: Record<ElementCategory, CategoryMeta> = {
  'alkali-metal': {
    id: 'alkali-metal',
    label: 'Metales alcalinos',
    shortLabel: 'Alcalinos',
    accentHex: '#F97316',
    borderClass: 'border-orange-500/40',
    textClass: 'text-orange-300',
    cellBgClass: 'bg-orange-950/35 hover:bg-orange-900/50',
  },
  'alkaline-earth': {
    id: 'alkaline-earth',
    label: 'Alcalinotérreos',
    shortLabel: 'Alcalinotérreos',
    accentHex: '#F59E0B',
    borderClass: 'border-amber-500/40',
    textClass: 'text-amber-300',
    cellBgClass: 'bg-amber-950/35 hover:bg-amber-900/50',
  },
  'transition-metal': {
    id: 'transition-metal',
    label: 'Metales de transición',
    shortLabel: 'Transición',
    accentHex: '#38BDF8',
    borderClass: 'border-sky-500/40',
    textClass: 'text-sky-300',
    cellBgClass: 'bg-sky-950/35 hover:bg-sky-900/50',
  },
  'post-transition': {
    id: 'post-transition',
    label: 'Metales del bloque p',
    shortLabel: 'Bloque p',
    accentHex: '#2DD4BF',
    borderClass: 'border-teal-500/40',
    textClass: 'text-teal-300',
    cellBgClass: 'bg-teal-950/35 hover:bg-teal-900/50',
  },
  'metalloid': {
    id: 'metalloid',
    label: 'Metaloides',
    shortLabel: 'Metaloides',
    accentHex: '#10B981',
    borderClass: 'border-emerald-500/40',
    textClass: 'text-emerald-300',
    cellBgClass: 'bg-emerald-950/35 hover:bg-emerald-900/50',
  },
  'reactive-nonmetal': {
    id: 'reactive-nonmetal',
    label: 'No metales reactivos',
    shortLabel: 'No metales',
    accentHex: '#06B6D4',
    borderClass: 'border-cyan-500/40',
    textClass: 'text-cyan-300',
    cellBgClass: 'bg-cyan-950/35 hover:bg-cyan-900/50',
  },
  'halogen': {
    id: 'halogen',
    label: 'Halógenos',
    shortLabel: 'Halógenos',
    accentHex: '#A855F7',
    borderClass: 'border-purple-500/40',
    textClass: 'text-purple-300',
    cellBgClass: 'bg-purple-950/35 hover:bg-purple-900/50',
  },
  'noble-gas': {
    id: 'noble-gas',
    label: 'Gases nobles',
    shortLabel: 'Gases nobles',
    accentHex: '#6366F1',
    borderClass: 'border-indigo-500/40',
    textClass: 'text-indigo-300',
    cellBgClass: 'bg-indigo-950/35 hover:bg-indigo-900/50',
  },
  'lanthanide': {
    id: 'lanthanide',
    label: 'Lantánidos',
    shortLabel: 'Lantánidos',
    accentHex: '#EC4899',
    borderClass: 'border-pink-500/40',
    textClass: 'text-pink-300',
    cellBgClass: 'bg-pink-950/35 hover:bg-pink-900/50',
  },
  'actinide': {
    id: 'actinide',
    label: 'Actínidos',
    shortLabel: 'Actínidos',
    accentHex: '#F43F5E',
    borderClass: 'border-rose-500/40',
    textClass: 'text-rose-300',
    cellBgClass: 'bg-rose-950/35 hover:bg-rose-900/50',
  },
};

export const CRYSTAL_LABELS: Record<CrystalStructure, string> = {
  bcc: 'Cúbica centrada en el cuerpo (BCC)',
  fcc: 'Cúbica centrada en las caras (FCC)',
  hcp: 'Hexagonal compacta (HCP)',
  diamond: 'Cúbica tipo diamante',
  sc: 'Cúbica simple (SC)',
  rhombohedral: 'Romboédrica / Trigonal',
  orthorhombic: 'Ortorrómbica',
  tetragonal: 'Tetragonal',
  monoclinic: 'Monoclínica',
  molecular: 'Red molecular covalente',
  'gas-plasma': 'Fase gaseosa / Plasmas nobles',
};

type RawTuple = [
  number,           // 0: Z
  string,           // 1: symbol
  string,           // 2: name (Spanish)
  number,           // 3: atomicMass
  ElementCategory,  // 4: category
  number,           // 5: group (1..18)
  number,           // 6: period (1..7)
  number,           // 7: xpos (1..18)
  number,           // 8: ypos (1..10)
  number[],         // 9: shells
  string,           // 10: electronConfig
  number | null,    // 11: electronegativity
  number | null,    // 12: atomicRadius (pm)
  number | null,    // 13: ionizationEnergy (eV)
  number | null,    // 14: meltingPoint (K)
  number | null,    // 15: boilingPoint (K)
  number | null,    // 16: density (g/cm3)
  CrystalStructure, // 17: crystal
  string,           // 18: specimenColor
  string,           // 19: discoveredBy
  string,           // 20: discoveryYear
  string,           // 21: summary
  string[]          // 22: applications
];

const RAW_ELEMENTS: RawTuple[] = [
  [1,'H','Hidrógeno',1.008,'reactive-nonmetal',1,1,1,1,[1],'1s¹',2.20,53,13.598,14.01,20.28,0.00008988,'molecular','#38BDF8','Henry Cavendish','1766','El elemento más abundante del universo y combustible primordial de las estrellas mediante fusión nuclear.',['Combustible aeroespacial','Síntesis de amoníaco','Pilas de combustible']],
  [2,'He','Helio',4.0026,'noble-gas',18,1,18,1,[2],'1s²',null,31,24.587,0.95,4.22,0.0001785,'gas-plasma','#818CF8','Pierre Janssen y Norman Lockyer','1868','Gas noble ligero e inerte descubierto en el espectro solar antes de ser hallado en la Tierra.',['Criogenia en resonancia magnética','Atmósferas inertes','Detección de fugas']],
  [3,'Li','Litio',6.94,'alkali-metal',1,2,1,2,[2,1],'[He] 2s¹',0.98,167,5.392,453.65,1603,0.534,'bcc','#D4D8E0','Johan August Arfwedson','1817','El metal sólido menos denso de la tabla periódica, altamente electropositivo y reactivo.',['Baterías de iones de litio','Aleaciones aeroespaciales','Cerámicas y vidrios térmicos']],
  [4,'Be','Berilio',9.0122,'alkaline-earth',2,2,2,2,[2,2],'[He] 2s²',1.57,112,9.323,1560,2742,1.85,'hcp','#A3B8B0','Louis Nicolas Vauquelin','1798','Metal alcalinotérreo extremadamente rígido, ligero y transparente a los rayos X.',['Ventanas de tubos de rayos X','Espejos espaciales (JWST)','Aleaciones de cobre-berilio']],
  [5,'B','Boro',10.81,'metalloid',13,2,13,2,[2,3],'[He] 2s² 2p¹',2.04,87,8.298,2349,4200,2.34,'rhombohedral','#2E3440','Joseph Louis Gay-Lussac','1808','Metaloide semiconductor de altísima dureza y punto de fusión capaz de formar redes icosaédricas.',['Vidrio borosilicato','Fibras de refuerzo compuesto','Control de reactores nucleares']],
  [6,'C','Carbono',12.011,'reactive-nonmetal',14,2,14,2,[2,4],'[He] 2s² 2p²',2.55,67,11.260,3823,4098,2.267,'diamond','#1E293B','Conocido desde la Antigüedad','Antigüedad','Base química de toda la vida orgánica gracias a su tetravalencia y capacidad de concatenación.',['Diamante industrial y joyería','Grafeno y nanotubos','Aceros y polímeros']],
  [7,'N','Nitrógeno',14.007,'reactive-nonmetal',15,2,15,2,[2,5],'[He] 2s² 2p³',3.04,56,14.534,63.15,77.36,0.0012506,'molecular','#60A5FA','Daniel Rutherford','1772','Gas diatómico que constituye el 78% de la atmósfera terrestre con un triple enlace extraordinariamente estable.',['Fertilizantes nitrogenados','Criogenia industrial (N₂ líquido)','Atmósferas protectoras']],
  [8,'O','Oxígeno',15.999,'reactive-nonmetal',16,2,16,2,[2,6],'[He] 2s² 2p⁴',3.44,48,13.618,54.36,90.20,0.001429,'molecular','#F43F5E','Carl Wilhelm Scheele y Joseph Priestley','1774','Elemento esencial para la respiración celular y la combustión; forma el 46% de la corteza terrestre.',['Soporte vital médico','Propulsión criogénica','Metalurgia del acero']],
  [9,'F','Flúor',18.998,'halogen',17,2,17,2,[2,7],'[He] 2s² 2p⁵',3.98,42,17.423,53.53,85.03,0.001696,'gas-plasma','#A3E635','Henri Moissan','1886','El elemento más electronegativo y químicamente reactivo de toda la tabla periódica.',['Polímeros fluorados (PTFE)','Enriquecimiento de uranio','Fluoración dental y fármacos']],
  [10,'Ne','Neón',20.180,'noble-gas',18,2,18,2,[2,8],'[He] 2s² 2p⁶',null,38,21.565,24.56,27.07,0.0008999,'gas-plasma','#FB7185','William Ramsay y Morris Travers','1898','Gas noble monoatómico famoso por su intensa emisión rojo-anaranjada en descargas eléctricas.',['Señalización luminosa','Láseres de helio-neón','Refrigeración criogénica']],
  [11,'Na','Sodio',22.990,'alkali-metal',1,3,1,3,[2,8,1],'[Ne] 3s¹',0.93,190,5.139,370.87,1156,0.968,'bcc','#E2E8F0','Humphry Davy','1807','Metal alcalino blando y plateado que reacciona vigorosamente con el agua liberando hidrógeno.',['Lámparas de vapor de sodio','Refrigerante en reactores rápidos','Industria química y sal común']],
  [12,'Mg','Magnesio',24.305,'alkaline-earth',2,3,2,3,[2,8,2],'[Ne] 3s²',1.31,145,7.646,923,1363,1.738,'hcp','#CBD5E1','Joseph Black','1755','Metal estructural ultraligero esencial en la clorofila y en aleaciones de alta relación resistencia-peso.',['Aleaciones automotrices y aéreas','Fuegos artificiales','Suplementación biológica']],
  [13,'Al','Aluminio',26.982,'post-transition',13,3,13,3,[2,8,3],'[Ne] 3s² 3p¹',1.61,118,5.986,933.47,2792,2.70,'fcc','#D1D5DB','Hans Christian Ørsted','1825','El metal más abundante de la corteza terrestre, ligero, dúctil y protegido por una capa pasiva de alúmina.',['Fuselajes aeronáuticos','Líneas eléctricas','Envases y arquitectura']],
  [14,'Si','Silicio',28.085,'metalloid',14,3,14,3,[2,8,4],'[Ne] 3s² 3p²',1.90,111,8.152,1687,3538,2.3296,'diamond','#64748B','Jöns Jacob Berzelius','1824','Metaloide tetravalente que forma la columna vertebral de los minerales silicatos y la microelectrónica.',['Obleas semiconductoras y CPUs','Paneles solares fotovoltaicos','Siliconas y vidrios']],
  [15,'P','Fósforo',30.974,'reactive-nonmetal',15,3,15,3,[2,8,5],'[Ne] 3s² 3p³',2.19,98,10.487,317.30,553.6,1.823,'orthorhombic','#EF4444','Hennig Brand','1669','No metal multiforme fundamental para el ADN, las membranas celulares y la transferencia de energía ATP.',['Fertilizantes fosfatados','Semiconductores dopados','Fósforos y pirotecnia']],
  [16,'S','Azufre',32.06,'reactive-nonmetal',16,3,16,3,[2,8,6],'[Ne] 3s² 3p⁴',2.58,88,10.360,388.36,717.87,2.07,'orthorhombic','#FACC15','Conocido desde la Antigüedad','Antigüedad','No metal amarillo brillante que forma anillos octoatómicos S₈ y abunda en zonas volcánicas.',['Producción de ácido sulfúrico','Vulcanización del caucho','Fungicidas agrícolas']],
  [17,'Cl','Cloro',35.45,'halogen',17,3,17,3,[2,8,7],'[Ne] 3s² 3p⁵',3.16,79,12.968,171.6,239.11,0.003214,'gas-plasma','#84CC16','Carl Wilhelm Scheele','1774','Halógeno amarillo-verdoso de elevado potencial oxidante vital para la potabilización y la química orgánica.',['Desinfección de agua potable','Fabricación de PVC','Blanqueadores y disolventes']],
  [18,'Ar','Argón',39.948,'noble-gas',18,3,18,3,[2,8,8],'[Ne] 3s² 3p⁶',null,71,15.760,83.80,87.30,0.0017837,'gas-plasma','#A78BFA','Lord Rayleigh y William Ramsay','1894','Tercer gas más abundante de la atmósfera terrestre, totalmente inerte bajo condiciones estándar.',['Soldadura TIG y MIG','Relleno de ventanas térmicas','Iluminación incandescente']],
  [19,'K','Potasio',39.098,'alkali-metal',1,4,1,4,[2,8,8,1],'[Ar] 4s¹',0.82,243,4.341,336.53,1032,0.89,'bcc','#C4B5FD','Humphry Davy','1807','Metal alcalino blando indispensable para el potencial eléctrico de las neuronas y la fisiología vegetal.',['Fertilizantes NPK','Regulación electrolítica','Pólvora y vidrio óptico']],
  [20,'Ca','Calcio',40.078,'alkaline-earth',2,4,2,4,[2,8,8,2],'[Ar] 4s²',1.00,194,6.113,1115,1757,1.54,'fcc','#E5E7EB','Humphry Davy','1808','Metal alcalinotérreo esencial para la mineralización ósea, el cemento y la señalización celular.',['Cemento Portland y cal','Estructura ósea y dental','Desoxidante metalúrgico']],
  [21,'Sc','Escandio',44.956,'transition-metal',3,4,3,4,[2,8,9,2],'[Ar] 3d¹ 4s²',1.36,184,6.561,1814,3109,2.989,'hcp','#CBD5E1','Lars Fredrik Nilson','1879','Primer metal de transición del bloque d; ligero y capaz de reforzar drásticamente aleaciones de aluminio.',['Aleaciones aeroespaciales Al-Sc','Lámparas de halogenuros metálicos','Cuadros de bicicleta de competición']],
  [22,'Ti','Titanio',47.867,'transition-metal',4,4,4,4,[2,8,10,2],'[Ar] 3d² 4s²',1.54,176,6.828,1941,3560,4.54,'hcp','#94A3B8','William Gregor','1791','Metal de transición biocompatible con extraordinaria resistencia mecánica, baja densidad y nula corrosión.',['Implantes médicos y prótesis','Turbinas y fuselajes espaciales','Pigmento blanco TiO₂']],
  [23,'V','Vanadio',50.942,'transition-metal',5,4,5,4,[2,8,11,2],'[Ar] 3d³ 4s²',1.63,171,6.746,2183,3680,6.11,'bcc','#9CA3AF','Andrés Manuel del Río','1801','Metal dúctil y resistente a la corrosión que exhibe llamativos colores en sus múltiples estados de oxidación.',['Aceros de herramientas de alta tenacidad','Baterías de flujo redox','Catalizadores industriales']],
  [24,'Cr','Cromo',51.996,'transition-metal',6,4,6,4,[2,8,13,1],'[Ar] 3d⁵ 4s¹',1.66,166,6.767,2180,2944,7.15,'bcc','#E2E8F0','Louis Nicolas Vauquelin','1797','Metal duro de brillo especular que aporta resistencia inoxidable a los aceros y color a rubíes y esmeraldas.',['Acero inoxidable','Cromado decorativo y anticorrosivo','Pigmentos y curtido']],
  [25,'Mn','Manganeso',54.938,'transition-metal',7,4,7,4,[2,8,13,2],'[Ar] 3d⁵ 4s²',1.55,161,7.434,1519,2334,7.44,'bcc','#9E9EA8','Johan Gottlieb Gahn','1774','Elemento indispensable en la fabricación de acero para desulfurar y aumentar la resistencia al desgaste.',['Aceros ferroviarios y blindados','Cátodos de baterías Li-Mn','Pilas alcalinas']],
  [26,'Fe','Hierro',55.845,'transition-metal',8,4,8,4,[2,8,14,2],'[Ar] 3d⁶ 4s²',1.83,156,7.902,1811,3134,7.874,'bcc','#71717A','Conocido desde la Antigüedad','Antigüedad','El metal más utilizado por la civilización, ferromagnético a temperatura ambiente y núcleo del planeta Tierra.',['Acero estructural y construcción','Hemoglobina en la sangre','Imanes y motores eléctricos']],
  [27,'Co','Cobalto',58.933,'transition-metal',9,4,9,4,[2,8,15,2],'[Ar] 3d⁷ 4s²',1.88,152,7.881,1768,3200,8.86,'hcp','#60A5FA','Georg Brandt','1735','Metal ferromagnético de alta temperatura de Curie, célebre por sus intensos pigmentos azul cobalto.',['Superaleaciones de turbinas','Cátodos de baterías NMC/LCO','Pigmentos cerámicos azules']],
  [28,'Ni','Níquel',58.693,'transition-metal',10,4,10,4,[2,8,16,2],'[Ar] 3d⁸ 4s²',1.91,149,7.640,1728,3186,8.912,'fcc','#C7D0D8','Axel Fredrik Cronstedt','1751','Metal blanco plateado tenaz y resistente a la oxidación, clave en aceros austeníticos y monedas.',['Acero inoxidable austenítico','Acuñación de monedas','Aleaciones con memoria de forma']],
  [29,'Cu','Cobre',63.546,'transition-metal',11,4,11,4,[2,8,18,1],'[Ar] 3d¹⁰ 4s¹',1.90,145,7.726,1357.77,2835,8.96,'fcc','#D97736','Conocido desde la Antigüedad','Antigüedad','Metal rojizo de excepcional conductividad eléctrica y térmica, pilar de la electrificación moderna.',['Cableado eléctrico y bobinados','Tuberías y arquitectura','Aleaciones de bronce y latón']],
  [30,'Zn','Zinc',65.38,'transition-metal',12,4,12,4,[2,8,18,2],'[Ar] 3d¹⁰ 4s²',1.65,142,9.394,692.68,1180,7.134,'hcp','#94A3B8','Andreas Sigismund Marggraf','1746','Metal azulado-plateado vital para proteger el acero mediante galvanización y para cientos de enzimas humanas.',['Galvanizado anticorrosivo','Latón (aleación con cobre)','Ánodos de sacrificio y pilas']],
  [31,'Ga','Galio',69.723,'post-transition',13,4,13,4,[2,8,18,3],'[Ar] 3d¹⁰ 4s² 4p¹',1.81,136,5.999,302.91,2477,5.907,'orthorhombic','#B8C4D4','Lecoq de Boisbaudran','1875','Metal plateado que funde en la palma de la mano (29.8 °C) y forma semiconductores directos de alta frecuencia.',['LEDs azules y blancos (GaN)','Chips RF 5G (GaAs)','Termómetros de alta temperatura']],
  [32,'Ge','Germanio',72.630,'metalloid',14,4,14,4,[2,8,18,4],'[Ar] 3d¹⁰ 4s² 4p²',2.01,125,7.899,1211.40,3106,5.323,'diamond','#7C8594','Clemens Winkler','1886','Metaloide semiconductor que protagonizó la invención del primer transistor y es transparente al infrarrojo.',['Fibra óptica de larga distancia','Óptica infrarroja térmica','Fotovoltaica espacial']],
  [33,'As','Arsénico',74.922,'metalloid',15,4,15,4,[2,8,18,5],'[Ar] 3d¹⁰ 4s² 4p³',2.18,114,9.789,1090,887,5.776,'rhombohedral','#5B6472','Alberto Magno','1250','Metaloide gris metálico que sublima al calentarse y resulta esencial como dopante en semiconductores rápidos.',['Arseniuro de galio (microondas)','Dopado de silicio tipo n','Aleaciones de plomo para baterías']],
  [34,'Se','Selenio',78.971,'reactive-nonmetal',16,4,16,4,[2,8,18,6],'[Ar] 3d¹⁰ 4s² 4p⁴',2.55,103,9.752,494,958,4.809,'hcp','#6B7280','Jöns Jacob Berzelius','1817','No metal fotoconductor cuya resistencia eléctrica cae drásticamente al recibir luz.',['Células solares CIGS','Decoloración de vidrio','Oligoelemento antioxidante']],
  [35,'Br','Bromo',79.904,'halogen',17,4,17,4,[2,8,18,7],'[Ar] 3d¹⁰ 4s² 4p⁵',2.96,94,11.814,265.8,332.0,3.122,'molecular','#991B1B','Antoine Jérôme Balard','1826','El único elemento no metálico que es líquido a temperatura ambiente, de color rojo pardo y vapor denso.',['Retardantes de llama','Fluidos de perforación petrolera','Síntesis farmacéutica']],
  [36,'Kr','Kriptón',83.798,'noble-gas',18,4,18,4,[2,8,18,8],'[Ar] 3d¹⁰ 4s² 4p⁶',3.00,88,14.000,115.79,119.93,0.003733,'gas-plasma','#C084FC','William Ramsay y Morris Travers','1898','Gas noble pesado cuya emisión espectral sirvió durante décadas para definir el metro patrón internacional.',['Flashes fotográficos de alta velocidad','Láseres excímeros (KrF)','Propulsores iónicos satelitales']],
  [37,'Rb','Rubidio',85.468,'alkali-metal',1,5,1,5,[2,8,18,8,1],'[Kr] 5s¹',0.82,265,4.177,312.46,961,1.532,'bcc','#D8DCE3','Robert Bunsen y Gustav Kirchhoff','1861','Metal alcalino blando que arde espontáneamente al aire húmedo y presenta una transición atómica ultraprecisa.',['Relojes atómicos GPS','Trampas magneto-ópticas (BEC)','Células fotoeléctricas']],
  [38,'Sr','Estroncio',87.62,'alkaline-earth',2,5,2,5,[2,8,18,8,2],'[Kr] 5s²',0.95,219,5.695,1050,1655,2.64,'fcc','#E4DCCB','Adair Crawford','1790','Metal alcalinotérreo que produce un intenso color carmesí en llamas y permite los relojes ópticos más exactos.',['Relojes atómicos ópticos de red','Pirotecnia de color rojo intenso','Imanes de ferrita cerámica']],
  [39,'Y','Itrio',88.906,'transition-metal',3,5,3,5,[2,8,18,9,2],'[Kr] 4d¹ 5s²',1.22,212,6.217,1799,3609,4.469,'hcp','#CBD5E1','Johan Gadolin','1794','Metal de tierras raras clave en fósforos LED, láseres de estado sólido y superconductores de alta temperatura.',['Láseres Nd:YAG quirúrgicos','Superconductores YBCO','Fósforos para iluminación LED']],
  [40,'Zr','Circonio',91.224,'transition-metal',4,5,4,5,[2,8,18,10,2],'[Kr] 4d² 5s²',1.33,206,6.634,2128,4682,6.506,'hcp','#94A3B8','Martin Heinrich Klaproth','1789','Metal altamente refractario y transparente a los neutrones térmicos, con óxido semejante al diamante.',['Vainas de combustible nuclear','Implantes dentales de circonia','Recubrimientos refractarios']],
  [41,'Nb','Niobio',92.906,'transition-metal',5,5,5,5,[2,8,18,12,1],'[Kr] 4d⁴ 5s¹',1.6,198,6.759,2750,5017,8.57,'bcc','#9BA4B5','Charles Hatchett','1801','Metal dúctil superconductor de color gris brillante que resiste corrosión extrema y temperaturas de cohete.',['Imanes superconductores del LHC y RMN','Toberas de motores espaciales','Aceros microaleados de gasoductos']],
  [42,'Mo','Molibdeno',95.95,'transition-metal',6,5,6,5,[2,8,18,13,1],'[Kr] 4d⁵ 5s¹',2.16,190,7.092,2896,4912,10.22,'bcc','#7F8A99','Carl Wilhelm Scheele','1778','Metal de altísimo punto de fusión indispensable tanto en aceros de ultra-resistencia como en la fijación biológica de nitrógeno.',['Aceros inoxidables marinos','Lubricantes sólidos MoS₂','Filamentos y hornos de vacío']],
  [43,'Tc','Tecnecio',98,'transition-metal',7,5,7,5,[2,8,18,13,2],'[Kr] 4d⁵ 5s²',1.9,183,7.28,2430,4538,11.5,'hcp','#9CA3AF','Emilio Segrè y Carlo Perrier','1937','El elemento más ligero sin isótopos estables; su isómero Tc-99m es el radiofármaco más usado en medicina nuclear.',['Gammagrafía cardíaca y ósea (Tc-99m)','Inhibidor de corrosión en acero','Calibración de detectores beta']],
  [44,'Ru','Rutenio',101.07,'transition-metal',8,5,8,5,[2,8,18,15,1],'[Kr] 4d⁷ 5s¹',2.2,178,7.361,2607,4423,12.37,'hcp','#CBD5E1','Karl Ernst Claus','1844','Metal duro del grupo del platino con extraordinaria actividad catalítica en química fina y energía solar.',['Resistencias de película gruesa','Celdas solares sensibilizadas','Catalizadores de metátesis']],
  [45,'Rh','Rodio',102.91,'transition-metal',9,5,9,5,[2,8,18,16,1],'[Kr] 4d⁸ 5s¹',2.28,173,7.459,2237,3968,12.41,'fcc','#F1F5F9','William Hyde Wollaston','1803','Uno de los metales preciosos más reflectantes y escasos; inmune a ácidos y oxidación a altas temperaturas.',['Convertidores catalíticos automotrices','Baños reflectantes de joyería','Termopares de platino-rodio']],
  [46,'Pd','Paladio',106.42,'transition-metal',10,5,10,5,[2,8,18,18],'[Kr] 4d¹⁰',2.20,169,8.337,1828.05,3236,12.02,'fcc','#E2E8F0','William Hyde Wollaston','1803','Metal noble capaz de absorber hasta 900 veces su propio volumen de hidrógeno a temperatura ambiente.',['Purificación de hidrógeno','Catalizadores de acoplamiento cruzado','Electrónica multicapa y odontología']],
  [47,'Ag','Plata',107.87,'transition-metal',11,5,11,5,[2,8,18,18,1],'[Kr] 4d¹⁰ 5s¹',1.93,165,7.576,1234.93,2435,10.501,'fcc','#F8FAFC','Conocida desde la Antigüedad','Antigüedad','El elemento con mayor conductividad eléctrica y térmica, además de mayor reflectividad óptica visible.',['Contactos eléctricos y pasta solar','Espejos de telescopios y joyería','Agentes antimicrobianos médicos']],
  [48,'Cd','Cadmio',112.41,'transition-metal',12,5,12,5,[2,8,18,18,2],'[Kr] 4d¹⁰ 5s²',1.69,161,8.994,594.22,1040,8.69,'hcp','#B4BCC8','Friedrich Stromeyer','1817','Metal blando blanco-azulado con alta sección eficaz de captura neutrónica y uso en puntos cuánticos.',['Paneles solares de CdTe','Barras de control nuclear','Puntos cuánticos (QLED)']],
  [49,'In','Indio',114.82,'post-transition',13,5,13,5,[2,8,18,18,3],'[Kr] 4d¹⁰ 5s² 5p¹',1.78,156,5.786,429.75,2345,7.31,'tetragonal','#CBD5E1','Ferdinand Reich y Theodor Richter','1863','Metal tan blando que puede rayarse con la uña y emite un característico crujido al doblarse.',['Pantallas táctiles ITO transparentes','Soldaduras de bajo punto de fusión','Sellos criogénicos de alto vacío']],
  [50,'Sn','Estaño',118.71,'post-transition',14,5,14,5,[2,8,18,18,4],'[Kr] 4d¹⁰ 5s² 5p²',1.96,145,7.344,505.08,2875,7.287,'tetragonal','#9CA3AF','Conocido desde la Antigüedad','Antigüedad','Metal maleable que permitió la Edad del Bronce y hoy sostiene toda la soldadura electrónica sin plomo.',['Soldadura electrónica sin plomo','Hojalata anticorrosiva','Aleaciones de bronce y peltre']],
  [51,'Sb','Antimonio',121.76,'metalloid',15,5,15,5,[2,8,18,18,5],'[Kr] 4d¹⁰ 5s² 5p³',2.05,133,8.608,903.78,1860,6.685,'rhombohedral','#8D96A5','Conocido desde la Antigüedad','Antigüedad','Metaloide brillante y quebradizo que se expande al solidificar, ideal para fundiciones de precisión.',['Retardantes de llama','Rejillas de baterías plomo-ácido','Detectores infrarrojos InSb']],
  [52,'Te','Telurio',127.60,'metalloid',16,5,16,5,[2,8,18,18,6],'[Kr] 4d¹⁰ 5s² 5p⁴',2.1,123,9.010,722.66,1261,6.232,'hcp','#94A3B8','Franz-Joseph Müller von Reichenstein','1782','Metaloide escaso de brillo plateado esencial en dispositivos termoeléctricos y paneles solares delgados.',['Refrigeradores termoeléctricos Peltier','Células solares CdTe','Discos ópticos regrabables']],
  [53,'I','Yodo',126.90,'halogen',17,5,17,5,[2,8,18,18,7],'[Kr] 4d¹⁰ 5s² 5p⁵',2.66,115,10.451,386.85,457.4,4.93,'orthorhombic','#6D28D9','Bernard Courtois','1811','Halógeno sólido de brillo casi metálico que sublima en un espectacular vapor violeta e integra las hormonas tiroideas.',['Medios de contraste radiográfico','Antisépticos y salud tiroidea','Propulsor en motores iónicos']],
  [54,'Xe','Xenón',131.29,'noble-gas',18,5,18,5,[2,8,18,18,8],'[Kr] 4d¹⁰ 5s² 5p⁶',2.6,108,12.130,161.4,165.03,0.005887,'gas-plasma','#38BDF8','William Ramsay y Morris Travers','1898','Gas noble denso capaz de formar compuestos químicos reales y generar un intenso destello azul-blanco.',['Propulsores iónicos de sondas espaciales','Faros y proyectores de arco de xenón','Detectores de materia oscura']],
  [55,'Cs','Cesio',132.91,'alkali-metal',1,6,1,6,[2,8,18,18,8,1],'[Xe] 6s¹',0.79,298,3.894,301.59,944,1.873,'bcc','#EAB308','Robert Bunsen y Gustav Kirchhoff','1860','Metal dorado pálido que funde cerca de la temperatura ambiente y define el segundo del Sistema Internacional.',['Relojes atómicos primarios (SI)','Fluidos de perforación de alta densidad','Células fotoeléctricas']],
  [56,'Ba','Bario',137.33,'alkaline-earth',2,6,2,6,[2,8,18,18,8,2],'[Xe] 6s²',0.89,253,5.212,1000,2170,3.594,'bcc','#A8B0BC','Humphry Davy','1808','Metal alcalinotérreo pesado cuyo sulfato insoluble bloquea los rayos X para estudios digestivos.',['Contrastes médicos BaSO₄','Superconductores de alta Tc','Fuegos artificiales verde esmeralda']],
  [57,'La','Lantano',138.91,'lanthanide',3,6,3,9,[2,8,18,18,9,2],'[Xe] 5d¹ 6s²',1.1,195,5.577,1193,3737,6.145,'hcp','#CBD5E1','Carl Gustaf Mosander','1839','Encabeza la serie de los lantánidos; eleva el índice de refracción en lentes de cámaras profesionales.',['Lentes ópticas de baja dispersión','Baterías NiMH de vehículos híbridos','Electrodos de arco de carbono']],
  [58,'Ce','Cerio',140.12,'lanthanide',3,6,4,9,[2,8,18,19,9,2],'[Xe] 4f¹ 5d¹ 6s²',1.12,185,5.539,1068,3716,6.770,'fcc','#D1D5DB','Jöns Jacob Berzelius y Wilhelm Hisinger','1803','El lantánido más abundante de la corteza; produce chispas al golpearse y pule cristales con precisión atómica.',['Piedras de encendedor (ferrocerio)','Pulido óptico de precisión','Convertidores catalíticos de tres vías']],
  [59,'Pr','Praseodimio',140.91,'lanthanide',3,6,5,9,[2,8,18,21,8,2],'[Xe] 4f³ 6s²',1.13,247,5.473,1208,3793,6.773,'hcp','#A7F3D0','Carl Auer von Welsbach','1885','Lantánido plateado que tiñe de amarillo verdoso el vidrio protector utilizado por soldadores y vidrieros.',['Gafas de protección para soplado de vidrio','Imanes de alta potencia en turbinas','Amplificadores de fibra óptica']],
  [60,'Nd','Neodimio',144.24,'lanthanide',3,6,6,9,[2,8,18,22,8,2],'[Xe] 4f⁴ 6s²',1.14,206,5.525,1297,3347,7.007,'hcp','#CBD5E1','Carl Auer von Welsbach','1885','Corazón de los imanes permanentes más potentes jamás fabricados (Nd₂Fe₁₄B), clave en la transición energética.',['Imanes de turbinas eólicas y VE','Láseres de estado sólido Nd:YAG','Auriculares y discos duros']],
  [61,'Pm','Prometio',145,'lanthanide',3,6,7,9,[2,8,18,23,8,2],'[Xe] 4f⁵ 6s²',1.13,205,5.582,1315,3273,7.26,'hcp','#A7F3D0','Jacob A. Marinsky y col.','1945','Único lantánido completamente radiactivo; emite partículas beta limpias aprovechadas en microbaterías espaciales.',['Baterías nucleares betavoltaicas','Pinturas luminosas de seguridad','Medidores de espesor industrial']],
  [62,'Sm','Samario',150.36,'lanthanide',3,6,8,9,[2,8,18,24,8,2],'[Xe] 4f⁶ 6s²',1.17,238,5.644,1345,2067,7.52,'rhombohedral','#D1D5DB','Lecoq de Boisbaudran','1879','Lantánido cuyos imanes de samario-cobalto mantienen su magnetismo a temperaturas extremas superiores a 300 °C.',['Imanes SmCo aeroespaciales','Absorbedores de neutrones','Terapia oncológica paliativa']],
  [63,'Eu','Europio',151.96,'lanthanide',3,6,9,9,[2,8,18,25,8,2],'[Xe] 4f⁷ 6s²',1.2,231,5.670,1099,1802,5.243,'bcc','#E2E8F0','Eugène-Anatole Demarçay','1901','El lantánido más reactivo; sus compuestos emiten luminiscencia roja y azul ultravioleta sumamente pura.',['Tinta fluorescente antifalsificación en euros','Fósforos LED y pantallas','Marcadores biológicos luminiscentes']],
  [64,'Gd','Gadolinio',157.25,'lanthanide',3,6,10,9,[2,8,18,25,9,2],'[Xe] 4f⁷ 5d¹ 6s²',1.2,233,6.150,1585,3546,7.895,'hcp','#CBD5E1','Jean Charles Galissard de Marignac','1880','Fuertemente paramagnético por sus 7 electrones f desapareados y poseedor de la mayor captura neutrónica natural.',['Contrastes en resonancia magnética','Refrigeración magnética','Blindaje de reactores nucleares']],
  [65,'Tb','Terbio',158.93,'lanthanide',3,6,11,9,[2,8,18,27,8,2],'[Xe] 4f⁹ 6s²',1.2,225,5.864,1629,3503,8.229,'hcp','#D1D5DB','Carl Gustaf Mosander','1843','Metal blando magnetostrictivo que cambia de longitud bajo campos magnéticos y emite intensa fluorescencia verde.',['Aleación Terfenol-D (sonar y actuadores)','Fósforos verdes en iluminación','Estabilizador en celdas de combustible']],
  [66,'Dy','Disprosio',162.50,'lanthanide',3,6,12,9,[2,8,18,28,8,2],'[Xe] 4f¹⁰ 6s²',1.22,228,5.939,1680,2840,8.55,'hcp','#CBD5E1','Lecoq de Boisbaudran','1886','Imprescindible para que los imanes de neodimio en motores de vehículos eléctricos no pierdan coercitividad con el calor.',['Motores de tracción eléctrica','Barras de control nuclear','Iluminación de halogenuros']],
  [67,'Ho','Holmio',164.93,'lanthanide',3,6,13,9,[2,8,18,29,8,2],'[Xe] 4f¹¹ 6s²',1.23,226,6.022,1734,2993,8.795,'hcp','#D1D5DB','Per Teodor Cleve y Marc Delafontaine','1878','Posee el momento magnético atómico más elevado de cualquier elemento natural conocido.',['Concentradores de flujo magnético','Láseres médicos Ho:YAG urológicos','Colorante amarillo-rojo en circonia']],
  [68,'Er','Erbio',167.26,'lanthanide',3,6,14,9,[2,8,18,30,8,2],'[Xe] 4f¹² 6s²',1.24,226,6.108,1802,3141,9.066,'hcp','#FBCFE8','Carl Gustaf Mosander','1843','Elemento cuya transición óptica a 1550 nm permite amplificar la señal de internet en cables submarinos.',['Amplificadores de fibra óptica (EDFA)','Láseres dermatológicos y dentales','Vidrio óptico de tono rosado']],
  [69,'Tm','Tulio',168.93,'lanthanide',3,6,15,9,[2,8,18,31,8,2],'[Xe] 4f¹³ 6s²',1.25,222,6.184,1818,2223,9.321,'hcp','#CBD5E1','Per Teodor Cleve','1879','El lantánido estable menos abundante en la Tierra; permite fuentes portátiles de rayos X sin electricidad externa.',['Equipos portátiles de rayos X','Láseres quirúrgicos de 2 µm','Superconductores cerámicos']],
  [70,'Yb','Iterbio',173.05,'lanthanide',3,6,16,9,[2,8,18,32,8,2],'[Xe] 4f¹⁴ 6s²',1.1,222,6.254,1097,1469,6.965,'fcc','#D1D5DB','Jean Charles Galissard de Marignac','1878','Lantánido de capa 4f completa utilizado en los láseres de fibra industrial más potentes y relojes ópticos.',['Láseres industriales de fibra de Yb','Relojes atómicos de red óptica','Medidores de tensión sísmica']],
  [71,'Lu','Lutecio',174.97,'lanthanide',3,6,17,9,[2,8,18,32,9,2],'[Xe] 4f¹⁴ 5d¹ 6s²',1.27,217,5.426,1925,3675,9.84,'hcp','#CBD5E1','Georges Urbain y Carl Auer von Welsbach','1907','El lantánido más denso, duro y costoso; sus cristales centelleadores detectan fotones en tomógrafos PET.',['Detectores médicos PET (LSO)','Catalizadores de craqueo petrolero','Datación geocronológica Lu-Hf']],
  [72,'Hf','Hafnio',178.49,'transition-metal',4,6,4,6,[2,8,18,32,10,2],'[Xe] 4f¹⁴ 5d² 6s²',1.3,208,6.825,2506,4876,13.31,'hcp','#94A3B8','Dirk Coster y George de Hevesy','1923','Análogo químico del circonio pero con enorme absorción neutrónica y un óxido dieléctrico clave en microchips.',['Dieléctricos high-k en procesadores','Barras de control en submarinos nucleares','Boquillas de corte por plasma']],
  [73,'Ta','Tantalio',180.95,'transition-metal',5,6,5,6,[2,8,18,32,11,2],'[Xe] 4f¹⁴ 5d³ 6s²',1.5,200,7.550,3290,5731,16.654,'bcc','#6B7280','Anders Gustaf Ekeberg','1802','Metal refractario azulado-gris inmune a casi todo ataque ácido e implantado sin rechazo en el cuerpo humano.',['Condensadores electrónicos compactos','Implantes quirúrgicos y suturas','Reactores químicos resistentes a ácidos']],
  [74,'W','Wolframio',183.84,'transition-metal',6,6,6,6,[2,8,18,32,12,2],'[Xe] 4f¹⁴ 5d⁴ 6s²',2.36,193,7.864,3695,5828,19.25,'bcc','#64748B','Juan José y Fausto Elhuyar','1783','Posee el punto de fusión más alto de todos los metales (3422 °C) y una densidad comparable a la del oro.',['Filamentos y electrodos TIG','Carburo de tungsteno en herramientas','Blindajes contra radiación']],
  [75,'Re','Renio',186.21,'transition-metal',7,6,7,6,[2,8,18,32,13,2],'[Xe] 4f¹⁴ 5d⁵ 6s²',1.9,188,7.833,3459,5869,21.02,'hcp','#9CA3AF','Walter Noddack, Ida Tacke y Otto Berg','1925','Último elemento estable descubierto en la naturaleza; soporta calor extremo sin fluencia mecánica en álabes de reactores.',['Superaleaciones de turbinas a reacción','Catalizadores de reformado de gasolina','Termopares hasta 2200 °C']],
  [76,'Os','Osmio',190.23,'transition-metal',8,6,8,6,[2,8,18,32,14,2],'[Xe] 4f¹⁴ 5d⁶ 6s²',2.2,185,8.438,3306,5285,22.59,'hcp','#60A5FA','Smithson Tennant','1803','El elemento natural más denso conocido (22.59 g/cm³), con un distintivo brillo metálico blanco azulado.',['Puntas de plumas estilográficas','Contactos eléctricos de ultra-desgaste','Tinción de muestras en microscopía']],
  [77,'Ir','Iridio',192.22,'transition-metal',9,6,9,6,[2,8,18,32,15,2],'[Xe] 4f¹⁴ 5d⁷ 6s²',2.20,180,8.967,2719,4701,22.56,'fcc','#E2E8F0','Smithson Tennant','1803','El metal más resistente a la corrosión que existe; su capa geológica K-Pg reveló el impacto del asteroide cretácico.',['Bujías aeroespaciales de larga vida','Crisoles de crecimiento de zafiro','Ánodos de electrólisis']],
  [78,'Pt','Platino',195.08,'transition-metal',10,6,10,6,[2,8,18,32,17,1],'[Xe] 4f¹⁴ 5d⁹ 6s¹',2.28,177,8.959,2041.4,4098,21.46,'fcc','#F1F5F9','Antonio de Ulloa','1735','Metal precioso denso, maleable y catalizador maestro en celdas de combustible de hidrógeno y quimioterapia.',['Catalizadores automotrices y PEM','Fármacos antitumorales (cisplatino)','Joyería de alta pureza']],
  [79,'Au','Oro',196.97,'transition-metal',11,6,11,6,[2,8,18,32,18,1],'[Xe] 4f¹⁴ 5d¹⁰ 6s¹',2.54,174,9.226,1337.33,3129,19.282,'fcc','#FBBF24','Conocido desde la Antigüedad','Antigüedad','Metal noble de intenso brillo dorado debido a efectos relativistas en sus electrones, inmune a la oxidación y sumamente maleable.',['Microcontactos electrónicos y satélites','Reserva monetaria y joyería','Nanopartículas biomédicas']],
  [80,'Hg','Mercurio',200.59,'transition-metal',12,6,12,6,[2,8,18,32,18,2],'[Xe] 4f¹⁴ 5d¹⁰ 6s²',2.00,171,10.438,234.32,629.88,13.5336,'rhombohedral','#CBD5E1','Conocido desde la Antigüedad','Antigüedad','Único metal líquido en condiciones estándar gracias a la contracción relativista de su orbital 6s.',['Lámparas fluorescentes y UV','Instrumentos científicos históricos','Amalgamas y electroquímica']],
  [81,'Tl','Talio',204.38,'post-transition',13,6,13,6,[2,8,18,32,18,3],'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹',1.62,156,6.108,577,1746,11.85,'hcp','#94A3B8','William Crookes','1861','Metal gris blando identificado por su brillante línea espectral verde; sus sales alteran el transporte de potasio.',['Lentes ópticas de alto índice','Detectores infrarrojos y centelleadores','Diagnóstico cardíaco (Tl-201)']],
  [82,'Pb','Plomo',207.2,'post-transition',14,6,14,6,[2,8,18,32,18,4],'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²',2.33,154,7.417,600.61,2022,11.342,'fcc','#64748B','Conocido desde la Antigüedad','Antigüedad','Metal pesado muy denso, maleable y absorbente de radiación ionizante; producto final de cadenas radiactivas.',['Blindaje contra rayos X y gamma','Baterías de arranque plomo-ácido','Lastre naval y acústico']],
  [83,'Bi','Bismuto',208.98,'post-transition',15,6,15,6,[2,8,18,32,18,5],'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³',2.02,143,7.286,544.7,1837,9.807,'rhombohedral','#D946EF','Claude François Geoffroy','1753','Metal diamagnético de mínima toxicidad famoso por sus cristales escalonados con iridiscencia arcoíris.',['Soldaduras y munición sin plomo','Fármacos digestivos (subsalicilato)','Fusibles térmicos de rociadores']],
  [84,'Po','Polonio',209,'post-transition',16,6,16,6,[2,8,18,32,18,6],'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴',2.0,135,8.417,527,1235,9.32,'sc','#9CA3AF','Marie y Pierre Curie','1898','Elemento intensamente radiactivo emisor alfa descubierto en la pechblenda; genera gran calor por gramo.',['Eliminadores de estática industrial','Generadores termoeléctricos espaciales','Fuentes compactas de neutrones']],
  [85,'At','Astato',210,'halogen',17,6,17,6,[2,8,18,32,18,7],'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵',2.2,127,9.318,575,610,7.0,'fcc','#475569','Dale R. Corson y col.','1940','El elemento natural más escaso en la corteza terrestre, con vida media de apenas horas y comportamiento cuasi-metálico.',['Radioterapia alfa dirigida (At-211)','Investigación de química relativista']],
  [86,'Rn','Radón',222,'noble-gas',18,6,18,6,[2,8,18,32,18,8],'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶',2.2,120,10.748,202,211.3,0.00973,'gas-plasma','#F43F5E','Friedrich Ernst Dorn','1900','Gas noble radiactivo incoloro generado por el decaimiento natural del radio presente en rocas graníticas.',['Trazador hidrogeológico y sísmico','Control de calidad ambiental subterránea']],
  [87,'Fr','Francio',223,'alkali-metal',1,7,1,7,[2,8,18,32,18,8,1],'[Rn] 7s¹',0.7,348,4.073,300,950,1.87,'bcc','#FB923C','Marguerite Perey','1939','Último elemento descubierto en la naturaleza; metal alcalino altamente radiactivo e inestable (vida media de 22 minutos).',['Espectroscopía atómica de precisión','Pruebas de violación de paridad']],
  [88,'Ra','Radio',226,'alkaline-earth',2,7,2,7,[2,8,18,32,18,8,2],'[Rn] 7s²',0.9,283,5.278,973,2010,5.5,'bcc','#34D399','Marie y Pierre Curie','1898','Alcalinotérreo radiactivo que brilla con fluorescencia azulada en el aire al ionizar las moléculas cercanas.',['Terapia ósea dirigida (Ra-223)','Investigación histórica de radiactividad']],
  [89,'Ac','Actinio',227,'actinide',3,7,3,10,[2,8,18,32,18,9,2],'[Rn] 6d¹ 7s²',1.1,195,5.17,1323,3471,10.07,'fcc','#38BDF8','André-Louis Debierne','1899','Inicia la serie de los actínidos; brilla en la oscuridad con un aura azul pálida producto de su intensa radiación alfa.',['Radioinmunoterapia dirigida (Ac-225)','Fuentes de neutrones','Generadores termoeléctricos']],
  [90,'Th','Torio',232.04,'actinide',3,7,4,10,[2,8,18,32,18,10,2],'[Rn] 6d² 7s²',1.3,180,6.307,2115,5061,11.72,'fcc','#94A3B8','Jöns Jacob Berzelius','1828','Actínido débilmente radiactivo tres veces más abundante que el uranio, candidato clave para reactores nucleares seguros.',['Ciclo nuclear de torio-uranio','Mantos incandescentes y óptica','Aleaciones aeroespaciales resistentes']],
  [91,'Pa','Protactinio',231.04,'actinide',3,7,5,10,[2,8,18,32,20,9,2],'[Rn] 5f² 6d¹ 7s²',1.5,180,5.89,1841,4300,15.37,'tetragonal','#CBD5E1','Kasimir Fajans y Oswald Helmuth Göhring','1913','Actínido denso y escaso que actúa como puente isotópico entre el torio y el uranio en datación marina.',['Datación de sedimentos oceánicos','Investigación nuclear básica']],
  [92,'U','Uranio',238.03,'actinide',3,7,6,10,[2,8,18,32,21,9,2],'[Rn] 5f³ 6d¹ 7s²',1.38,175,6.194,1405.3,4404,19.1,'orthorhombic','#22C55E','Martin Heinrich Klaproth','1789','Elemento pesado primordial cuyo isótopo U-235 sostiene la fisión nuclear controlada para generar electricidad limpia.',['Combustible de centrales nucleares','Datación geológica U-Pb','Contrapesos y blindaje de alta densidad']],
  [93,'Np','Neptunio',237,'actinide',3,7,7,10,[2,8,18,32,22,9,2],'[Rn] 5f⁴ 6d¹ 7s²',1.36,175,6.266,917,4273,20.45,'orthorhombic','#94A3B8','Edwin McMillan y Philip H. Abelson','1940','Primer elemento transuránico sintético; sirve de precursor directo para producir plutonio-238 espacial.',['Precursor de Pu-238 para sondas','Detectores de neutrones rápidos']],
  [94,'Pu','Plutonio',244,'actinide',3,7,8,10,[2,8,18,32,24,8,2],'[Rn] 5f⁶ 7s²',1.28,175,6.026,912.5,3501,19.84,'monoclinic','#64748B','Glenn T. Seaborg y col.','1940','Actínido complejo con seis fases cristalinas; su isótopo Pu-238 impulsa los rovers marcianos y las sondas Voyager.',['Generadores RTG de misiones espaciales','Combustible nuclear MOX']],
  [95,'Am','Americio',243,'actinide',3,7,9,10,[2,8,18,32,25,8,2],'[Rn] 5f⁷ 7s²',1.13,175,5.974,1449,2880,13.69,'hcp','#CBD5E1','Glenn T. Seaborg y col.','1944','Actínido sintético presente cotidianamente en pequeñas cantidades en detectores domésticos de humo por ionización.',['Detectores de humo por ionización','Medidores industriales de grosor','Baterías espaciales de larga duración']],
  [96,'Cm','Curio',247,'actinide',3,7,10,10,[2,8,18,32,25,9,2],'[Rn] 5f⁷ 6d¹ 7s²',1.28,176,5.991,1613,3383,13.51,'hcp','#A78BFA','Glenn T. Seaborg y col.','1944','Emisor alfa intenso empleado en espectrómetros de los rovers de Marte para analizar la composición de las rocas.',['Espectrómetros APXS en Marte','Generadores térmicos compactos']],
  [97,'Bk','Berkelio',247,'actinide',3,7,11,10,[2,8,18,32,27,8,2],'[Rn] 5f⁹ 7s²',1.3,176,6.198,1259,2900,14.79,'hcp','#94A3B8','Stanley G. Thompson y Glenn T. Seaborg','1949','Actínido sintético usado como blanco nuclear en aceleradores para descubrir elementos superpesados como el teneso.',['Síntesis de elementos superpesados','Estudios de química 5f']],
  [98,'Cf','Californio',251,'actinide',3,7,12,10,[2,8,18,32,28,8,2],'[Rn] 5f¹⁰ 7s²',1.3,176,6.282,1173,1743,15.1,'hcp','#E2E8F0','Stanley G. Thompson y Glenn T. Seaborg','1950','Poderosa fuente portátil de neutrones por fisión espontánea capaz de arrancar reactores y detectar explosivos.',['Arranque de reactores nucleares','Análisis de carbón y minerales','Radioterapia neutrónica']],
  [99,'Es','Einstenio',252,'actinide',3,7,13,10,[2,8,18,32,29,8,2],'[Rn] 5f¹¹ 7s²',1.3,176,6.42,1133,1269,8.84,'fcc','#60A5FA','Albert Ghiorso y col.','1952','Descubierto en residuos de pruebas termonucleares; su intenso calor radiactivo vaporiza sus propias muestras cristalinas.',['Síntesis de mendelevio','Investigación de enlaces actínidos']],
  [100,'Fm','Fermio',257,'actinide',3,7,14,10,[2,8,18,32,30,8,2],'[Rn] 5f¹² 7s²',1.3,null,6.50,1800,null,9.7,'fcc','#94A3B8','Albert Ghiorso y col.','1952','Elemento más pesado que puede obtenerse mediante bombardeo neutrónico en reactores sin requerir aceleradores.',['Física nuclear de fisión','Espectroscopía de átomos pesados']],
  [101,'Md','Mendelevio',258,'actinide',3,7,15,10,[2,8,18,32,31,8,2],'[Rn] 5f¹³ 7s²',1.3,null,6.58,1100,null,10.3,'fcc','#CBD5E1','Albert Ghiorso y Glenn T. Seaborg','1955','Nombrado en honor a Dmitri Mendeléyev; fue producido átomo a átomo mediante retroceso nuclear.',['Estudios químicos de un solo átomo','Validación de periodicidad']],
  [102,'No','Nobelio',259,'actinide',3,7,16,10,[2,8,18,32,32,8,2],'[Rn] 5f¹⁴ 7s²',1.3,null,6.65,1100,null,9.9,'fcc','#94A3B8','JINR Dubna / Lawrence Berkeley','1958','Completa la subcapa 5f con 14 electrones; presenta un sorprendente estado de oxidación +2 en disolución.',['Investigación de estructura nuclear','Química acuosa de actínidos tardíos']],
  [103,'Lr','Lawrencio',266,'actinide',3,7,17,10,[2,8,18,32,32,8,3],'[Rn] 5f¹⁴ 7s² 7p¹',1.3,null,4.9,1900,null,15.6,'hcp','#64748B','Albert Ghiorso y col.','1961','Último miembro de los actínidos; efectos relativistas desplazan su último electrón hacia un orbital 7p en lugar de 6d.',['Medición de energía de ionización relativista','Física de límites nucleares']],
  [104,'Rf','Rutherfordio',267,'transition-metal',4,7,4,7,[2,8,18,32,32,10,2],'[Rn] 5f¹⁴ 6d² 7s²',null,null,6.0,2400,5800,23.2,'hcp','#94A3B8','JINR Dubna / Lawrence Berkeley','1964','Primer elemento transactinido; exhibe propiedades químicas homólogas al hafnio en fase gaseosa.',['Estudios de química relativista grupo 4']],
  [105,'Db','Dubnio',268,'transition-metal',5,7,5,7,[2,8,18,32,32,11,2],'[Rn] 5f¹⁴ 6d³ 7s²',null,null,null,null,null,29.3,'bcc','#7F8EA3','JINR Dubna / Lawrence Berkeley','1967','Elemento superpesado del grupo 5 sintetizado en aceleradores de iones pesados.',['Investigación nuclear de súper-pesados']],
  [106,'Sg','Seaborgio',269,'transition-metal',6,7,6,7,[2,8,18,32,32,12,2],'[Rn] 5f¹⁴ 6d⁴ 7s²',null,null,null,null,null,35.0,'bcc','#64748B','Lawrence Berkeley / JINR','1974','Forma complejos hexacarbonilos volátiles Sg(CO)₆ de manera análoga al molibdeno y al wolframio.',['Química organometálica en fase gas']],
  [107,'Bh','Bohrio',270,'transition-metal',7,7,7,7,[2,8,18,32,32,13,2],'[Rn] 5f¹⁴ 6d⁵ 7s²',null,null,null,null,null,37.1,'hcp','#94A3B8','GSI Darmstadt','1981','Nombrado en honor a Niels Bohr; se comporta químicamente como un homólogo pesado del renio.',['Física de fusión fría nuclear']],
  [108,'Hs','Hasio',277,'transition-metal',8,7,8,7,[2,8,18,32,32,14,2],'[Rn] 5f¹⁴ 6d⁶ 7s²',null,null,null,null,null,40.7,'hcp','#60A5FA','GSI Darmstadt','1984','Elemento superpesado altamente denso capaz de formar tetróxido volátil HsO₄ como el osmio.',['Pruebas de capas nucleares cerradas']],
  [109,'Mt','Meitnerio',278,'transition-metal',9,7,9,7,[2,8,18,32,32,15,2],'[Rn] 5f¹⁴ 6d⁷ 7s²',null,null,null,null,null,37.4,'fcc','#CBD5E1','GSI Darmstadt','1982','Nombrado en honor a Lise Meitner, pionera de la fisión nuclear; solo existen átomos individuales por milisegundos.',['Investigación de vidas medias nucleares']],
  [110,'Ds','Darmstadtio',281,'transition-metal',10,7,10,7,[2,8,18,32,32,17,1],'[Rn] 5f¹⁴ 6d⁹ 7s¹',null,null,null,null,null,34.8,'bcc','#E2E8F0','GSI Darmstadt','1994','Elemento sintético del grupo del platino producido en colisiones de níquel-62 contra plomo-208.',['Física de isótopos ricos en neutrones']],
  [111,'Rg','Roentgenio',282,'transition-metal',11,7,11,7,[2,8,18,32,32,18,1],'[Rn] 5f¹⁴ 6d¹⁰ 7s¹',null,null,null,null,null,28.7,'bcc','#F59E0B','GSI Darmstadt','1994','Homólogo superpesado del oro; los cálculos predicen una apariencia plateada debido a efectos relativistas extremos.',['Estudios teóricos de enlace relativista']],
  [112,'Cn','Copernicio',285,'transition-metal',12,7,12,7,[2,8,18,32,32,18,2],'[Rn] 5f¹⁴ 6d¹⁰ 7s²',null,null,null,null,340,23.7,'hcp','#94A3B8','GSI Darmstadt','1996','Su capa 7s contraída relativistamente lo vuelve tan volátil que podría comportarse casi como un gas noble líquido.',['Cromatografía termal de átomos individuales']],
  [113,'Nh','Nihonio',286,'post-transition',13,7,13,7,[2,8,18,32,32,18,3],'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹',null,null,null,700,1400,16,'fcc','#CBD5E1','RIKEN (Japón)','2004','Primer elemento descubierto en Asia; producido al colisionar núcleos de zinc contra bismuto.',['Investigación de estabilidad nuclear']],
  [114,'Fl','Flerovio',289,'post-transition',14,7,14,7,[2,8,18,32,32,18,4],'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²',null,null,null,200,380,14,'fcc','#94A3B8','JINR Dubna / LLNL','1998','Situado cerca de la hipotética isla de estabilidad nuclear; exhibe carácter casi noble y altísima volatilidad.',['Búsqueda de la isla de estabilidad']],
  [115,'Mc','Moscovio',290,'post-transition',15,7,15,7,[2,8,18,32,32,18,5],'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³',null,null,null,700,1400,13.5,'fcc','#A1A1AA','JINR Dubna / LLNL','2003','Elemento sintético pesado cuyas cadenas de desintegración alfa confirman propiedades del nihonio.',['Espectroscopía alfa de superpesados']],
  [116,'Lv','Livermorio',293,'post-transition',16,7,16,7,[2,8,18,32,32,18,6],'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴',null,null,null,700,1100,12.9,'fcc','#94A3B8','JINR Dubna / LLNL','2000','Calcógeno superpesado sintetizado bombardeando curio-248 con un haz intenso de calcio-48.',['Física de fusión caliente con Ca-48']],
  [117,'Ts','Teneso',294,'halogen',17,7,17,7,[2,8,18,32,32,18,7],'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵',null,null,null,700,883,7.2,'fcc','#A855F7','JINR Dubna / ORNL','2010','Segundo elemento más pesado conocido; el acoplamiento espín-órbita le confiere carácter semimetálico.',['Estudio de límites de la tabla periódica']],
  [118,'Og','Oganesón',294,'noble-gas',18,7,18,7,[2,8,18,32,32,18,8],'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶',null,null,null,325,450,5.0,'gas-plasma','#818CF8','JINR Dubna / LLNL','2002','Cierra el séptimo periodo; efectos relativistas podrían convertirlo en un sólido semiconductor polarizable a 25 °C.',['Física teórica de estructura electrónica extrema']]
];

function inferBlock(category: ElementCategory, group: number): ElementBlock {
  if (category === 'lanthanide' || category === 'actinide') return 'f';
  if (group <= 2) return 's';
  if (group >= 13) return 'p';
  return 'd';
}

function inferPhase(melting: number | null, boiling: number | null, tempK = 298.15): ElementPhase {
  if (boiling !== null && tempK >= boiling) return 'Gas';
  if (melting !== null && tempK >= melting) return 'Líquido';
  if (melting === null && boiling !== null && tempK >= boiling) return 'Gas';
  return 'Sólido';
}

function inferMaterial(category: ElementCategory, symbol: string, color: string): { metalness: number; roughness: number; transmissive?: boolean; emissiveGlow?: string } {
  if (symbol === 'C' || symbol === 'Si') {
    return { metalness: 0.15, roughness: 0.08, transmissive: symbol === 'C' };
  }
  if (category === 'noble-gas') {
    return { metalness: 0.1, roughness: 0.15, transmissive: true, emissiveGlow: color };
  }
  if (category === 'halogen' || category === 'reactive-nonmetal') {
    return { metalness: 0.12, roughness: 0.35, emissiveGlow: symbol === 'F' || symbol === 'Cl' ? color : undefined };
  }
  if (category === 'metalloid') {
    return { metalness: 0.65, roughness: 0.28 };
  }
  if (symbol === 'Au' || symbol === 'Cu' || symbol === 'Ag' || symbol === 'Pt' || symbol === 'Ir' || symbol === 'Rh') {
    return { metalness: 0.96, roughness: 0.14 };
  }
  if (category === 'actinide' && ['U', 'Pu', 'Ac', 'Ra', 'Po'].includes(symbol)) {
    return { metalness: 0.85, roughness: 0.25, emissiveGlow: symbol === 'U' ? '#22C55E' : symbol === 'Ac' ? '#38BDF8' : undefined };
  }
  return { metalness: 0.88, roughness: 0.22 };
}

export function getPhaseAtTemp(el: ChemicalElement, tempK: number): ElementPhase {
  return inferPhase(el.meltingPoint, el.boilingPoint, tempK);
}

export const ELEMENTS: ChemicalElement[] = RAW_ELEMENTS.map((row) => {
  const [
    number, symbol, name, atomicMass, category, group, period, xpos, ypos,
    shells, electronConfig, electronegativity, atomicRadius, ionizationEnergy,
    meltingPoint, boilingPoint, density, crystal, specimenColor, discoveredBy,
    discoveryYear, summary, applications
  ] = row;

  const block = inferBlock(category, group);
  const phase = inferPhase(meltingPoint, boilingPoint, 298.15);
  const neutrons = Math.max(0, Math.round(atomicMass) - number);
  const mat = inferMaterial(category, symbol, specimenColor);

  return {
    number,
    symbol,
    name,
    atomicMass,
    neutrons,
    category,
    block,
    group,
    period,
    xpos,
    ypos,
    shells,
    electronConfig,
    electronegativity,
    atomicRadius,
    ionizationEnergy,
    meltingPoint,
    boilingPoint,
    density,
    phase,
    crystal,
    cpkHex: CATEGORY_META[category].accentHex,
    specimenColor,
    metalness: mat.metalness,
    roughness: mat.roughness,
    transmissive: mat.transmissive,
    emissiveGlow: mat.emissiveGlow,
    discoveredBy,
    discoveryYear,
    summary,
    applications,
  };
});

export const ELEMENTS_BY_NUMBER = new Map<number, ChemicalElement>(
  ELEMENTS.map((el) => [el.number, el])
);
