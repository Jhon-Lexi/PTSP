/* ==========================================================
   CHATBOT - Cortana-style Halo assistant
   ========================================================== */
const Chatbot = {
  isOpen: false,
  messages: [],
  knowledge: {
    // --- LORE PRINCIPAL ---
    'halo': 'Halo es una franquicia de ciencia ficción militar creada por Bungie en 2001 y actualmente desarrollada por 343 Industries. La historia sigue al Jefe Maestro, un supersoldado Spartan-II, en su lucha contra el Covenant, el Flood y otras amenazas. La saga incluye juegos, libros, series y más.',
    'jefe maestro': 'El Jefe Maestro (John-117) es el protagonista principal de la serie Halo. Es un Spartan-II, secuestrado a los 6 años por el Programa Spartan. Es el guerrero más letal de la humanidad y su IA compañera es Cortana. Su armadura es la Mjolnir Mark VI.',
    'john 117': 'John-117, conocido como el Jefe Maestro, nació en Eridanus II en 2511. Fue reclutado por la Dra. Catherine Halsey para el Programa Spartan-II. Ha salvado a la humanidad en múltiples ocasiones, incluyendo la batalla de Installation 04 y la lucha contra el Dominio.',
    'cortana': 'Cortana es una IA "smart" creada a partir del cerebro clonado de la Dra. Catherine Halsey. Es la compañera del Jefe Maestro y una de las inteligencias artificiales más poderosas de la UNSC. Más tarde se volvió villana en "Halo 5" al tomar control del Dominio Forerunner, pero se redimió en "Halo Infinite".',
    'spartan': 'Los SPARTAN son supersoldados genéticamente mejorados de la UNSC. Existen varias generaciones: Spartan-I (Proyecto ORION), Spartan-II (liderados por Halsey), Spartan-III (más numerosos y sacrificables) y Spartan-IV (voluntarios con armadura Mjolnir mejorada). Son la última esperanza de la humanidad contra el Covenant.',
    'spartan ii': 'Los Spartan-II fueron la primera generación de supersoldados creados por la Dra. Halsey. Secuestraron a 75 niños con genes excepcionales y los sometieron a aumentos biológicos. Solo 33 sobrevivieron. El Jefe Maestro es el más famoso de ellos.',
    'spartan iii': 'Los Spartan-III fueron creados por el Coronel Ackerson. Eran más numerosos y considerados sacrificables. Entrenados en la base de Onyx. El Equipo Noble de "Halo Reach" son Spartan-III de clase especial.',
    'spartan iv': 'Los Spartan-IV son voluntarios adultos que reciben aumentos menos extremos. Tienen mejor nutrición y su entrenamiento es menos brutal. Forman parte del Comando Espartano de la UNSC. Aparecen en "Halo 4" y "Halo 5".',

    // --- ALIADOS Y ENEMIGOS ---
    'covenant': 'El Covenant es un imperio teocrático alienígena compuesto por múltiples especies: Elites (Sangheili), Grunts (Unggoy), Jackals (Kig-Yar), Hunters (Mgalekgolo), Drones (Yanme'e), Brutes (Jiralhanae) y Prophets (San'Shyuum). Su objetivo es activar los Anillos Halo para cumplir el "Gran Viaje", una creencia religiosa que los llevaría a la salvación.',
    'elite': 'Los Elites (Sangheili) son la casta guerrera del Covenant. Son honorables, orgullosos y excelentes combatientes. Después de la guerra, muchos se aliaron con la UNSC contra los Brutes. El Arbiter Thel 'Vadam es su líder más destacado.',
    'arbiter': 'El Arbiter es un título dado a un Elite caído en desgracia que busca redención mediante misiones suicidas. Thel 'Vadam, el Arbiter más famoso, se alió con el Jefe Maestro para detener a los Profetas y el Flood. Es un personaje jugable en "Halo 2" y "Halo 3".',
    'brute': 'Los Brutes (Jiralhanae) son una especie alienígena bestial y agresiva. Reemplazaron a los Elites como protectores de los Profetas. Su liderazgo es por fuerza bruta. Atriox es un Brute líder de los Desterrados.',
    'grunt': 'Los Grunts (Unggoy) son la especie más baja del Covenant. Son pequeños, de respiración metánica y usan tanques de gas. Son cobardes pero numerosos. Suelen ser usados como carne de cañón.',
    'flood': 'El Flood es un parásito alienígena extremadamente peligroso de origen Precursor. Infecta y controla a sus víctimas, formando biomasas inteligentes llamados Gravelminds. Los Forerunners crearon los Anillos Halo para erradicarlo, pero sobrevivió en laboratorios de investigación.',
    'profeta': 'Los Profetas (San'Shyuum) son la casta gobernante del Covenant. Son seres religiosos que manipularon a las demás especies para adorar a los Forerunners. Los más conocidos son el Profeta de la Verdad, el Profeta del Arrepentimiento y el Profeta del Dolor.',
    'desterrados': 'Los Desterrados (Banished) son una facción creada por Atriox, un Brute que se rebeló contra el Covenant. Son más pragmáticos y militares que el Covenant original. Son los antagonistas principales de "Halo Infinite".',
    'atriox': 'Atriox es el líder de los Desterrados, un Brute extremadamente inteligente y fuerte. Derrotó al Jefe Maestro al inicio de "Halo Infinite". Busca el poder del Anillo Zeta Halo para sus propios fines.',
    'escribiente': 'El Escribiente es un monitor Forerunner que aparece en "Halo 2". Fue responsable de la activación de Installation 05. Es leal a los principios Forerunner, aunque su lógica a veces es cuestionable.',
    'gravemind': 'El Gravemind es la inteligencia central del Flood, formado por la biomasa acumulada. Es antiguo, malicioso y extremadamente inteligente. Aparece en "Halo 2" y "Halo 3". Su voz es una mezcla de todas las víctimas que ha absorbido.',

    // --- PERSONAJES ---
    'keyes': 'El Capitán Jacob Keyes fue el comandante de la nave Pillar of Autumn. Es el padre de la Dra. Miranda Keyes. Fue capturado por el Flood en "Halo CE" y asesinado por el Jefe Maestro para evitar que revelara información.',
    'miranda keyes': 'La Dra. Miranda Keyes es la hija del Capitán Keyes. Es una oficial de la UNSC que aparece en "Halo 2" y "Halo 3". Ayudó al Jefe Maestro y al Arbiter a detener la activación de los Anillos Halo.',
    'halsey': 'La Dra. Catherine Halsey es la creadora del Programa Spartan-II y de Cortana. Es una científica genio pero moralmente ambigua. Fue capturada por el Covenant y más tarde se unió a Jul 'Mdama.',
    'sargento johnson': 'El Sargento Avery Junior Johnson es un marine veterano de la UNSC. Sobrevivió al Flood en "Halo CE" y ayudó al Jefe Maestro hasta "Halo 3", donde se sacrificó para activar Installation 08.',
    'arbiter': 'Thel 'Vadam es el Arbiter más famoso. Lideró a los Elites contra los Profetas y se alió con la humanidad. Es un personaje clave en "Halo 2" y "Halo 3".',
    'noble 6': 'Noble 6 (Spartan-B312) es el protagonista de "Halo Reach". Es un Spartan-III hiperletal que se sacrificó para que Cortana escapara de Reach. Su valentía es legendaria.',
    'jorge': 'Jorge-052 es un Spartan-II miembro del Equipo Noble. Es el más grande físicamente y usaba una ametralladora M247. Se sacrificó destruyendo un superportaaviones Covenant en "Halo Reach".',
    'kat': 'Kat-B320 es una Spartan-III del Equipo Noble. Es la especialista en tecnología del equipo. Fue asesinada por un francotirador Covenant en "Halo Reach".',
    'carter': 'Carter-A259 es el líder del Equipo Noble. Es un Spartan-III con experiencia. Se sacrificó estrellando su Pelican contra un Scarab para salvar a sus compañeros.',
    'emile': 'Emile-A239 es un Spartan-III del Equipo Noble. Es agresivo y usa una escopeta M45D. Murió luchando contra un Elite Ultra en la defensa de la instalación de Ascensión.',
    'jun': 'Jun-A266 es un Spartan-III y el francotirador del Equipo Noble. Es el único miembro del Equipo Noble que sobrevivió a la caída de Reach. Más tarde entrenó a nuevos Spartans.',

    // --- ARMAS ---
    'arma': 'El Arma es una IA creada para reemplazar a Cortana. Fue diseñada específicamente por la UNSC para infiltrarse en el Dominio y desactivar a Cortana. Aparece en "Halo Infinite" como compañera del Jefe Maestro.',
    'ma5b': 'El MA5B es el fusil de asalto estándar de la UNSC. Dispara munición M118 de 7.62x51mm. Tiene un cargador de 60 balas. Es el arma más icónica de la saga.',
    'ma40': 'El MA40 es una variante moderna del fusil de asalto UNSC. Aparece en "Halo Infinite". Tiene un diseño más compacto y un cargador de 36 balas.',
    'battle rifle': 'El BR55 Battle Rifle es un fusil de batalla de la UNSC que dispara en ráfagas de 3 tiros. Usa munición M635 de 9.5x40mm. Es precisó y letal a media-larga distancia.',
    'pistola magnum': 'La M6D Magnum es una pistola de alto calibre de la UNSC. Increíblemente letal. En "Halo CE" era tan poderosa que los jugadores la apodaron "la pistola francotirador".',
    'espada de energia': 'La Espada de Energía (Energy Sword) es el arma ceremonial de los Elites. Es un arma cuerpo a cuerpo que puede atravesar casi cualquier material. Otorgada solo a los guerreros más honorables.',
    'needler': 'El Needler (Lanzador de Agujas) es un arma Covenant que dispara cristales rosas que buscan a sus objetivos y explotan. Muy icónica por su sonido y efecto visual.',
    'rifle plasma': 'El Rifle de Plasma es el arma básica de los Elites. Dispara proyectiles de plasma sobrecalentado que pueden derretir la armadura de los Spartans. Tiene un cargador que se sobrecalienta si se usa demasiado.',
    'cañon de plasma': 'El Cañón de Plasma es la versión pesada del Rifle de Plasma. Tiene mayor daño pero se sobrecalienta más rápido. Usado por Elites y Hunters.',
    'rocket launcher': 'El Lanzacohetes M41 SPNKr es un arma anti-vehículo de la UNSC. Dispara cohetes de alto poder explosivo. Muy efectivo contra vehículos y grupos de enemigos.',
    'sniper': 'El Rifle de Francotirador SRS99-S5 AM es un arma de precisión de la UNSC. Dispara munición APFSDS de 14.5x114mm. Puede matar de un solo disparo en la cabeza.',
    'escopeta': 'La Escopeta M45D es un arma de corto alcance de la UNSC. Dispara perdigones. Devastadora a corta distancia, especialmente contra el Flood.',
    'spanker': 'El SPNKR (lanzacohetes) es apodado cariñosamente "Spanker" por los fans. Su diseño de dos tubos es icónico.',
    'sentinel beam': 'El Rayo Centinela es un arma Forerunner que dispara un haz de energía continua. Puede sobrecalentarse. Usada por los Centinelas Forerunner.',
    'binary rifle': 'El Rifle Binario es un arma Forerunner de francotirador que dispara un rayo de partículas que desintegra a los objetivos. Muy poderosa pero de recarga lenta.',

    // --- VEHICULOS ---
    'warthog': 'El M12 Warthog es el vehículo táctico ligero de la UNSC. Tiene tracción en las 6 ruedas y puede llevar una ametralladora, un cañón Gauss o un lanzacohetes. Es el vehículo más emblemático de la saga.',
    'pelican': 'El Pelican (D77-TC) es la nave de transporte táctico de la UNSC. Puede transportar tropas, vehículos y suministros. Tiene alas plegables y es muy maniobrable.',
    'scorpion': 'El M808 Scorpion es el tanque principal de la UNSC. Tiene un cañón principal de 90mm y una ametralladora. Su oruga está dividida en dos secciones.',
    'ghost': 'El Ghost es un vehículo ligero Covenant de un solo ocupante. Es rápido, maniobrable y tiene dos cañones de plasma. Muy usado por los Grunts y Elites.',
    'banshee': 'El Banshee es un vehículo aéreo Covenant. Es un caza monoplaza que dispara bolas de plasma y bombas de combustible. Muy ágil en el aire.',
    'scarab': 'El Scarab es un caminante de batalla Covenant masivo. Tiene un cañón de plasma en su "cabeza" que puede destruir casi cualquier cosa. Aparece como jefe en varios juegos.',
    'phantom': 'El Phantom es la nave de transporte Covenant, equivalente al Pelican de la UNSC. Transporta tropas y vehículos. Tiene un cañón de plasma frontal.',
    'wraith': 'El Wraith es un tanque Covenant que dispara mortales de plasma. Es más lento que el Scorpion pero su fuego curvo lo hace peligroso.',
    'mongoose': 'El M274 Mongoose es un vehículo ligero de 4 ruedas de la UNSC. Es rápido y puede llevar un pasajero en la parte trasera. Ideal para reconocimiento.',

    // --- JUEGOS ---
    'halo ce': 'Halo: Combat Evolved (2001) es el primer juego de la saga, desarrollado por Bungie para Xbox. Introdujo al Jefe Maestro, Cortana, el anillo Halo y el Flood. Revolucionó los shooters en consola.',
    'halo 2': 'Halo 2 (2004) introdujo al Arbiter como personaje jugable, el Covenant como facción más desarrollada y el multijugador online en Xbox Live. Considerado uno de los mejores shooters multiplayer.',
    'halo 3': 'Halo 3 (2007) concluyó la trilogía original. Introdujo el equipamiento, los vehículos nuevas y el modo Forge. Es considerado una obra maestra del género.',
    'halo 3 odst': 'Halo 3: ODST (2009) es un juego expansivo donde juegas como un Orbital Drop Shock Trooper en Nueva Mombasa. Tiene un tono más oscuro y sigiloso.',
    'halo reach': 'Halo Reach (2010) es una precuela que narra la caída del planeta Reach. Presenta al Equipo Noble y tiene un tono trágico. Desarrollado por Bungie como su último Halo.',
    'halo 4': 'Halo 4 (2012) fue el primer juego desarrollado por 343 Industries. Introdujo a los Prometeos y al Didacta. La historia se centra en la relación entre el Jefe Maestro y Cortana.',
    'halo 5': 'Halo 5: Guardians (2015) introdujo al Equipo Osiris y la búsqueda de Cortana, quien se había vuelto villana. El juego fue criticado por su campaña pero elogiado por su multijugador.',
    'halo infinite': 'Halo Infinite (2021) es el juego más reciente. Tiene un mundo semiabierto en el Anillo Zeta Halo. Introduce a los Desterrados y El Arma. Su gameplay combina lo mejor de la saga.',
    'halo wars': 'Halo Wars (2009) es un juego de estrategia en tiempo real ambientado en el universo Halo. Sigue al UNSC Spirit of Fire. Tuvo una secuela en 2017.',
    'halo mcc': 'Halo: The Master Chief Collection (2014) es una recopilación de los juegos principales de Halo para PC y Xbox. Incluye Halo CE a Halo 4 (y más tarde Reach y ODST).',

    // --- MUNDO Y LUGARES ---
    'reach': 'Reach (Epsilon Eridani II) fue el planeta fortaleza de la UNSC y el entrenamiento de los Spartans. Cayó ante el Covenant en 2552. Es el escenario de "Halo Reach" y el libro "La Caída de Reach".',
    'instalacion 04': 'Installation 04 (el primer anillo Halo) es donde transcurre "Halo CE". Fue activado parcialmente por el Flood y luego destruido por el Jefe Maestro.',
    'instalacion 05': 'Installation 05 (Delta Halo) aparece en "Halo 2". Es un anillo acuático donde el Gravemind captura al Jefe Maestro y al Arbiter.',
    'instalacion 07': 'Installation 07 (Zeta Halo) es el escenario de "Halo Infinite". Está dañado y parcialmente destruido. Los Desterrados lo controlan.',
    'arca': 'El Arca (The Ark) es una megaestructura Forerunner fuera de la Vía Láctea. Desde allí se pueden construir y controlar todos los Anillos Halo. Aparece en "Halo 3".',
    'tierra': 'La Tierra (Sol III) es el planeta natal de la humanidad. Fue atacada por el Covenant en "Halo 2" y "Halo 3". La batalla final de la guerra humano-Covenant ocurrió aquí.',
    'altao': 'Altao es un mundo de entrenamiento de los Spartans y el hogar del Jefe Maestro antes de ser reclutado. Es mencionado en los libros.',
    'onyx': 'Onyx es un mundo Forerunner que oculta un escudo planetario donde se entrenaba a los Spartan-III. Aparece en los libros "Los Fantasmas de Onyx".',
    'nueva mombasa': 'Nueva Mombasa es una ciudad en la Tierra que fue atacada por el Covenant. Es el escenario de "Halo 2" y "Halo 3: ODST".',
    'alto caridad': 'Alto Caridad es la ciudad capital del Covenant, una enorme estación espacial. Fue invadida por el Flood en "Halo 2". Es destruida en "Halo 3".',

    // --- TECNOLOGIA ---
    'mjolnir': 'La Armadura Mjolnir (Mark VI) es la armadura de combate usada por los Spartans. Tiene un sistema de energía de escudos, aumentos de fuerza y velocidad, y una interfaz neural. Es la armadura más avanzada de la UNSC.',
    'ia': 'Las Inteligencias Artificiales en Halo se dividen en "smart" (creadas a partir de cerebros vivos, más creativas pero con vida limitada a 7 años) y "dumb" (programadas, menos creativas pero sin límite de vida). Cortana y El Arma son smart AIs.',
    'deslizamiento': 'El deslizamiento es la tecnología de viaje interestelar de la UNSC. Las naves ingresan al "espacio de deslizamiento" (una dimensión alternativa) para viajar más rápido que la luz.',
    'dominio': 'El Dominio (Domain) es una red de información Forerunner que conecta todas sus instalaciones. Cortana tomó control de él en "Halo 5" y lo usó para sus propios fines.',
    'anillo halo': 'Los Anillos Halo son megaestructuras Forerunner con forma de anillo de 10,000 km de diámetro. Su función principal es contener y estudiar al Flood, pero también pueden emitir una radiación letal que destruye toda vida inteligente en la galaxia para erradicar al Flood.',
    'escudo': 'Los escudos de energía son una tecnología Forerunner adoptada por la UNSC. Los Spartans tienen escudos que se recargan automáticamente, mientras que los vehículos y naves también pueden tenerlos.',
    'martillazo': 'El Martillazo (Hammer Strike) es un ataque cuerpo a cuerpo con la Martillo Gravitatorio de los Brutes. Es devastador y puede lanzar a los enemigos por los aires.',
    'gancho': 'El Gancho de Gravedad (Grappleshot) es una herramienta introducida en "Halo Infinite". Permite al Jefe Maestro agarrarse a superficies y enemigos, además de recoger objetos a distancia.',

    // --- PRODUCTOS Y SERVICIOS ---
    'precio': 'Nuestros productos tienen los mejores precios del mercado. Puedes encontrar armaduras desde $199.99, armas desde $149.99, figuras desde $69.99 y ropa desde $24.99. Usa el filtro de la tienda para encontrar lo que buscas.',
    'envio': 'Hacemos envíos a toda la galaxia. Los pedidos se procesan en 24-48 horas y el envío es gratuito en pedidos superiores a $100. Usamos naves Pelican para entregas rápidas y seguras.',
    'devolucion': 'Aceptamos devoluciones dentro de los 30 días posteriores a la compra. El producto debe estar en su estado original. Los cascos y armaduras tienen una garantía extendida de 90 días.',
    'pago': 'Aceptamos todas las tarjetas de crédito, PayPal y criptomonedas (Bitcoin, Ethereum). Todos los pagos son procesados de forma 100% segura con encriptación Spartan-level.',
    'horario': 'Nuestro horario de atención es de lunes a sábado de 9:00 AM a 9:00 PM (EST). Estamos disponibles 24/7 para consultas urgentes a través de este chat.',
    'contacto': 'Puedes contactarnos a través del formulario en la página de contacto, enviarnos un correo a soporte@halostore.com, o visitarnos en nuestra base en Nueva Mombasa.',
    'descuento': 'Ofrecemos descuentos especiales para Spartans registrados. Suscríbete a nuestro boletín para recibir un 15% de descuento en tu primera compra. Además, tenemos ofertas flash cada semana.',

    // --- SALUDOS Y CORTESIA ---
    'hola': '¡Bienvenido a Halo Store! Soy Cortana, tu asistente virtual. ¿En qué puedo ayudarte hoy? Puedes preguntarme sobre productos, envíos, o cualquier cosa del universo Halo.',
    'buenos dias': '¡Buenos días, Spartan! Espero que estés listo para la batalla. Recuerda que tenemos nuevas ofertas cada día. ¿En qué puedo ayudarte?',
    'buenas tardes': '¡Buenas tardes! El sol está alto y las armaduras están brillando. ¿Necesitas algo en especial hoy?',
    'buenas noches': 'Buenas noches. No te preocupes, aunque duermas, tus pedidos estarán seguros. Los Pelican vuelan las 24 horas. ¿Qué necesitas?',
    'gracias': '¡De nada, Spartan! Recuerda que siempre estoy aquí para ayudarte. Como dice el Jefe Maestro: "No hay nada que no pueda lograr si tengo las herramientas adecuadas." ¡Y tú tienes las mejores!',
    'bye': '¡Hasta luego, Spartan! Que el honor te guíe en tu próxima misión. Si necesitas algo, ya sabes dónde encontrarme.',
    'adios': '¡Adiós! Recuerda revisar tu equipo antes de salir. Una buena carga de escudo puede salvar tu vida. ¡Nos vemos!',
    'chao': '¡Chao! Mantén tu arma cargada y tu escudo listo. ¡Spartans nunca mueren, solo desaparecen en combate!',

    // --- DATOS CURIOSOS ---
    'curiosidad': '¿Sabías que el sonido del Needler fue creado golpeando un cable de guitarra contra una lata metálica? El diseño de sonido de Halo es famoso por sus efectos innovadores.',
    'record': 'Halo 3 tuvo el lanzamiento de entretenimiento más grande de la historia en 2007, recaudando $170 millones en su primer día. ¡Todo un récord Spartan!',
    'easter egg': 'Halo está lleno de easter eggs. En "Halo 2" hay un skull que hace que los Grunts hablen con voces de niño. En "Halo 3" puedes encontrar el "IWHBYD" skull que hace que los enemigos hablen frases raras.',
    'voz cortana': 'La voz de Cortana en inglés es de Jen Taylor, quien también da voz a la Dra. Halsey. En español, la voz es de la actriz mexicana Ana Patricia Anaya.',
    'voz jefe maestro': 'La voz del Jefe Maestro en inglés es de Steve Downes, un DJ de radio. En español es de Salvador Delgado. El Jefe Maestro tiene muy pocas líneas de diálogo en los juegos.',
    'libros': 'Hay más de 30 libros del universo Halo. "La Caída de Reach" es el primero y más famoso, escrito por Eric Nylund. Los libros expanden enormemente el lore.',
    'serie': 'Halo tiene una serie de TV producida por Paramount+, estrenada en 2022. Pablo Schreiber interpreta al Jefe Maestro. La serie explora el "Silver Timeline", una línea temporal alternativa.',
    'musica': 'La música de Halo fue compuesta por Martin O'Donnell y Michael Salvatori. El tema principal es uno de los más reconocibles de los videojuegos. Usa un coro gregoriano cantando en sánscrito.',
    'numero': 'El número 7 es recurrente en Halo. 7 anillos Halo, 7 Jerarquías del Covenant, 7 miembros del Equipo Noble, Spartan-117. Es un tema recurrente en el lore.',
    'default': 'Interesante pregunta. Como IA de clase Cortana, tengo acceso a vasto conocimiento sobre el universo Halo, pero no estoy segura de tener esa respuesta específica. ¿Quieres preguntarme sobre el Jefe Maestro, el Covenant, los Anillos Halo, las armas, los vehículos o nuestros productos? ¡Estoy aquí para ayudar, Spartan!'
  },

  init() {
    const toggle = document.getElementById('chatbot-toggle');
    const close = document.getElementById('chatbot-close');
    const send = document.getElementById('chatbot-send');
    const input = document.getElementById('chatbot-input');
    const window_ = document.getElementById('chatbot-window');

    if (!toggle) return;

    toggle.addEventListener('click', () => this.toggle());
    if (close) close.addEventListener('click', () => this.close());
    if (send) send.addEventListener('click', () => this.sendMessage());
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.sendMessage();
      });
    }

    // Initial greeting
    setTimeout(() => {
      this.addMessage('bot', '¡Bienvenido a Halo Store! Soy Cortana, tu asistente virtual. ¿En qué puedo ayudarte hoy?');
    }, 2000);
  },

  toggle() {
    const window_ = document.getElementById('chatbot-window');
    const toggle = document.getElementById('chatbot-toggle');
    if (!window_) return;
    this.isOpen = !this.isOpen;
    window_.classList.toggle('open', this.isOpen);
    toggle?.setAttribute('aria-expanded', this.isOpen);
    if (this.isOpen) {
      document.getElementById('chatbot-input')?.focus();
    }
  },

  close() {
    const window_ = document.getElementById('chatbot-window');
    const toggle = document.getElementById('chatbot-toggle');
    this.isOpen = false;
    window_?.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
  },

  sendMessage() {
    const input = document.getElementById('chatbot-input');
    const text = input?.value.trim();
    if (!text) return;
    this.addMessage('user', text);
    input.value = '';
    setTimeout(() => this.getResponse(text), 500);
  },

  addMessage(type, text) {
    const container = document.getElementById('chatbot-messages');
    if (!container) return;
    const msg = document.createElement('div');
    msg.className = `chatbot-message ${type}`;
    msg.textContent = text;
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
  },

  getResponse(input) {
    const lower = input.toLowerCase();
    let response = this.knowledge['default'];

    // Find matching knowledge
    for (const [key, value] of Object.entries(this.knowledge)) {
      if (lower.includes(key)) {
        response = value;
        break;
      }
    }

    this.addMessage('bot', response);
  }
};

// Auto-init
document.addEventListener('DOMContentLoaded', () => Chatbot.init());
