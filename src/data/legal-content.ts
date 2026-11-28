import { site } from '../config/site';

// Public copy only. Decisions and operational tasks live in README.md.
// GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj
// Cookies: https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876
export const legalContent = {
  it: {
    privacy: [
      {
        title: '1. Titolare e ambito',
        paragraphs: [
          `Il titolare del trattamento è ${site.owner}, che presenta i propri servizi con il nome FriuliDevs sul dominio ${site.domain}. Questa informativa riguarda le richieste inviate tramite il sito e i dati tecnici necessari al suo funzionamento.`,
          `Indirizzo di contatto: ${site.address}.`,
        ],
      },
      {
        title: '2. Dati richiesti dal modulo',
        paragraphs: [
          'Il modulo richiede nome, email e messaggio. Telefono e azienda sono facoltativi. Senza i campi obbligatori non è possibile inviare la richiesta tramite il modulo; lasciare vuoti quelli facoltativi non impedisce di ricevere una risposta.',
          'Il messaggio e le successive comunicazioni possono contenere informazioni sul progetto. Ti invitiamo a non inviare password, dati di pagamento o informazioni sensibili non necessarie alla richiesta.',
          'Il sito tratta inoltre le informazioni tecniche necessarie alla gestione delle richieste e alla sicurezza del servizio, come indirizzi IP, orari delle richieste ed esiti degli invii. Il contenuto dei messaggi non viene scritto nei log applicativi.',
        ],
      },
      {
        title: '3. Finalità e basi giuridiche',
        paragraphs: [
          'I dati della richiesta sono utilizzati per rispondere, chiarire le esigenze e dare seguito al progetto indicato, anche per preparare un eventuale preventivo. Per le richieste di misure precontrattuali formulate dall’interessato, la base giuridica è l’art. 6, par. 1, lett. b), GDPR.',
          'Per le altre richieste e per prevenire abusi, il trattamento si fonda sul legittimo interesse a gestire le comunicazioni e proteggere il servizio (art. 6, par. 1, lett. f), GDPR). Il trattamento è limitato ai dati necessari a tali finalità, tenendo conto dei diritti e delle libertà delle persone.',
          'L’invio del modulo non comporta l’iscrizione a newsletter. I dati di contatto non vengono utilizzati per campagne di marketing. Non sono previste decisioni basate unicamente su trattamenti automatizzati con effetti giuridici o analogamente significativi.',
        ],
      },
      {
        title: '4. Destinatari e fornitori',
        paragraphs: [
          'Le richieste sono destinate al titolare. I fornitori di hosting, invio e gestione della posta elettronica trattano i dati necessari a fornire i rispettivi servizi. Possono accedervi anche persone autorizzate all’assistenza tecnica e autorità pubbliche nei casi previsti dalla legge. I messaggi non vengono pubblicati e i dati non vengono venduti.',
        ],
      },
      {
        title: '5. Trasferimenti fuori dallo Spazio economico europeo',
        paragraphs: [
          'I fornitori tecnici possono trattare dati anche al di fuori dello Spazio economico europeo, inclusi gli Stati Uniti. Per tali trasferimenti si applicano le garanzie previste dal GDPR: decisioni di adeguatezza, ove applicabili al destinatario e al trattamento, oppure clausole contrattuali standard della Commissione europea e le eventuali misure supplementari necessarie. È possibile chiedere al titolare informazioni e una copia delle garanzie applicabili scrivendo al recapito indicato in questa informativa.',
        ],
      },
      {
        title: '6. Conservazione',
        paragraphs: [
          'Le richieste che non danno luogo a un incarico, e i relativi dati di contatto e messaggi, vengono cancellati entro 12 mesi dall’ultima comunicazione.',
          'Se nasce un rapporto contrattuale, i dati necessari alla sua gestione sono conservati per la durata del rapporto e, successivamente, per i periodi imposti dagli obblighi amministrativi, fiscali e contabili applicabili. In caso di controversia, sono conservati soltanto i dati pertinenti per il tempo necessario alla tutela dei diritti.',
          'I dati tecnici sono conservati per il tempo necessario a individuare e risolvere errori o abusi. Le informazioni relative a uno specifico incidente possono essere conservate più a lungo se necessarie alla sua gestione o all’adempimento di un obbligo di legge.',
        ],
      },
      {
        title: '7. I tuoi diritti',
        paragraphs: [
          'Nei casi previsti dal GDPR puoi chiedere accesso, rettifica, cancellazione, limitazione del trattamento e portabilità. Puoi opporti ai trattamenti fondati sul legittimo interesse per motivi connessi alla tua situazione particolare. Le richieste saranno gestite nei termini previsti dal GDPR, di norma entro un mese, salvo proroghe motivate ammesse dalla legge.',
          'Puoi presentare un reclamo al Garante per la protezione dei dati personali o all’autorità di controllo competente. Per il modulo di contatto non viene richiesto un consenso al marketing da revocare.',
        ],
      },
      {
        id: 'cookie',
        title: '8. Cookie, statistiche e sicurezza',
        paragraphs: [
          'Il sito non utilizza cookie di profilazione, strumenti pubblicitari o CAPTCHA di terze parti. Le statistiche di utilizzo sono limitate a conteggi aggregati per migliorare la navigazione e il modulo di contatto.',
          'Le misure riguardano visualizzazioni della pagina iniziale e di contatto, clic sulle schede dei servizi, sezioni raggiunte, intervalli di tempo con la pagina visibile e interazioni con il modulo. Sono conservati soltanto totali giornalieri per categoria, per una finestra di 90 giorni. Non vengono registrati sessioni, identificatori dei visitatori, percorsi individuali o valori inseriti nei campi. Non vengono usati cookie, archiviazione nel browser o impronte del dispositivo per queste statistiche. Le richieste tecniche raggiungono il nostro hosting; indirizzi IP e intestazioni non sono salvati nella banca dati statistica. Le misure rispettano i segnali Do Not Track e Global Privacy Control del browser.',
          'Il modulo di contatto e i suoi controlli antispam non richiedono cookie. I dati inseriti nel modulo vengono trasmessi al momento dell’invio. Per le funzionalità descritte non viene richiesto il consenso ai cookie.',
        ],
      },
    ],
    terms: [
      {
        title: '1. Titolare del sito',
        paragraphs: [
          `FriuliDevs è il nome utilizzato da ${site.owner} per presentare il proprio progetto e i propri servizi sul dominio ${site.domain}.`,
          `Indirizzo di contatto: ${site.address}.`,
        ],
      },
      {
        title: '2. Richieste e preventivi',
        paragraphs: [
          'Il sito presenta attività di sviluppo software e consulenza tecnologica. L’invio del modulo serve ad avviare una conversazione e non comporta un acquisto, un pagamento o l’accettazione di un preventivo.',
          'Ambito del lavoro, compensi, tempi, consegne, manutenzione e diritti sui risultati saranno concordati in un preventivo o contratto separato. Le informazioni generali del sito non sostituiscono tale accordo.',
        ],
      },
      {
        title: '3. Contenuti e materiali di terzi',
        paragraphs: [
          'I diritti sui contenuti originali del sito restano ai rispettivi titolari. Il loro utilizzo è consentito nei limiti di legge e delle eventuali licenze applicabili.',
          'I dati geografici del fondo della sezione di contatto provengono da ISTAT, OpenStreetMap e geoBoundaries. Le relative attribuzioni sono disponibili nel comando “creditos” della stessa sezione; le licenze dei materiali di terzi restano applicabili.',
        ],
      },
      {
        title: '4. Uso del sito e collegamenti esterni',
        paragraphs: [
          'Il modulo è destinato a richieste pertinenti. Non deve essere utilizzato per inviare spam, contenuti illeciti o tentativi di compromettere il servizio.',
          'I collegamenti esterni portano a siti gestiti da altri soggetti, ai quali si applicano le rispettive informative e condizioni. Queste note non limitano i diritti inderogabili degli utenti né escludono responsabilità che la legge non consente di escludere.',
        ],
      },
      {
        title: '5. Dati personali',
        paragraphs: [
          'L’utilizzo dei dati inviati tramite il modulo è descritto nell’informativa sulla privacy. Il contatto riguarda la richiesta e il progetto comunicati, senza iscrizione a campagne di marketing.',
        ],
      },
    ],
    privacyLink: 'Informativa sulla privacy',
    authorityLink: 'Garante per la protezione dei dati personali',
    regulationLink: 'Regolamento generale sulla protezione dei dati (GDPR)',
    contactLabel: 'Contatto',
  },
  en: {
    privacy: [
      {
        title: '1. Controller and scope',
        paragraphs: [
          `The data controller is ${site.owner}, who presents services under the name FriuliDevs on ${site.domain}. This notice covers enquiries submitted through the website and technical data needed to operate it.`,
          `Contact address: ${site.address}.`,
        ],
      },
      {
        title: '2. Information collected through the form',
        paragraphs: [
          'The form requires your name, email address and message. Phone number and company are optional. The required fields are needed to submit an enquiry through the form; leaving optional fields blank does not prevent a response.',
          'Your message and subsequent correspondence may contain project information. Please do not send passwords, payment details or sensitive information that is unnecessary for your enquiry.',
          'The website also processes technical information needed to handle requests and protect the service, such as IP addresses, request times and submission outcomes. Message contents are not written to application logs.',
        ],
      },
      {
        title: '3. Purposes and legal bases',
        paragraphs: [
          'Enquiry data is used to respond, clarify your needs and follow up on the project you describe, including preparing a possible quote. When you request steps prior to entering into a contract, the legal basis is Article 6(1)(b) GDPR.',
          'For other enquiries and abuse prevention, processing is based on the legitimate interest in handling correspondence and protecting the service (Article 6(1)(f) GDPR). Processing is limited to the data needed for those purposes, taking individuals’ rights and freedoms into account.',
          'Submitting the form does not subscribe you to a newsletter. Contact details are not used for marketing campaigns. No solely automated decisions producing legal or similarly significant effects are envisaged.',
        ],
      },
      {
        title: '4. Recipients and service providers',
        paragraphs: [
          'Enquiries are intended for the controller. Hosting, email delivery and mailbox providers process data needed to provide their respective services. Authorised technical support personnel and public authorities may also access data where permitted or required by law. Messages are not published and personal data is not sold.',
        ],
      },
      {
        title: '5. Transfers outside the European Economic Area',
        paragraphs: [
          'Technical providers may process data outside the European Economic Area, including in the United States. These transfers are subject to GDPR safeguards: adequacy decisions where applicable to the recipient and processing, or European Commission standard contractual clauses and any necessary supplementary measures. You can request information and a copy of the applicable safeguards from the controller using the contact details in this notice.',
        ],
      },
      {
        title: '6. Retention',
        paragraphs: [
          'Enquiries that do not lead to an engagement, including the related contact details and messages, are deleted within 12 months of the last communication.',
          'If a contractual relationship results, data needed to manage it is retained for the duration of the relationship and subsequently for periods required by applicable administrative, tax and accounting obligations. In a dispute, only relevant data is retained for as long as needed to establish, exercise or defend legal claims.',
          'Technical data is retained for as long as needed to identify and resolve errors or abuse. Information about a specific incident may be kept longer where necessary to manage it or meet a legal obligation.',
        ],
      },
      {
        title: '7. Your rights',
        paragraphs: [
          'Where the GDPR provides, you may request access, rectification, erasure, restriction and portability. You may object to processing based on legitimate interests on grounds relating to your particular situation. Requests will be handled within GDPR time limits, normally one month, subject to permitted and justified extensions.',
          'You may complain to the Italian Garante per la protezione dei dati personali or the competent supervisory authority. The contact form does not request marketing consent that would need to be withdrawn.',
        ],
      },
      {
        id: 'cookie',
        title: '8. Cookies, statistics and security',
        paragraphs: [
          'The website does not use profiling cookies, advertising tools or third-party CAPTCHA services. Usage statistics are limited to aggregate counts to improve navigation and the contact form.',
          'Measurements cover home and contact page views, service-card clicks, sections reached, visible-page time bands and form interactions. Only daily totals per category are retained, within a 90-day window. Sessions, visitor identifiers, individual journeys and field values are not recorded. These statistics do not use cookies, browser storage or device fingerprints. Technical requests reach our hosting provider; IP addresses and headers are not saved in the statistics database. Measurements honour browser Do Not Track and Global Privacy Control signals.',
          'The contact form and its antispam controls do not require cookies. Form data is transmitted when you submit it. Cookie consent is not requested for the functionality described here.',
        ],
      },
    ],
    terms: [
      {
        title: '1. Website owner',
        paragraphs: [
          `FriuliDevs is the name used by ${site.owner} to present the project and services on ${site.domain}.`,
          `Contact address: ${site.address}.`,
        ],
      },
      {
        title: '2. Enquiries and quotes',
        paragraphs: [
          'The website presents software development and technology consulting activities. Submitting the form starts a conversation and does not constitute a purchase, payment or acceptance of a quote.',
          'Scope, fees, timing, deliverables, maintenance and rights to the results will be agreed in a separate quote or contract. General website information does not replace that agreement.',
        ],
      },
      {
        title: '3. Content and third-party materials',
        paragraphs: [
          'Rights to original website content remain with their respective holders. Content may be used as permitted by law and any applicable licences.',
          'Geographic data in the contact section background comes from ISTAT, OpenStreetMap and geoBoundaries. Attribution is available through the “creditos” control in that section; licences for third-party materials continue to apply.',
        ],
      },
      {
        title: '4. Website use and external links',
        paragraphs: [
          'The form is intended for relevant enquiries. It must not be used for spam, unlawful content or attempts to compromise the service.',
          'External links lead to websites managed by other parties, with their own notices and terms. These notes do not limit mandatory user rights or exclude liability that cannot lawfully be excluded.',
        ],
      },
      {
        title: '5. Personal data',
        paragraphs: [
          'The privacy notice describes how information submitted through the form is used. Contact concerns the enquiry and project described, without enrolment in marketing campaigns.',
        ],
      },
    ],
    privacyLink: 'Privacy notice',
    authorityLink: 'Italian Data Protection Authority',
    regulationLink: 'General Data Protection Regulation (GDPR)',
    contactLabel: 'Contact',
  },
};
