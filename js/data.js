/* Secours OS CH : structure des applis et numéros suisses */
/* Structure des applis (les textes sont dans lang/*.js) */
const CATS=['sante','outils','risques','maison'];
/* Applis cachées pour l'instant : absentes de l'accueil, de la recherche et des liens (#fiche).
   Leur code et les données déjà enregistrées sur le téléphone restent. Pour faire revenir la fiche médicale :
   vider HIDE, enlever hidden sur #fcard (index.html) et remettre son raccourci dans manifest.webmanifest. */
const HIDE=new Set(['fiche']);
const APPS=[
['bilan','sante','bilan',['samu','urg'],1],['arret-cardiaque','sante','coeur',['samu','urg']],['infarctus','sante','infarct',['samu','urg']],['respiration','sante','poumons',['samu','urg']],['etouffement','sante','gorge',['samu','urg']],['hemorragie','sante','goutte',['samu','urg']],['brulure','sante','robinet',['samu','urg']],['avc','sante','tete',['samu','urg']],['inconscient','sante','pls',['samu','urg']],['convulsions','sante','convul',['samu','urg']],['allergie','sante','stylo',['samu','urg']],['traumatisme','sante','os',['samu','rega']],['diabete','sante','sucre',['samu','urg']],['noyade','sante','noyade',['samu','urg']],
['incendie','risques','flamme',['pompiers','urg']],['inondation','risques','crue',['pompiers','urg']],['seisme','risques','seisme',['pompiers','urg']],['tempete','risques','orage',['pompiers','urg']],['canicule','risques','soleil',['samu','urg']],['montagne','risques','montagne',['samu','rega']],['alarme','risques','alarme',null],['attaque','risques','bouclier',['police','urg']],
['gaz','maison','gaz',['pompiers','urg']],['monoxyde','maison','co',['samu','pompiers']],['electrisation','maison','eclair',['samu','pompiers']],['intoxication','maison','flacon',['antipoison','samu']],['coupure','maison','ampoule',null],
['numeros','outils','tel',null,1],['passer-alerte','outils','bulle',['urg']],['lampe','outils','lampe',null,1],['sirene','outils','porte',null,1],['rythme-rcp','outils','metro',null,1],['fiche','outils','carte',null,1],['kit','outils','sac',null,1],['applis','outils','apps',null,1],['motivation','outils','motiv',null,1],['confidentialite','outils','cadenas',null,1]
].map(([id,c,g,call,t])=>({id,c,g,call,t})).filter(a=>!HIDE.has(a.id));
/* Numéros suisses */
const R={samu:'144',pompiers:'118',police:'117',urg:'112',antipoison:'145',rega:'1414'};
const NUM=['144','117','118','112','145','1414','143','147'];
const DOCK=['144','117','118','145'];
const LANGS=['fr','de','it','en','rm'];
/* Outil « Applis utiles » : applis et sites officiels qui complètent l'appli (pas d'autre appli de numéros d'urgence).
   Liens ouverts seulement au toucher, dans le navigateur, sans envoyer d'où l'on vient. [clé, adresse (ou une par langue)] */
const LINKS=[
  ['alertswiss',{fr:'https://www.alert.swiss/fr/app.html',de:'https://www.alert.swiss/de/app.html',it:'https://www.alert.swiss/it/app.html',en:'https://www.alert.swiss/en/app.html',rm:'https://www.alert.swiss/de/app.html'}],
  ['meteo','https://www.meteoswiss.admin.ch/services-and-publications/service/weather-and-climate-products/meteoswiss-app.html'],
  ['rega','https://www.rega.ch/app'],
  ['defi','https://defikarte.ch/'],
  ['cours',{fr:'https://www.samaritains.ch/',de:'https://www.samariter.ch/',it:'https://www.samaritains.ch/',en:'https://www.samaritains.ch/',rm:'https://www.samariter.ch/'}],
  ['resp',null]];
