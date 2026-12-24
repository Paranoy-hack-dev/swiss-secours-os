/* Secours OS CH : structure des applis et numéros suisses */
/* Structure des applis (les textes sont dans lang/*.js) */
const CATS=['sante','outils','risques','maison'];
const APPS=[
['bilan','sante','bilan',['samu','urg'],1],['arret-cardiaque','sante','coeur',['samu','urg']],['infarctus','sante','infarct',['samu','urg']],['respiration','sante','poumons',['samu','urg']],['etouffement','sante','gorge',['samu','urg']],['hemorragie','sante','goutte',['samu','urg']],['brulure','sante','robinet',['samu','urg']],['avc','sante','tete',['samu','urg']],['inconscient','sante','pls',['samu','urg']],['convulsions','sante','convul',['samu','urg']],['allergie','sante','stylo',['samu','urg']],['traumatisme','sante','os',['samu','rega']],['diabete','sante','sucre',['samu','urg']],['noyade','sante','noyade',['samu','urg']],
['incendie','risques','flamme',['pompiers','urg']],['inondation','risques','crue',['pompiers','urg']],['seisme','risques','seisme',['pompiers','urg']],['tempete','risques','orage',['pompiers','urg']],['canicule','risques','soleil',['samu','urg']],['alarme','risques','alarme',null],['attaque','risques','bouclier',['police','urg']],
['gaz','maison','gaz',['pompiers','urg']],['monoxyde','maison','co',['samu','pompiers']],['electrisation','maison','eclair',['samu','pompiers']],['intoxication','maison','flacon',['antipoison','samu']],['coupure','maison','ampoule',null],
['numeros','outils','tel',null,1],['passer-alerte','outils','bulle',['urg']],['lampe','outils','lampe',null,1],['sirene','outils','porte',null,1],['rythme-rcp','outils','metro',null,1],['fiche','outils','carte',null,1],['kit','outils','sac',null,1],['motivation','outils','motiv',null,1],['confidentialite','outils','cadenas',null,1]
].map(([id,c,g,call,t])=>({id,c,g,call,t}));
/* Numéros suisses */
const R={samu:'144',pompiers:'118',police:'117',urg:'112',antipoison:'145',rega:'1414'};
const NUM=['144','117','118','112','145','1414','143','147'];
const DOCK=['144','117','118','145'];
const LANGS=['fr','de','it','en','rm'];
