import pages from './nl/i18n-pages';
import modals from './nl/i18n-modals';
import modals_danger_zone from './nl/i18n-modals-danger_zone';
import components from './nl/i18n-components';
import block_exception from './nl/blocks/block-exception.json';
import api_errors from './nl/errors/api';

export default {
    global: {
        file_uploader: {
            title: 'Upload een document',
            or: 'of',
            upload_button: 'Upload een document',
            max_size: 'max. grootte 8Mb',
            max_files: 'maximaal {{ count }} bestanden',
            attachments: 'Bijlagen',
        },
    },
    form: {
        placeholders: {
            select_option: 'Selecteer optie',
        },
    },
    test: '{{name}} {{foo}}',
    permissions: {
        title: 'Geen rechten',
        description: 'U heeft geen rechten om deze actie uit te voeren.',

        'organization-funds': {
            title: 'Rechten',
            description: 'Er zijn specifieke rechten voor dit fonds aan u toegewezen.',
        },
        'fund-edit': {
            title: 'Geen rechten',
            description: 'U heeft geen rechten om deze actie uit te voeren.',
        },
        'implementation-manage': {
            title: 'Geen webshops',
            description: 'U heeft geen webshops om deze actie uit te voeren.',
        },
        'implementation-manage-cms': {
            title: 'Geen webshops',
            description: 'U heeft geen webshops om deze actie uit te voeren.',
        },
    },
    page_title: 'Platform Forus',
    page_state_titles: {
        'voucher-passes-dcp': 'Printopdrachten voorbereiden',
        'dcp-orders': 'Printopdrachten',
        'dcp-order': 'Printopdrachtdetails',
        'dcp-order-bulk': 'Printbulkdetails',
        home: 'Forus platform home',
        organizations: 'Organisaties',
        'organizations-create': 'Organisatie aanmaken',
        'organizations-edit': 'Organisatie bewerken',
        'organization-funds': 'Fondsen',
        'organization-providers': 'Aanbieders',
        validators: 'Medewerkers',
        'validators-edit': 'Medewerker bewerken',
        'financial-dashboard': 'Financieel dashboard',
        offices: 'Vestingen',
        'offices-create': 'Vestiging toevoegen',
        'offices-edit': 'Vestiging bewerken',
        funds: 'Fondsen',
        'funds-create': 'Fonds aanmaken',
        'funds-show': 'Beschikbare fondsen',
        'funds-edit': 'Fonds bewerken',
        payouts: 'Uitbetalingen',
        transactions: 'Betaalopdrachten',
        transactions_provider: 'Transacties',
        transaction: 'Betaalopdrachten details',
        products: 'Aanbod',
        'products-create': 'Aanbod toevoegen',
        'products-edit': 'Aanbod bewerken',
        'products-show': 'Mijn aanbod',
        'sign-up': 'Aanmelden',
        'provider-funds': 'Deelgenomen fondsen',
        'provider-identities': 'Medewerkers',
        'provider-identity-create': 'Medewerker toevoegen',
        'provider-identity-edit': 'Medewerkers bewerken',
        'csv-validation': 'CSV Uploader',
        'validation-requests': 'Validatie verzoeken',
        'validation-request': 'Validatie verzoek',
        'restore-email': 'Inloggen via e-mail',
    },
    menu: {
        organizational: 'Organisatie',
        implementation: 'Webshop',
        financial: 'Financieel',
        personal: 'Persoonlijk',
    },
    email_service_switch: {
        confirm: 'Breng me naar mijn e-mail',
    },
    // MODALS
    modals: {
        ...modals,
        danger_zone: { ...modals_danger_zone },
    },

    pincode_control: {
        aria_labelledby_num: 'Typ de code van {{total}} cijfers in',
        aria_labelledby_text: 'Typ de code van {{total}} tekens in',
        aria_label_num: 'Cijfer {{current}} van de {{total}}',
        aria_label_text: 'Teken {{current}} van de {{total}}',
    },

    // PAGES
    ...pages,

    components,

    meapp_index: {
        navbar: {
            municipality: 'GEMEENTE',
            provider: 'AANBIEDER',
            me: 'ME',
            shop: 'WEBSHOP',
        },
        header: {
            title_general: 'Een profiel voor het Forus Platform',
            title_nijmegen: 'Een profiel voor de Meedoen-regeling',
            title_zuidhorn: 'Een profiel voor het Kindpakket',
            title_westerkwartier: 'Een profiel voor het Kindpakket',
            title_forus: 'Een profiel voor het Kerstpakket',
            description: 'Een profiel om in te loggen, waarmee u tegoeden kan beheren en veilig kan betalen',
        },
        buttons: {
            join: 'Aanmelden',
        },
        download: {
            ios: 'Download Me voor iOS',
            android: 'Download Me voor Android',
        },
        functions: {
            header: {
                title: 'Functies',
            },
            profile: 'Maak een profiel aan',
            pin: 'U heeft de mogelijkheid om een profiel aan te maken en deze daarna te beveiligen met een pincode.',
            vouchers: 'Tegoeden',
            criterion:
                'Als u aan gestelde criteria voldoet van een gemeente. Kunt u een tegoed aanvragen. Dit tegoed kunt u beheren in Me. Met Me kunt u veilig betalingen verrichten.',
            apply: 'Aanmelden',
            webshop:
                'Meld u aan op de webshop met Me. Dit doet u door de QR-code te scannen met Me die de webshop presenteert.',
            profileb: 'Profiel',
            app: 'De app bewaart een profiel van de gebruiker, dit profiel maakt het mogelijk dat de gegevens hergebruikt kunnen worden voor het mee doen aan andere regelingen.',
        },
    },
    home_provider: {
        header: {
            default: {
                title: 'Meld uw organisatie aan op het platform.',
                subtitle: 'Dit is het start scherm om uzelf aan te melden op het aanbieders dashboard.',
            },
            nijmegen: {
                title: 'Meld u aan als dienstverlener',
                subtitle:
                    'De gemeente geeft inwoners met een laag inkomen maximaal € 150,- voor culturele, sportieve en educatieve activiteiten. Dit heet de Meedoen-regeling.',
            },
            westerkwartier: {
                title: 'Meld uw organisatie aan voor het Kindpakket',
                subtitle: 'De gemeente geeft een bedrag van € 250,- per kind aan gezinnen met een laag inkomen.',
            },
            kerstpakket: {
                title: 'Meld uw organisatie aan voor het Kerstpakket',
                subtitle: 'Dit is het start scherm om uzelf aan te melden op het aanbieders dashboard.',
            },
            oostgelre: {
                title: 'Meld uw organisatie aan voor de Kindregeling',
                subtitle: 'Ondersteuning aan gezinnen met een laag inkomen.',
            },
            winterswijk: {
                title: 'Meld uw organisatie aan voor de Kindregeling',
                subtitle: 'Ondersteuning aan gezinnen met een laag inkomen.',
            },
            berkelland: {
                title: 'Meld uw organisatie aan voor de Kindregeling',
                subtitle: 'Ondersteuning aan gezinnen met een laag inkomen.',
            },
            noordoostpolder: {
                title: 'Meld uw organisatie aan voor het Meedoenpakket',
                subtitle: '250,- per kind aan gezinnen met een laag inkomen.',
            },
        },
        labels: {
            partners: 'Stichting Forus zoekt partners',
            description:
                'Een gemeente wil zijn budget op een bepaalde manier in de samenleving laten landen. Je kunt hen helpen bij dit doel.',
            join: 'Doe mee aan een regeling',
            subdescription:
                'Een gemeente zet een bepaalt budget uit. Verdien geld door deel te nemen en inwoners te helpen met jouw aanbod.',
        },
        guide: {
            default: {
                title: 'Aanmelden',
                description:
                    'Uw organisatie is in het bezit van een smartphone, deze heeft u nodig om een mobiele applicatie te installeren die QR-codes kan scannen. Heeft u deze smartphone bij de hand? Regel het dan direct!',
                button: 'Direct regelen',
            },
            nijmegen: {
                title: 'Als uw organisatie een passend aanbod heeft, kunt u zich opgeven.',
                description:
                    'Uw organisatie is in het bezit van een smartphone, deze heeft u nodig om een mobiele applicatie te installeren die QR-codes kan scannen. Heeft u deze smartphone bij de hand? Regel het dan direct!',
                button: 'DIRECT REGELEN',
            },
            westerkwartier: {
                title: 'Aanmelden',
                description:
                    'Levert uw organisatie een aanbod in de volgende categorieën: zwem en sportlessen, (kinder-)kleding, luiers en babyvoeding, dierbenodigdheden, speelgoed en hobby-benodigdheden? Dan kunt u uw organisatie hiervoor aanmelden.<br /><br /> Om u aan te melden heeft u een smartphone nodig. Op de smartphone kunt u een applicatie installeren voor het scannen van QR-codes. Heeft u deze smartphone bij de hand? Regel het dan direct!',
                button: 'Direct regelen',
            },
            noordoostpolder: {
                title: 'Aanmelden',
                description:
                    'Voor inwoners met een laag inkomen valt het niet mee om hun kind(eren) overal aan mee te laten doen. Deze gezinnen kunnen profiteren van de Kindregeling. De gemeente biedt diverse vergoedingen aan gezinnen met een laag inkomen. Op deze manier kunnen zij hun kind (-eren) overal aan mee te laten doen. Bijvoorbeeld aan een schoolreisje, sportactiviteiten, bezoek aan het theater of muziekles. Maar het gaat ook om een tegemoetkoming voor schoolkosten, zwemles of een huiswerkcomputer.<br/><br/>' +
                    'Levert uw organisatie een passend aanbod? Dan kunt u uw organisatie hiervoor aanmelden.<br/><br/>' +
                    'Om u aan te melden, heeft u een smartphone nodig. Op de smartphone kunt u een applicatie installeren voor het scannen van QR-codes. Heeft u deze smartphone bij de hand? Regel het dan direct!',
                button: 'Direct regelen',
            },
            berkelland: {
                title: '',
                button: 'DIRECT REGELEN',
                description:
                    'Voor inwoners met een laag inkomen valt het niet mee om hun kind(eren) overal aan mee te laten doen. Deze gezinnen kunnen profiteren van de Kindregeling. De gemeente biedt diverse vergoedingen aan gezinnen met een laag inkomen. Op deze manier kunnen zij hun kind (-eren) overal aan mee te laten doen. Bijvoorbeeld aan een schoolreisje, sportactiviteiten, bezoek aan het theater of muziekles. Maar het gaat ook om een tegemoetkoming voor schoolkosten, zwemles of een huiswerkcomputer.' +
                    '<br/><br/>Levert uw organisatie een passend aanbod? Dan kunt u uw organisatie hiervoor aanmelden.' +
                    '<br/><br/>Om u aan te melden, heeft u een smartphone nodig. Op de smartphone kunt u een applicatie installeren voor het scannen van QR-codes. Heeft u deze smartphone bij de hand? Regel het dan direct!',
            },
            oostgelre: {
                title: '',
                button: 'DIRECT REGELEN',
                description:
                    'Voor inwoners met een laag inkomen valt het niet mee om hun kind(eren) overal aan mee te laten doen. Deze gezinnen kunnen profiteren van de Kindregeling. De gemeente biedt diverse vergoedingen aan gezinnen met een laag inkomen. Op deze manier kunnen zij hun kind (-eren) overal aan mee te laten doen. Bijvoorbeeld aan een schoolreisje, sportactiviteiten, bezoek aan het theater of muziekles. Maar het gaat ook om een tegemoetkoming voor schoolkosten, zwemles of een huiswerkcomputer.' +
                    '<br/><br/>Levert uw organisatie een passend aanbod? Dan kunt u uw organisatie hiervoor aanmelden.' +
                    '<br/><br/>Om u aan te melden, heeft u een smartphone nodig. Op de smartphone kunt u een applicatie installeren voor het scannen van QR-codes. Heeft u deze smartphone bij de hand? Regel het dan direct!',
            },
            winterswijk: {
                title: '',
                button: 'DIRECT REGELEN',
                description:
                    'Voor inwoners met een laag inkomen valt het niet mee om hun kind(eren) overal aan mee te laten doen. Deze gezinnen kunnen profiteren van de Kindregeling. De gemeente biedt diverse vergoedingen aan gezinnen met een laag inkomen. Op deze manier kunnen zij hun kind (-eren) overal aan mee te laten doen. Bijvoorbeeld aan een schoolreisje, sportactiviteiten, bezoek aan het theater of muziekles. Maar het gaat ook om een tegemoetkoming voor schoolkosten, zwemles of een huiswerkcomputer.' +
                    '<br/><br/>Levert uw organisatie een passend aanbod? Dan kunt u uw organisatie hiervoor aanmelden.' +
                    '<br/><br/>Om u aan te melden, heeft u een smartphone nodig. Op de smartphone kunt u een applicatie installeren voor het scannen van QR-codes. Heeft u deze smartphone bij de hand? Regel het dan direct!',
            },
        },
        faq: {
            title: 'Veel gestelde vragen',
            faq_one: 'Wat zijn de technische vereisten om mee te doen?',
            one: 'Een smartphone op de locatie van uw organisatie. Android verreist: 4.3 en hoger. iOS vereist: 10.0 en hoger. Een computer met een willekeurige internet browser. Internet Explorer: 10 of hoger',
            faq_two: 'Hoe gaat het met uitbetalen?',
            two: 'Scan de QR-code van de inwoner. Vul vervolgens het bedrag van de betaling in en eventueel een omschrijving. Tot slot, bevestig de betaling in de app. Het geld wordt binnen drie werkdagen op de rekening bijgeschreven.',
            faq_three: 'Hoe kan ik mijn transacties in zien?',
            three: 'Naast de mobiele applicatie kunt u ook gebruik maken van de gebruikersomgeving voor organisaties. Hier kunt u het profiel van de organisatie beheren, transacties bijhouden en aanbod op de webshop plaatsen. Het gebruik maken van de gebruikersomgeving is optioneel.',

            winterswijk: {
                title: 'Veelgestelde vragen',
                faq_one: 'Wat zijn de technische vereisten om mee te doen?',
                one: 'Een smartphone op de locatie van uw organisatie. Android vereist: versie 4.3 en hoger. iOS vereist: versie 10.0 en hoger. Een computer met een willekeurige internet browser. Internet Explorer: versie 10 of hoger',
                faq_two: 'Hoe werkt het uitbetalen?',
                two: 'Scan de QR-code van de inwoner. Vul vervolgens het bedrag van de betaling in en eventueel een omschrijving. Tot slot, bevestig de betaling in de app. Het geld wordt binnen drie werkdagen op de rekening bijgeschreven.',
                faq_three: 'Hoe kan ik mijn transacties inzien?',
                three: 'Naast de mobiele applicatie kunt u ook gebruik maken van de gebruikersomgeving voor organisaties. Hier kunt u het profiel van de organisatie beheren, transacties bijhouden en aanbod op de webshop plaatsen. Het gebruik maken van de gebruikersomgeving is optioneel.',
            },

            oostgelre: {
                title: 'Veelgestelde vragen',
                faq_one: 'Wat zijn de technische vereisten om mee te doen?',
                one: 'Een smartphone op de locatie van uw organisatie. Android vereist: versie 4.3 en hoger. iOS vereist: versie 10.0 en hoger. Een computer met een willekeurige internet browser. Internet Explorer: versie 10 of hoger',
                faq_two: 'Hoe werkt het uitbetalen?',
                two: 'Scan de QR-code van de inwoner. Vul vervolgens het bedrag van de betaling in en eventueel een omschrijving. Tot slot, bevestig de betaling in de app. Het geld wordt binnen drie werkdagen op de rekening bijgeschreven.',
                faq_three: 'Hoe kan ik mijn transacties inzien?',
                three: 'Naast de mobiele applicatie kunt u ook gebruik maken van de gebruikersomgeving voor organisaties. Hier kunt u het profiel van de organisatie beheren, transacties bijhouden en aanbod op de webshop plaatsen. Het gebruik maken van de gebruikersomgeving is optioneel.',
            },
            berkelland: {
                title: 'Veelgestelde vragen',
                faq_one: 'Wat zijn de technische vereisten om mee te doen?',
                one: 'Een smartphone op de locatie van uw organisatie. Android vereist: versie 4.3 en hoger. iOS vereist: versie 10.0 en hoger. Een computer met een willekeurige internet browser. Internet Explorer: versie 10 of hoger',
                faq_two: 'Hoe werkt het uitbetalen?',
                two: 'Scan de QR-code van de inwoner. Vul vervolgens het bedrag van de betaling in en eventueel een omschrijving. Tot slot, bevestig de betaling in de app. Het geld wordt binnen drie werkdagen op de rekening bijgeschreven.',
                faq_three: 'Hoe kan ik mijn transacties inzien?',
                three: 'Naast de mobiele applicatie kunt u ook gebruik maken van de gebruikersomgeving voor organisaties. Hier kunt u het profiel van de organisatie beheren, transacties bijhouden en aanbod op de webshop plaatsen. Het gebruik maken van de gebruikersomgeving is optioneel.',
            },
        },
    },
    home_sponsor: {
        header: {
            title: 'Gemeentelijk dashboard',
            subtitle: 'Ondersteuning aan gezinnen met een laag inkomen.',
            description:
                'Een platform om gemeentelijke regelingen doelmatig, rechtmatig en efficient uit te geven aan inwoners.',
            oostgelre: {
                title: 'Gemeentelijk dashboard',
                subtitle: 'Meld u aan op het gemeentelijke dashboard.',
            },
            winterswijk: {
                title: 'Gemeentelijk dashboard',
                subtitle: 'Meld u aan op het gemeentelijke dashboard.',
            },
        },
        subject: {
            title: 'Een innovatieve regeling',
            description:
                'Een programeerbare bankrekening resulteert in dat het budget bij iedere transactie gelijk over wordt gemaakt aan de aanbieder.',
            paragraph: 'Bepaal zelf de bestedingsruimte',
            paragraphtwo:
                'Stel de hoogte van de uitgifte in en bepaal bij welke aanbieders het budget uitgegeven mag worden',
        },
        guide: {
            title: 'Word onderdeel van een innovatieve beweging',
            join: 'Doe mee aan ons platform door onderstaande stappen te volgen.',
            button: 'Start uw reis ',
        },
        faq: {
            title: 'Veelgestelde vragen',
            faq_one: 'Wat zijn de technische vereisten om mee te doen?',
            one: 'Een smartphone op de locatie van uw organisatie. Android verreist: 4.3 en hoger. iOS vereist: 10.0 en hoger. Een computer met een willekeurige internet browser. Internet Explorer: 10 of hoger',
            faq_two: 'Hoe gaat het met uitbetalen?',
            two: 'Als eerste scan de QR-code van de inwoner. Ten tweede vul het bedrag van de betaling in en eventueel een omschrijving. Als laatste bevestig de betaling in de app. Het geld wordt binnen drie werkdagen op de rekening bijgeschreven.',
            faq_three: 'Hoe kan ik mijn transacties in zien?',
            three: 'Naast de mobiele applicatie kunt u ook gebruik maken van de gebruikersomgeving voor organisaties. Hier kunt u het profiel van de organisatie beheren, transacties bijhouden en aanbod op de webshop plaatsen. Het gebruik maken van de gebruikersomgeving is optioneel.',

            winterswijk: {
                title: 'Veelgestelde vragen',
                faq_one: 'Wat zijn de technische vereisten om mee te doen?',
                one: 'Een smartphone op de locatie van uw organisatie. Android vereist: versie 4.3 en hoger. iOS vereist: versie 10.0 en hoger. Een computer met een willekeurige internet browser. Internet Explorer: versie 10 of hoger.',
                faq_two: 'Hoe werkt het uitbetalen?',
                two: 'Scan de QR-code van de inwoner. Vul vervolgens het bedrag van de betaling in en eventueel een omschrijving. Tot slot, bevestig de betaling in de app. Het geld wordt binnen drie werkdagen op de rekening bijgeschreven.',
                faq_three: 'Hoe kan ik mijn transacties inzien?',
                three: 'Naast de mobiele applicatie kunt u ook gebruik maken van de gebruikersomgeving voor organisaties. Hier kunt u het profiel van de organisatie beheren, transacties bijhouden en aanbod op de webshop plaatsen. Het gebruik maken van de gebruikersomgeving is optioneel.',
            },

            oostgelre: {
                title: 'Veelgestelde vragen',
                faq_one: 'Wat zijn de technische vereisten om mee te doen?',
                one: 'Een smartphone op de locatie van uw organisatie. Android vereist: versie 4.3 en hoger. iOS vereist: versie 10.0 en hoger. Een computer met een willekeurige internet browser. Internet Explorer: versie 10 of hoger',
                faq_two: 'Hoe werkt het uitbetalen?',
                two: 'Scan de QR-code van de inwoner. Vul vervolgens het bedrag van de betaling in en eventueel een omschrijving. Tot slot, bevestig de betaling in de app. Het geld wordt binnen drie werkdagen op de rekening bijgeschreven.',
                faq_three: 'Hoe kan ik mijn transacties inzien?',
                three: 'Naast de mobiele applicatie kunt u ook gebruik maken van de gebruikersomgeving voor organisaties. Hier kunt u het profiel van de organisatie beheren, transacties bijhouden en aanbod op de webshop plaatsen. Het gebruik maken van de gebruikersomgeving is optioneel.',
            },
        },
    },
    // DON'T TRANSLATE , THE VALIDATOR WILL NOT HAVE A LANDINGSPAGE

    csv_validation: {
        header: {
            title: 'Aanvragers toevoegen',
        },
        buttons: {
            choose: 'Kies een ander fonds',
            create: 'Activatiecode aanmaken',
            upload: 'Upload .csv bestand',
        },
    },
    financial_dashboard: {
        header: {
            title: 'Financiele statistieken',
        },
        labels: {
            product: 'Fietsen, Computers',
            quarter: 'Kwartaal',
            month: 'Maand',
            week: 'Week',
            all: 'Jaar',
            total: 'Huidig saldo',
            spend: 'Totaal gestort',
            used: 'Totaal uitgegeven bedrag in %',
            usage: 'uitgegeven',
            payed: 'Uitgegeven bij',
            shops: 'Aanbieders',
            activation: 'aantal verstrekte tegoeden',
            citizen: 'Totaal in omloop',
            provider: 'Aanbieders',
            transactions: 'transacties',
            service_costs: 'Servicekosten',
            transaction_costs: 'Transactiekosten',
            no_statistics: 'Er zijn geen financiele statistieken om weer te geven.',
            no_funds_available: 'Helaas, geen fondsen beschikbaar',
            select_fond: 'Selecteer een fonds',
        },
        buttons: {
            choose: 'Kies een andere regeling',
            previous: 'Vorige',
            next: 'Volgende',
        },
    },

    financial_dashboard_overview: {
        header: {
            title: 'Financieel overzicht',
        },
        labels: {
            funds: 'Fonds',
            fund_name: 'Fondsnaam',
            total_budget: 'Totaal gestort',
            current_budget: 'Huidig saldo',
            used_budget: 'Uitgaven',
            transaction_costs: 'Transactiekosten',
            total: 'Totaal',
            active: 'Actief',
            inactive: 'Inactief',
            deactivated: 'Gedeactiveerd',
            used: 'Besteed',
            left: 'Restant',
            total_percentage: 'Totaal percentage',
            total_count: 'Totaal aantal',
            product_vouchers: 'Aanbiedingsvouchers',
            payout_vouchers: 'Uitbetalingen',
        },
        tooltips: {
            fund_name: 'Naam van de regeling.',
            total_budget: 'Totaal gestort bedrag in de periode.',
            current_budget: 'Beschikbaar saldo (gestort - uitgegeven).',
            used_budget: 'Totaal uitgegeven bedrag.',
            transaction_costs: 'Gemaakte transactiekosten.',
            total: 'Totaal uitgegeven tegoeden.',
            active: 'Totaal actieve tegoeden.',
            inactive: 'Totaal inactieve tegoeden.',
            deactivated: 'Totaal gedeactiveerde tegoeden.',
            used: 'Totaal besteed van tegoeden.',
            left: 'Nog beschikbaar van tegoeden.',
        },
        buttons: {
            export: 'Exporteren',
        },
    },

    push_notification_group: {
        auto_close_after: 'Automatisch sluiten na {{ dismissTime }} seconden',
        auto_close_disabled: 'Automatisch sluiten is uitgeschakeld',
        adjust: 'Aanpassen',
        hide_notifications: 'Hide +{{ count }} notifications',
        show_notifications: 'Show +{{ count }} notifications',
    },

    implementation_edit: {
        header: {
            title: 'Website instellingen',
        },
        labels: {
            header_title: 'Header titel',
            header_description: 'Header omschrijving',
            page_title_suffix: 'Titel tabblad',
            title: 'Titel',
            description: 'Uitlegpagina content',
            communication: 'Aanspreekvorm',

            announcement_show: 'Aankondiging aanzetten',
            announcement_type: 'Aankondiging type',
            announcement_title: 'Aankondiging titel',
            announcement_description: 'Aankondiging beschrijving',
            announcement_expire: 'Vervaldatum instellen',
            announcement_expire_at: 'Vervaldatum',
            announcement_replace: 'Vervang',

            home: 'Startpagina content',
            provider: 'Aanbiederpagina content',
            privacy: 'Privacy content',
            products: 'Aanbod content',
            providers: 'Aanbieders content',
            funds: 'Fondsen content',
            explanation: 'Uitleg pagina',
            accessibility: 'Toegankelijkheidsverklaring',
            terms_and_conditions: 'Algemene voorwaarden',

            home_url: 'Startpagina content',
            provider_url: 'Aanbiederpagina',
            privacy_url: 'Privacy',
            explanation_url: 'Externe uitleg URL',
            accessibility_url: 'Toegankelijkheidsverklaring',
            terms_and_conditions_url: 'Algemene voorwaarden',

            footer_contact_details: 'Footer contactgegevens',
            footer_opening_times: 'Footer openingstijden',
            footer_app_info: 'Footer download de Me-app',
            cms_media_links: 'Socialmediakanalen',
            show_terms_checkbox: 'Toon voorwaarden checkbox',
            show_privacy_checkbox: 'Toon privacy checkbox',
        },
        implementations_table: {
            title: "Webshop pagina's",
            columns: {
                name: 'Naam',
                options: 'Opties',
            },
            labels: {
                view: 'Bekijk',
                edit: 'Bewerken',
                no_pages: "Geen webshop pagina's",
            },
        },
        placeholders: {
            provider: 'Aanbiederpagina content',
            privacy: 'bijv. https://uwgemeente.nl/privacyverklaring',
            explanation: 'bijv. https://uwgemeente.nl/uitleg-regeling',
            accessibility: 'bijv. https://uwgemeente.nl/toegankelijkheid',
            terms_and_conditions: 'bijv. https://uwgemeente.nl/algemene-voorwaarden',
        },
        tooltips: {
            provider:
                'Plaats hier de informatie voor aanbieders. Deze tekst staat op de aanbieder uitleg pagina. De algemene tekst is zichtbaar als beide opties uit staan.',
            privacy:
                'Plaats een link naar de privacy tekst of vul een eigen tekst in. De algemene tekst is zichtbaar als beide opties uit staan.',
            explanation:
                'Plaats hier de informatie voor inwoners. Deze tekst staat op de uitleg pagina. De algemene tekst is zichtbaar als beide opties uit staan.',
            accessibility:
                'Plaats een link naar de toegankelijkheidsverklaring of vul een eigen tekst in. De algemene tekst is zichtbaar als beide opties uit staan.',
            terms_and_conditions:
                'Wanneer dit veld leeg gelaten wordt, worden de standaard blokken van de pagina weergegeven.',

            footer_contact_details:
                'Vul hier de contactinformatie van uw organisatie in. De tekst staat in de footer op de homepagina.',
            footer_opening_times:
                'Vul hier de openingstijden van uw organisatie in. De tekst staat in de footer op de homepagina.',
            footer_app_info:
                'De standaard content in dit gedeelte van de Privacycontent bevat de titel, links om de Me App te downloaden voor Android of iOS, en een link voor meer informatie over de app. Je hebt de mogelijkheid om aangepaste inhoud toe te voegen vóór of na de standaard content, of deze zelfs volledig te vervangen.',
        },
        buttons: {
            cancel: 'Annuleren',
            confirm: 'Bevestigen',
        },
    },

    funds_edit: {
        header: {
            title_add: 'Fonds toevoegen',
            title_edit: 'Fonds aanpassen',
        },
        labels: {
            name: 'Naam',
            description_short: 'Korte omschrijving',
            description_position: 'Positie van de content',
            description: 'Omschrijving',
            products: 'Aanbod',
            status: 'Status',
            start: 'Startdatum',
            end: 'Einddatum',
            notification_amount: '€ Saldo-ondergrens melding',
            application_method: 'Aanvraagmethode',
            request_btn_text: 'Knoptekst aanvragen',
            external_link_text: 'Externe linktekst',
            external_link_url: 'Externe link-url',
            criteria_label_requirement_show: 'Verplichte of optionele vragen',
            how_it_works: 'Uitleg over het tegoed (extra uitleg op de tegoedenpagina)',
        },
        buttons: {
            cancel: 'Annuleren',
            confirm: 'Bevestigen',
        },
    },

    funds_pre_check: {
        header: {
            title: 'Regelingencheck',
        },
        labels: {
            description_title: 'Algemeen',
            title: 'Titel',
            label: 'Label',
            description: 'Omschrijving',
            status: 'Status',
            implementation: 'Website',
        },
        buttons: {
            cancel: 'Annuleren',
            confirm: 'Bevestigen',
        },
    },

    funds_show: {
        titles: {
            top_ups: 'Bekijk aanvullingen',
            identities: 'Aanvragers',
            implementations: 'Webshop',
        },
        labels: {
            base_card: {
                header: {
                    description: 'Beschrijving',
                    how_it_works: 'Uitleg over het tegoed',
                    formulas: 'Rekenregels',
                    statistics: 'Statistieken',
                    criteria: 'Voorwaarden',
                    configs: 'Uitbetalingsinstellingen',
                    physical_cards: 'Fysieke passen',
                },
            },
            details_card: {
                header: {
                    transactions: 'Bekijk aanvullingen',
                    webshop: 'Webshop',
                    providers: 'Aanvragers',
                },
            },
        },
        top_up_table: {
            filters: {
                search: 'Search',
                code: 'Used code',
                iban: 'IBAN',
                amount: 'Amount',
                amount_min: '0',
                amount_max: 'All',
                from: 'Created from',
                to: 'Created to',
            },
            labels: {
                fund: 'Fund',
                code: 'Used code',
                iban: 'IBAN',
                top_up_id: 'Fund top-up ID',
                amount: 'Amount',
                created_at: 'Date',
            },
            tooltips: {
                code: 'Code gebruikt bij het toevoegen van budget.',
                iban: 'Bankrekeningnummer waarmee is gestort.',
                amount: 'Bedrag dat is toegevoegd aan het fonds.',
                created_at: 'Datum waarop de storting is gedaan.',
            },
        },
        implementations_table: {
            filters: {
                search: 'Search',
            },
        },
    },

    funds_pug: {
        title: 'Fondsen',
    },

    home: {
        buttons: {
            login: 'Log in',
            cancel: 'Annuleren',
        },
    },

    offices_edit: {
        header: {
            title_add: 'Vestiging toevoegen',
            title_edit: 'Vestiging aanpassen',
        },
        labels: {
            address: 'Adres',
            phone: 'Telefoonnummer',
            mail: 'E-mail',
            hours: 'Openingstijden',
            business_type: 'Organisatie type',
            branch_number: 'Vestigingsnummer',
            branch_name: 'Vestigingsnaam',
            branch_id: 'VestigingID',
        },
        info: {
            branch_number:
                'Een uniek 12-cijferig nummer dat door de Kamer van Koophandel aan elke vestiging wordt toegekend. Let op: Dit nummer verschilt van het KVK-nummer.',
            branch_name: 'Een naam die door een organisatie aan een vestiging wordt gegeven.',
            branch_id:
                'Een unieke ID die door de organisatie aan een vestiging wordt toegewezen voor interne administratieve doeleinden.',
        },
        buttons: {
            add_office: 'Voeg een nieuwe vestiging toe',
            cancel: 'Annuleren',
            confirm: 'Bevestigen',
        },
    },

    provider_organizations: {
        header: {
            title: 'Aanbieders',
        },
        labels: {
            organization_name: 'Organisatienaam',
            product_count: 'Aantal aanbiedingen',
            last_active: 'Laatst actief',
            funds_count: 'Aangesloten fondsen',
            actions: 'Actie',
            fund_provider_state: {
                pending: 'Wachtend',
                accepted: 'Geaccepteerd',
                rejected: 'Geweigerd',
            },
        },
        tooltips: {
            organization_name: 'Naam van de organisatie van de aanbieder die zich heeft aangemeld voor een fonds.',
            product_count: 'Het totaal aantal producten dat de aanbieder heeft aangemaakt.',
            last_active:
                'Geeft aan wanneer er voor het laatst activiteiten hebben plaatsgevonden bij deze aanbieder.' +
                ' Voorbeelden zijn inloggen op de beheeromgeving door een medewerker of het toevoegen van aanbod aan de organisatie.',
            funds_count: 'Het totaal aantal fondsen waar de aanbieder zich voor heeft aangemeld.',
        },
        buttons: {
            view: 'Bekijken',
        },
        empty_title: {
            pending: 'Er zijn momenteel geen aanbieders die actie benodigd hebben.',
            active: 'Er zijn momenteel geen actieve aanbieders.',
            rejected: 'Er zijn momenteel geen inactieve aanbieders.',
            unsubscribed: 'Er zijn momenteel geen uitgeschreven aanbieders.',
        },
        empty_description: {
            pending: "Bekijk de tabbladen 'Actief' en 'Inactief' om eerder beoordeelde aanbieders te bekijken.",
            active: "Controleer het tabblad 'Actiebenodigd' voor aanbieders die actie vereisen, of het tabblad 'Inactief' voor aanbieders die momenteel niet actief zijn.",
            rejected:
                "Controleer het tabblad 'Actief' voor actieve aanbieders, of 'Actiebenodigd' voor aanbieders die actie vereisen.",
            unsubscribed: 'Alle aanbieders zijn momenteel geabonneerd en beschikbaar binnen het platform.',
        },
    },

    translation_stats: {
        header: {
            title: 'Berekeningen',
        },
        labels: {
            type: 'Type',
            used: 'Gebruikt',
            cost: 'Kosten',
        },
        tooltips: {
            type: 'Het type content dat op de webshop is vertaald.',
            used: 'Het aantal symbolen dat is vertaald voor het type in de geselecteerde periode.',
            cost: 'De gemaakte kosten voor het type in de geselecteerde periode.',
        },
    },

    organization_validators: {
        labels: {
            address: 'Adres',
            email: 'E-mailadres',
            actions: 'Acties',
        },
        buttons: {
            adjust: 'Aanpassen',
            delete: 'Verwijderen',
            add: 'Medewerker toevoegen',
        },
    },

    organization_edit: {
        header: {
            title_add: 'Organisatie aanmaken',
            title_edit: 'Organisatie instellingen',
        },
        labels: {
            name: 'Bedrijfsnaam',
            bank: 'IBAN-nummer',
            iban_confirmation: 'HERHAAL IBAN–NUMMER',
            mail: 'E-mailadres van organisatie',
            phone: 'Telefoonnummer',
            kvk: 'KvK-nummer',
            tax: 'BTW-nummer',
            website: 'Website',
            business_type: 'Organisatie type',
            optional: 'Optioneel',
            make_public: 'Toon openbaar op website',
            photo_description:
                'De afbeelding dient vierkant te zijn met een afmeting van bijvoorbeeld 400x400px.<br/>Toegestaande formaten: JPG, PNG',
            schedule: 'Openingstijden',
            weekdays_same_hours: 'Alle doordeweekse dagen hebben dezelfde tijden',
            weekends_same_hours: 'Zaterdag en zondag hebben dezelfde tijden',
            closed: 'gesloten',
            day: 'Dag',
            open: 'OPEN',
            start: 'START',
            end: 'EIND',
            break: 'Pauze',
            not_specified: 'Niet ingevuld',
            description: 'Omschrijving',
        },
        tooltips: {
            name: 'De officiële naam van de organisatie zoals geregistreerd bij de Kamer van Koophandel.',
            bank: 'Het rekeningnummer van de organisatie waarop betalingen ontvangen kunnen worden.',
            iban_confirmation:
                'Vul het IBAN nog een keer in. Zo controleren we of het rekeningnummer correct is ingevuld en voorkomen we fouten.',
            email: 'Het e-mailadres waarop contact kan worden opgenomen met de organisatie. Wanneer de instelling ‘publiek’ aan staat, wordt dit gebruikt voor systeemberichten en getoond op de website bij de organisatiegegevens.',
            phone: 'Het telefoonnummer waarop de organisatie bereikbaar is voor vragen of contact. Wanneer de instelling ‘publiek’ aan staat, wordt dit gebruikt voor systeemberichten en getoond op de website bij de organisatiegegevens.',
            kvk: 'Het KvK-nummer van de organisatie. Met dit nummer staat de organisatie ingeschreven bij de Kamer van Koophandel. Dit nummer is uniek voor elke organisatie.',
            btw: 'Het btw-nummer van de organisatie. Dit nummer wordt gebruikt voor belastingen en op facturen. Dit veld is niet verplicht.',
            website:
                'De officiële website van de organisatie. Wanneer de instelling ‘publiek’ aan staat, wordt dit gebruikt voor systeemberichten en getoond op de website bij de organisatiegegevens.',
            business_type: 'Het type organisatie, bijvoorbeeld stichting, vereniging, onderneming of gemeente.',
        },
        buttons: {
            cancel: 'Annuleren',
            create: 'Bevestigen',
            save_location: 'Vestiging opslaan',
            add_location: 'Voeg nog een vestiging toe',
            edit_location: 'Wijzigen',
            delete_location: 'Verwijderen',
            add_employee: 'Toevoegen',
        },
    },

    organizations: {
        header: {
            title: 'Kies een organisatie om in te loggen',
        },
        labels: {
            without: 'Zonder organisatie',
            no_results: 'Geen organisaties gevonden',
        },
        buttons: {
            add: 'Organisatie toevoegen',
            edit: 'Organisatie instellingen',
            translations: 'Vertalingen instellingen',
            contacts: 'Organisatie berichten',
            notifications_preferences: 'Notificatievoorkeuren',
        },
    },

    //TRANSLATION NOT FINISHED -> PAGE NOT DONE
    products_show: {
        header: {
            title: 'Transacties',
        },
        labels: {
            price: 'BEDRAG',
            description: 'BESCHRIJVING',
            customer: 'KLANT',
            date: 'DATUM',
            action: 'ACTIE',
            refund: 'Terugbetalen',
            chargeid: 'Kopieer het transactienummer',
            connections: 'CONNECTIE',
            details: 'Bekijk transactiedetails',
            results: 'x resultaten',
        },
        buttons: {
            previous: 'Vorige',
            next: 'Volgende',
        },
        paginator: {
            one: '1',
            two: '2',
            three: '3',
        },
    },

    products: {
        offers: 'Aanbod',
        all: 'Alle',
        add: 'Voeg aanbod toe',
        labels: {
            id: 'ID',
            name: 'Naam',
            photo: 'Afbeelding',
            stock_amount: 'Resterend',
            price: 'Bedrag',
            discount: 'Korting',
            expired_at: 'Verlopen',
            expire_at: 'Verloopdatum',
            actions: 'Actie',
        },
        tooltips: {
            id: 'Het unieke ID-nummer van het aanbod binnen het Forus platform. Dit nummer wordt automatisch gegenereerd.',
            name: 'De naam van het aanbod dat de aanbieder heeft aangemaakt.',
            photo: 'Afbeelding',
            stock_amount:
                'Het totaal aantal hoevaak het aanbod nog gebruikt kan worden. Indien er een onbeperkte voorraad is ingesteld voor het aanbod, staat hier ‘Onbeperkt’.',
            price: 'Het bedrag dat is gekoppeld aan het aanbod.',
            discount:
                'De getoonde korting op de oorspronkelijke prijs. Dit veld blijft leeg als de korting is uitgeschakeld of niet van toepassing is.',
            expired_at: 'De status of het aanbod is verlopen (Ja/Nee).',
            expire_at:
                'De verloopdatum van het aanbod dat is ingesteld door de aanbieder. Indien er geen verloopdatum is ingesteld, staat hier ‘Geen’.',
            actions: 'Actie',
        },
        cannot_delete:
            'Let op! Wanneer uw product of dienst geplaatst is moet u dit aanbod kunnen leveren. Bedenk dus goed hoeveel aanbod en daarmee reserveringen u wilt uitgeven. U kunt uw aanbod altijd ophogen maar niet meer verlagen.',
        confirm_delete: {
            title: 'Weet u zeker dat u dit aanbod wilt verwijderen?',
            description:
                'Als u het aanbod verwijderd, wordt het aanbod uit de webshop gehaald. Ook verdwijnt het aanbod uit uw dashboard. U kunt uw gereserveerd aanbod dan niet meer inzien. Reeds gemaakte reserveringen blijven actief en kunnen nog opgehaald worden.',
        },
    },

    sponsor_products: {
        offers: 'Aanbod',
        labels: {
            search: 'Zoeken',
            name: 'Aanbod',
            provider_name: 'Aanbieder',
            last_updated: 'Laatste wijziging',
            date: 'Datum',
            nr_funds: 'Aantal fondsen',
            nr_changes: 'Aantal wijzigingen',
            fund: 'Aantal fondsen',
            price: 'Prijs',
            discount: 'Korting',
            stock_amount: 'Voorraad',
            updated_fields: 'Bijgewerkte velden',
            category: 'Categorie',
            price_min: '0',
            price_max: 'Alle',
            logs: 'Geschiedenis van wijzigingen',
            created_at: 'Aanmaakdatum',
            actions: 'Actie',
            date_type: 'Pas toe op',
            from: 'Vanaf',
            to: 'Tot en met',
        },
        tooltips: {
            name: 'Het naam van het aanbod van de aanbieder.',
            last_updated:
                'De datum en het tijdstip waarop de laatste wijziging is doorgevoerd op het aanbod door de aanbieder.',
            nr_funds: 'Het aantal fondsen waarvoor het aanbod is aangemeld door de aanbieder.',
            price: 'De prijs die door de aanbieder is ingesteld voor het aanbod.',
            discount:
                'De getoonde korting op de oorspronkelijke prijs. Dit veld blijft leeg als de korting is uitgeschakeld of niet van toepassing is.',
            stock_amount:
                'De voorrraad die door de aanbieder is ingesteld voor het aanbod. Indien er geen voorraad is ingesteld, staat deze op ‘Onbeperkt’.',
            category: 'De categorie van het aanbod dat door de aanbieder is ingesteld.',
            created_at: 'De datum en het tijdstip waarop de aanbieder het aanbod heeft aangemeld voor het fonds.',
            updated_fields: 'De velden die door de aanbieder zijn aangepast van het aanbod.',
            date: 'De datum en het tijdstip waarop er een wijziging in het aanbod heeft plaatsgevonden.',
            nr_changes: 'Het aantal wijzigingen dat de aanbieder heeft gemaakt in het aanbod.',
            fund: 'Het aantal fondsen waarvoor het aanbod is aangemeld door de aanbieder.',
        },
        fields: {
            name: 'Titel',
            description: 'Omschrijving',
            price: 'Prijs',
            price_type: 'Prijs type',
            price_discount: 'Korting',
            alternative_text: 'Alt-tekst',
            info_duration: 'Duur van het aanbod',
            info_when: 'Geef aan op welke tijd, dag of maand het aanbod plaatsvindt',
            info_where: 'Locatie',
            info_more_info: 'Meer informatie',
            info_attention: 'Let op',
        },
        filters: {
            search: 'Zoeken',
            implementation: 'Implementatie',
            amount: 'Bedrag',
            has_reservations: 'Heeft reserveringen',
            funds: 'Fondsen',
            city: 'Woonplaats',
            has_bsn: 'BSN ingevuld',
            postal_code: 'Postcode',
            municipality: 'Gemeente',
            birth_date_to: 'Geboortedatum tot',
            birth_date_from: 'Geboortedatum van',
            last_login_from: 'Laatste login van',
            last_login_to: 'Laatste login tot',
            last_activity_from: 'Laatste handeling van',
            last_activity_to: 'Laatste handeling tot',
        },
    },

    provider_identities: {
        labels: {
            address: 'Adres',
            mail: 'E-mail',
            actions: 'Acties',
        },
        buttons: {
            adjust: 'Aanpassen',
            delete: 'Verwijderen',
            add: 'Medewerker toevoegen',
        },
    },

    provider_identity_edit: {
        buttons: {
            adjust: 'Beoordelaar aanpassen',
            add: 'Beoordelaar toevoegen',
            cancel: 'Annuleren',
            confirm: 'Bevestigen',
        },
        labels: {
            mail: 'E-mail',
        },
    },

    sign_up_provider: {
        header: {
            main_header: 'Aanmelden als aanbieder',
            go_back: 'Terug',
            title_step_1: 'Welkom',
            subtitle_step_1:
                'Meld uw organisatie aan door dit formulier in te vullen. Als aanbieder plaatst u aanbod en ontvangt u betalingen. Het invullen duurt ongeveer 15 minuten.',
            title_step_1_paragrah_1: 'Hoe werkt het?',
            subtitle_step_1_point_1: 'Doorloop de stappen in het aanmeldformulier.',
            subtitle_step_1_point_2: 'Hierna komt u in de beheeromgeving. Plaats hier uw aanbod.',
            subtitle_step_1_point_3:
                'Gebruik de Me-app om betalingen te ontvangen. Deze app downloadt u in de volgende stappen.',
            title_step_1_paragrah_2: 'Heeft u al een account?',
            subtitle_step_1_paragrah_2: 'of rechts bovenin om in te loggen met een bestaand account.',
            title_step_1_paragrah_3: 'Hulp nodig?',
            subtitle_step_1_paragrah_3: 'Klik op het vraagteken rechtsonder in beeld. Hiermee opent u de helpdesk.',
            title_step_2: 'Benodigdheden',
            subtitle_step_2:
                'U gaat de me app gebruiken om betalingen te ontvangen. In de volgende stap downloadt u de app. Aan het gebruik van de app zijn geen kosten verbonden. <br/><br/>' +
                'De Me app is beschikbaar voor Android en iOS telefoons en tablets.<br/><br/>' +
                'U heeft nodig:<br/><br/>' +
                '<ul>' +
                '<li>Mobiele telefoon of tablet met camera en internet</li>' +
                '<li>Bedrijfsgegevens van uw organisatie (contactgegevens, KvK en IBAN nummer)</li>' +
                '</ul>',
            title_step_3: 'Me-app downloaden',
            subtitle_step_3: '',
            title_step_3_mail: 'Op een later moment de Me-app installeren',
            title_step_3_mail_mobile: 'Maak een account aan',
            title_step_4: 'Kies of maak een organisatie',
            subtitle_step_4:
                'Aan uw e-mailadres zijn de volgende organisaties gekoppeld. Kies een bestaande organisatie of voeg een nieuwe organisatie toe.',
            title_step_5: 'Maak een organisatie aan',
            subtitle_step_5:
                'Om deel te kunnen nemen gaat u een organisatie aanmaken. Vul hieronder de gegevens van uw organisatie in. Na aanmelding ontvangt u de betalingen automatisch op uw rekening, hier hoeft u verder niets voor te doen.',
            title_step_6: 'Voeg uw vestiging(en) toe',
            subtitle_step_6:
                'Heeft uw organisatie meerdere vestigingen? Dan kunt u deze toevoegen. De vestigingen worden op een kaart op de webwinkel getoond.',
            title_step_7: 'Voeg medewerkers toe',
            subtitle_step_7:
                'Heeft u medewerkers in dienst? U kunt deze medewerkers toevoegen zodat u niet afhankelijk bent van één kassa app. De medewerkers kunnen vervolgens ook betalingen verrichten met de Me-app. U heeft een overzicht van alle transacties op uw aanbieders webomgeving.' +
                '<br/><br/>' +
                'Er wordt een uitnodiging met instructies verstuurd naar de e-mailadressen die u hieronder invult. Als u geen medewerkers wilt toevoegen kunt u deze stap overslaan.',
            title_step_8: 'Meld u aan voor de regelingen',
            subtitle_step_8:
                'Meld u aan voor de regelingen. Uw aanvraag wordt zo spoedig mogelijk behandeld. U ontvangt hierover per e-mail een bevestiging.',

            title_step_9: 'Organisatie aangemaakt',
            top_title_step_9: 'Uw organisatie is aangemaakt',
            subtitle_step_9:
                'Heeft u zich aangemeld voor een fonds? Dan ontvangt u hier een e-mail van zodra uw aanmelding is behandeld. U kunt de status van uw aanmelding ook op uw aanbieders webomgeving volgen.',

            title_step_9_mobile: 'Organisatie aangemaakt',
            top_title_step_9_mobile: 'Uw organisatie is aangemaakt',
            subtitle_step_9_mobile:
                'Heeft u zich aangemeld voor een fonds? Dan ontvangt u hier een e-mail van zodra uw aanmelding is behandeld. U kunt de status van uw aanmelding ook op uw aanbieders webomgeving volgen.<br><br>Om betalingen te verichten heeft u de Me-app nodig. Download de app en meld u aan met uw e-mailadres:\n',
            download_step_9_mobile: 'Applicatie downloaden',

            title_step_10: 'Test betaling',
            subtitle_step_10:
                'Bijna klaar! Tot slot, oefen alvast hoe een betaling tussen u en een inwoner werkt. Scan onderstaande QR-code met de app en doe een test betaling.',
            title_step_11: 'De test betaling is gelukt!',
            top_title_step_11: 'De test betaling is gelukt!',
            subtitle_step_11:
                'Op dezelfde manier kunt u betalingen van klanten ontvangen. Met deze app scant u de QR-code van de klant.<br/><br/>' +
                'Het bedrag wordt direct naar u overgemaakt en staat binnen drie werkdagen op uw rekening.',
        },
        meapp_header: {
            title_step_1: 'Installeer Me',
            subtitle_step_1:
                'Om betalingen te ontvangen heeft u een app nodig. Een transactie doet u door een QR-code te scannen en een bedrag in te vullen.',
            title_step_2: 'Profiel aanmaken',
            subtitle_step_2:
                'Een persoonlijk profiel is nodig om betalingen te ontvangen. Later is het mogelijk om meerdere medewerkers toe te voegen.',
            title_step_3: 'Stel de app <i>Me</i> in op uw telefoon',
            subtitle_step_3:
                'U heeft zojuist een profiel aangemaakt, daarom kunt u klikken op: ‘Ik heb een profiel’. Het instellen van uw profiel op de mobiele applicatie gebeurt door het invullen van een autorisatie code.',
            top_title_step_3: 'Gebruik Me',
            top_subtitle_step_3: 'Rond de installatie af door gebruik te maken van <i>Me</i>',
            title_step_4: 'Het is gelukt! Het profiel van de organisatie is gekoppeld aan <i>Me</i>.',
            subtitle_step_4: '',
            top_title_step_4: 'Gebruik Me',
            top_subtitle_step_4: 'Rond de installatie af door gebruik te maken van <i>Me</i>',
            title_step_5: 'Het is gelukt om een profiel aan te maken',
            subtitle_step_5:
                'Als u deel uit maakt van een organisatie, vraag de beheerder van uw organisatie om u toe te voegen als medewerker.',
        },
        labels: {
            mail: 'Persoonlijk E-mailadres',
            mail_confirmation: 'Herhaal persoonlijk E-mailadres',
            name: 'Voornaam',
            lastname: 'Achternaam',
            bank_confirmation: 'Herhaal IBAN-nummer',
            bank: 'IBAN-nummber',
            smartphone: 'Smartphone met camera',
            phone_number: 'Uw Telefoonnummer',
            email: 'Uw e-mailadres',
            organization_email: 'E-mailadres van uw organisatie',
            organization_iban: 'IBAN nummer van uw organisatie',
            room: 'Kamer van Koophandel nummer',
            vat: 'BTW-Nummer',
            employee_emails: 'E-mailadressen van uw kassa medewerkers (optioneel)',
            mobile_number: 'Vul uw mobiele telefoonnummer in',
            email_sent_title: 'Controleer uw e-mail',
            email_sent_description: 'We hebben een e-mail gestuurd naar',
            email_sent_description_end: 'Open de e-mail en volg de link om verder te gaan.',
        },
        buttons: {
            go_step_2: 'Ga verder naar stap 2',
            back: 'Vorige stap',
            next: 'Volgende stap',
            reload_qr: 'Herlaad de code.',
            login: 'Login',
            skip: 'Overslaan',
            skip_to_dashboard: 'Sla over en ga naar dashboard >',
            organization_add: 'Organisatie toevoegen',
            go_test_screen: 'Doe een test betaling!',
            go_to_dashboard: 'Ga naar uw dashboard',
            join: 'Aanmelden',
            select_all: 'Selecteer alles',
            deselect_all: 'Deselecteer alles',
        },
        step: {
            step_1: 'Stap 1',
            step_2: 'Stap 2',
            step_3: 'Stap 3',
            step_4: 'Stap 4',
            step_5: 'Stap 5',
            step_6: 'Stap 6',
            step_7: 'Stap 7',
        },
        download: {
            ios: 'Download Me voor iOS',
            android: 'Download Me voor Android',
            already_have_app: 'DE APP IS NU AAN HET DOWNLOADEN. / DE APP IS GEINSTALLEERD.',
            url_text: 'Download de app <i>Me</i> op uw mobiele telefoon via de link:',
            url_address: 'www.forus.io/DL',
            title: 'De app installeren',
            description:
                "De app is beschikbaar voor iOS en Android telefoons. Vul uw telefoonnummer in om een download link via SMS te ontvangen of ga op uw telefoon naar <a href='www.forus.io/DL' target='_blank'>www.forus.io/DL</a>",
            download_link: 'Verstuur sms',
            no_link_received_email:
                'Geen e-mailbericht ontvangen? Controleer het ingevulde e-mailadres of ga via uw telefoon naar',
            no_link_received_sms:
                'Geen SMS ontvangen? Controleer het ingevulde telefoonnummer of ga via uw telefoon naar',
            cannot_receive_sms: 'Kunt u geen SMS ontvangen? Ga op uw telefoon of tablet naar:',
            cannot_install_app: 'Op dit moment geen mogelijkheid om de app te installeren?',
        },
        filters: {
            labels: {
                organizations: 'Organisaties',
                tags: 'Labels',
            },
            options: {
                all_organizations: 'Alle organisaties',
                all_labels: 'Alle labels',
            },
        },
        qr_code: {
            title: 'Scan de QR-code om verder te gaan',
            description: [
                '1. Open de link',
                '2. Installeer de app',
                '3. Open de app en meld u aan',
                '4. Druk op QR om de scanner te openen',
                '5. Scan de QR-code die rechts wordt weergegeven',
            ].join('<br>'),
        },
        app_instruction: {
            step_1: 'Open <i>Me</i>',
            step_2: 'Ik heb al een profiel',
            step_3: 'Inloggen met Autorisatie code',
            no_app: 'Ik kan nu nog geen app gebruiken >',
            create_profile: 'Bevestigen',
        },
        no_app: {
            enter_email: 'U heeft de Me-app nodig om betalingen te ontvangen.',
            instructions:
                'Op dit moment niet de app installeren? Het is mogelijk om met uw e-mailadres een account aan te maken. U installeert de Me-app op een later moment zodat u betalingen kunt ontvangen.',
            continue_app: 'Ga toch verder met de app >',
        },
        app_header: {
            title: 'Vul de code in op het invoerveld',
            subtitle:
                'De code is te vinden in de mobiele applicatie, volg de bovenstaande stappen op om de code te kunnen aflezen.',
        },
        login: {
            title: 'Heeft u al een profiel aan gemaakt in <i>Me</i>?',
            description:
                'Waneer u al een profiel heeft aangemaakt, biedt de onderstaande knop de mogelijkheid om direct in te loggen op dit profiel.',
            qr_description: 'Scan deze QR-code met de app <i>Me</i> als u al een profiel heeft aangemaakt.',
        },
        open_pc: {
            title: 'Deze pagina is niet mobiel te benaderen.',
            description: 'Aanmelden voor een fonds is alleen mogelijk via onze website op een vaste computer.',
        },
        sms: {
            body: 'Download Me makkelijk via de link: https://www.forus.io/DL',
            title: 'Download <i>Me</i> op uw mobiele telefoon',
            description:
                'Vul uw telefoonnummer in het onderstaande invoerveld om een sms te ontvangen met de download link.',
            subdescription:
                'Krijgt u geen sms dan kunt u <i>Me</i> downloaden via de link <b>www.forus.io/DL</b> op uw mobiele telefoon.',
            sent: 'Een sms-bericht is verstuurd.',
            sent_description:
                'Heeft u geen bericht ontvangen? Download <i>Me</i> via de link <b>www.forus.io/DL</b> op uw mobiele telefoon.',
            button: {
                send: 'Versturen',
            },
            error: {
                try_later: 'Probeer later nog eens.',
            },
        },
        employee: {
            labels: {
                employee_add_header: 'Bevestig uitnodiging',
                employee_add_message:
                    "Wilt u medewerker met het e-mailadres <strong class='text-primary'>{{email}}</strong> uitnodigen? <br>Deze medewerker zal hier over een e-mail ontvangen.",
                accept: 'Bevestigen',
                cancel: 'Annuleer',
            },
        },
        funds: {
            title: 'Fondsen',
        },
    },
    sign_up_sponsor: {
        header: {
            main_header: 'Aanmelden als sponsor',
            go_back: 'Terug',
            title_step_1: 'Welkom',
            subtitle_step_1:
                'Via dit online formulier kunt u uw organisatie aanmelden als sponsor. De volledige aanmeldprocedure duurt ongeveer 15 minuten. ',
            title_step_2: 'Maak een account',
            title_step_3: 'Vestiging kiezen',
            subtitle_step_3: 'Kies een bestaande organisatie of voeg een nieuwe organisatie toe.',
            title_step_4: 'Organisatie aanmaken',
            subtitle_step_4:
                'Vul hieronder de gegevens van uw organisatie in. De gegevens worden gebruikt om uw aanmelding te beoordelen en om gebruik te kunnen maken van het systeem. De gegevens kunt u na aanmelding aanpassen in de persoonlijke aanbieders webomgeving.',
            title_step_5: 'Aanmelding voltooid',
            subtitle_step_5: 'Uw aanmelding is voltooid',
        },
        meapp_header: {
            title_step_1: 'Installeer Me',
            subtitle_step_1:
                'Om betalingen te ontvangen heeft u een app nodig. Een transactie doet u door een QR-code te scannen en een bedrag in te vullen.',
            title_step_2: 'Profiel aanmaken',
            subtitle_step_2:
                'Een persoonlijk profiel is nodig om betalingen te ontvangen. Later is het mogelijk om meerdere medewerkers toe te voegen.',
            title_step_3: 'Stel de app <i>Me</i> in op uw telefoon',
            subtitle_step_3:
                'U heeft zojuist een profiel aangemaakt, daarom kunt u klikken op: ‘Ik heb een profiel’. Het instellen van uw profiel op de mobiele applicatie gebeurt door het invullen van een autorisatie code.',
            top_title_step_3: 'Gebruik Me',
            top_subtitle_step_3: 'Rond de installatie af door gebruik te maken van <i>Me</i>',
            title_step_4: 'Het is gelukt! Het profiel van de organisatie is gekoppeld aan <i>Me</i>.',
            subtitle_step_4: '',
            top_title_step_4: 'Gebruik Me',
            top_subtitle_step_4: 'Rond de installatie af door gebruik te maken van <i>Me</i>',
            title_step_5: 'Het is gelukt om een profiel aan te maken',
            subtitle_step_5:
                'Als u deel uit maakt van een organisatie, vraag de beheerder van uw organisatie om u toe te voegen als medewerker.',
        },
        labels: {
            mail: 'Persoonlijk E-mailadres',
            mail_confirmation: 'Herhaal persoonlijk E-mailadres',
            name: 'Voornaam',
            lastname: 'Achternaam',
            bank_confirmation: 'Herhaal IBAN-nummer',
            bank: 'IBAN-nummber',
            smartphone: 'Smartphone met camera',
            phone_number: 'Uw Telefoonnummer',
            email: 'Uw e-mailadres',
            organization_email: 'E-mailadres van uw organisatie',
            organization_iban: 'IBAN nummer van uw organisatie',
            room: 'Kamer van Koophandel nummer',
            vat: 'BTW-Nummer',
            employee_emails: 'E-mailadressen van uw kassa medewerkers (optioneel)',
            mobile_number: 'Vul uw mobiele telefoonnummer in',
            email_sent_title: 'Controleer uw e-mail',
            email_sent_description: 'We hebben een e-mail gestuurd naar',
            email_sent_description_end: 'Open de e-mail en volg de link om verder te gaan.',
            terms: '',
        },
        buttons: {
            go_step_2: 'Ga verder naar stap 2',
            back: 'Vorige stap',
            next: 'Volgende stap',
            reload_qr: 'Herlaad de code.',
            login: 'Login',
            skip: 'Overslaan',
            skip_to_dashboard: 'Sla over en ga naar dashboard >',
            organization_add: 'Organisatie toevoegen',
            go_test_screen: 'Doe een test betaling!',
            go_to_dashboard: 'Ga naar uw dashboard',
        },
        step: {
            step_1: 'Stap 1',
            step_2: 'Stap 2',
            step_3: 'Stap 3',
            step_4: 'Stap 4',
            step_5: 'Stap 5',
            step_6: 'Stap 6',
            step_7: 'Stap 7',
        },
        download: {
            ios: 'Download Me voor iOS',
            android: 'Download Me voor Android',
            already_have_app: 'DE APP IS NU AAN HET DOWNLOADEN. / DE APP IS GEINSTALLEERD.',
            url_text: 'Download de app <i>Me</i> op uw mobiele telefoon via de link:',
            url_address: 'www.forus.io/DL',
            title: 'De app installeren',
            description:
                "De app is beschikbaar voor iOS en Android telefoons. Vul uw telefoonnummer in om een download link via SMS te ontvangen of ga op uw telefoon naar <a href='www.forus.io/DL' target='_blank'>www.forus.io/DL</a>",
            download_link: 'Verstuur download link',
            no_link_received: 'Heeft u geen link ontvangen? Ga dan op uw telefoon naar',
        },
        qr_code: {
            title: 'Scan de QR-code om verder te gaan',
            description:
                "Maak in de app een persoonlijk profiel aan. Scan vervolgens de QR-code die naast deze tekst staat met de 'QR' scanner in de app.",
        },
        app_instruction: {
            step_1: 'Open <i>Me</i>',
            step_2: 'Ik heb al een profiel',
            step_3: 'Inloggen met Autorisatie code',
            no_app: 'Ik kan nu nog geen app gebruiken >',
            create_profile: 'Bevestigen',
        },
        no_app: {
            enter_email: 'Vul uw e-mail adres in om verder te gaan',
            instructions:
                'Als u nu nog niet in staat bent om verder te gaan met de app. Is het ook mogelijk om met uw e-mail adres verder te gaan en later in te loggen op de app. Het is echter handiger om direct met de app verder te gaan.',
            continue_app: 'Ga toch verder met de app >',
            to_app: 'Ik wil inloggen met de me app >',
        },
        app: {
            title: 'Login met de Me-app',
            description_top: ['Scan de QR-code aan de rechterzijde met de QR-scanner in de Me-app.'].join('\n'),
            description_bottom: [
                'De Me-app wordt gebruikt om makkelijk en veilig in te loggen, betalingen te doen en tegoeden te beheren',
            ].join('\n'),
            no_app: 'Ik wil inloggen met mijn e-mailadres >',
        },
        app_header: {
            title: 'Vul de code in op het invoerveld',
            subtitle:
                'De code is te vinden in de mobiele applicatie, volg de bovenstaande stappen op om de code te kunnen aflezen.',
        },
        login: {
            title: 'Heeft u al een profiel aan gemaakt in <i>Me</i>?',
            description:
                'Waneer u al een profiel heeft aangemaakt, biedt de onderstaande knop de mogelijkheid om direct in te loggen op dit profiel.',
            qr_description: 'Scan deze QR-code met de app <i>Me</i> als u al een profiel heeft aangemaakt.',
        },
        open_pc: {
            title: 'Deze pagina is niet mobiel te benaderen.',
            description: 'Aanmelden voor een fonds is alleen mogelijk via onze website op een vaste computer.',
        },
    },
    sign_up_validator: {
        header: {
            main_header: 'Aanmelden als beoordelaar',
            go_back: 'Terug',
            title_step_1: 'Welkom',
            subtitle_step_1:
                'Via dit online formulier kunt u uw organisatie aanmelden als beoordelaar. De volledige aanmeldprocedure duurt ongeveer 5 minuten. ',
            title_step_2: 'Hoe werkt het?',
            subtitle_step_2:
                'Als beoordelaar gaat u controleren of aanvragers aan de voorwaarden voldoen die worden gesteld door de sponsor. ',
            title_step_3: 'Maak een account',
            subtitle_step_3: 'Vul uw e-mail adres in om verder te gaan',
            title_step_4: 'Vestiging kiezen',
            subtitle_step_4: 'Kies een bestaande organisatie of voeg een nieuwe organisatie toe.',
            title_step_5: 'Organisatie aanmaken',
            subtitle_step_5:
                'Om deel te kunnen nemen gaat u een organisatie aanmaken. Vul hieronder de gegevens van uw organisatie in. Na aanmelding ontvangt u de betalingen automatisch op uw rekening, hier hoeft u verder niets voor te doen.',
            title_step_6: 'Aanmelding voltooid',
            subtitle_step_6: 'Uw aanmelding is voltooid',
        },
        meapp_header: {
            title_step_1: 'Installeer Me',
            subtitle_step_1:
                'Om betalingen te ontvangen heeft u een app nodig. Een transactie doet u door een QR-code te scannen en een bedrag in te vullen.',
            title_step_2: 'Profiel aanmaken',
            subtitle_step_2:
                'Een persoonlijk profiel is nodig om betalingen te ontvangen. Later is het mogelijk om meerdere medewerkers toe te voegen.',
            title_step_3: 'Stel de app <i>Me</i> in op uw telefoon',
            subtitle_step_3:
                'U heeft zojuist een profiel aangemaakt, daarom kunt u klikken op: ‘Ik heb een profiel’. Het instellen van uw profiel op de mobiele applicatie gebeurt door het invullen van een autorisatie code.',
            top_title_step_3: 'Gebruik Me',
            top_subtitle_step_3: 'Rond de installatie af door gebruik te maken van <i>Me</i>',
            title_step_4: 'Het is gelukt! Het profiel van de organisatie is gekoppeld aan <i>Me</i>.',
            subtitle_step_4: '',
            top_title_step_4: 'Gebruik Me',
            top_subtitle_step_4: 'Rond de installatie af door gebruik te maken van <i>Me</i>',
            title_step_5: 'Het is gelukt om een profiel aan te maken',
            subtitle_step_5:
                'Als u deel uit maakt van een organisatie, vraag de beheerder van uw organisatie om u toe te voegen als medewerker.',
        },
        labels: {
            mail: 'Persoonlijk E-mailadres',
            mail_confirmation: 'Herhaal persoonlijk E-mailadres',
            name: 'Voornaam',
            lastname: 'Achternaam',
            bank_confirmation: 'Herhaal IBAN-nummer',
            bank: 'IBAN-nummber',
            smartphone: 'Smartphone met camera',
            phone_number: 'Uw Telefoonnummer',
            email: 'Uw e-mailadres',
            organization_email: 'E-mailadres van uw organisatie',
            organization_iban: 'IBAN nummer van uw organisatie',
            room: 'Kamer van Koophandel nummer',
            vat: 'BTW-Nummer',
            employee_emails: 'E-mailadressen van uw kassa medewerkers (optioneel)',
            mobile_number: 'Vul uw mobiele telefoonnummer in',
            email_sent_title: 'Controleer uw e-mail',
            email_sent_description: 'We hebben een e-mail gestuurd naar',
            email_sent_description_end: 'Open de e-mail en volg de link om verder te gaan.',
            terms: '',
        },
        buttons: {
            go_step_2: 'Ga verder naar stap 2',
            back: 'Vorige stap',
            next: 'Volgende stap',
            reload_qr: 'Herlaad de code.',
            login: 'Login',
            skip: 'Overslaan',
            skip_to_dashboard: 'Sla over en ga naar dashboard >',
            organization_add: 'Organisatie toevoegen',
            go_test_screen: 'Doe een test betaling!',
            go_to_dashboard: 'Ga naar uw dashboard',
        },
        step: {
            step_1: 'Stap 1',
            step_2: 'Stap 2',
            step_3: 'Stap 3',
            step_4: 'Stap 4',
            step_5: 'Stap 5',
            step_6: 'Stap 6',
            step_7: 'Stap 7',
        },
        download: {
            ios: 'Download Me voor iOS',
            android: 'Download Me voor Android',
            already_have_app: 'DE APP IS NU AAN HET DOWNLOADEN. / DE APP IS GEINSTALLEERD.',
            url_text: 'Download de app <i>Me</i> op uw mobiele telefoon via de link:',
            url_address: 'www.forus.io/DL',
            title: 'De app installeren',
            description:
                "De app is beschikbaar voor iOS en Android telefoons. Vul uw telefoonnummer in om een download link via SMS te ontvangen of ga op uw telefoon naar <a href='www.forus.io/DL' target='_blank'>www.forus.io/DL</a>",
            download_link: 'Verstuur download link',
            no_link_received: 'Heeft u geen link ontvangen? Ga dan op uw telefoon naar',
        },
        qr_code: {
            title: 'Scan de QR-code om verder te gaan',
            description:
                "Maak in de app een persoonlijk profiel aan. Scan vervolgens de QR-code die naast deze tekst staat met de 'QR' scanner in de app.",
        },
        app_instruction: {
            step_1: 'Open <i>Me</i>',
            step_2: 'Ik heb al een profiel',
            step_3: 'Inloggen met Autorisatie code',
            no_app: 'Ik kan nu nog geen app gebruiken >',
            create_profile: 'Bevestigen',
        },
        no_app: {
            enter_email: 'Vul uw e-mailadres in om verder te gaan',
            instructions:
                'Als u nu nog niet in staat bent om verder te gaan met de app. Is het ook mogelijk om met uw e-mailadres verder te gaan en later in te loggen op de app. Het is echter handiger om direct met de app verder te gaan.',
            continue_app: 'Ga toch verder met de app >',
            to_app: 'Ik wil inloggen met de me app >',
        },
        app: {
            title: 'Login met de Me-app',
            description_top: ['Scan de QR-code aan de rechterzijde met de QR-scanner in de Me-app.'].join('\n'),
            description_bottom: [
                'De Me-app wordt gebruikt om makkelijk en veilig in te loggen, betalingen te doen en tegoeden te beheren',
            ].join('\n'),
            no_app: 'Ik wil inloggen met mijn e-mailadres >',
        },
        app_header: {
            title: 'Vul de code in op het invoerveld',
            subtitle:
                'De code is te vinden in de mobiele applicatie, volg de bovenstaande stappen op om de code te kunnen aflezen.',
        },
        login: {
            title: 'Heeft u al een profiel aan gemaakt in <i>Me</i>?',
            description:
                'Waneer u al een profiel heeft aangemaakt, biedt de onderstaande knop de mogelijkheid om direct in te loggen op dit profiel.',
            qr_description: 'Scan deze QR-code met de app <i>Me</i> als u al een profiel heeft aangemaakt.',
        },
        open_pc: {
            title: 'Deze pagina is niet mobiel te benaderen.',
            description: 'Aanmelden voor een fonds is alleen mogelijk via onze website op een vaste computer.',
        },
    },

    organization_employees: {
        labels: {
            email: 'E-mailadres',
            identity_provider_management: 'Accountbeheer',
            branch_name_id: 'Vestigingnaam & ID',
            branch_number: 'Vestigingsnummer',
            roles: 'Rollen',
            actions: 'Actie',
            auth_2fa: '2FA',
            owner: 'Eigenaar',
            created_at: 'Aangemaakt op',
            last_activity: 'Laatste handeling',
        },
        tooltips: {
            email: 'Het e-mailadres van de medewerker.',
            identity_provider_management:
                'Geeft aan of het account via Microsoft Entra wordt beheerd en wat de provisioningstatus is.',
            branch_name_id:
                'Een naam en een unieke ID die door de organisatie aan een vestiging wordt toegewezen voor interne administratieve doeleinden.',
            branch_number: 'Uniek 12-cijferig nummer toegekend door de KvK. Verschilt van het KVK-nummer.',
            auth_2fa: 'De status of tweefactorauthenticatie is ingesteld (Ja/Nee).',
            created_at: 'Aangemaakt op',
            last_activity: 'Laatste handeling',
        },
        management: {
            entra: 'Microsoft Entra',
            manual: 'Handmatig',
            active: 'Actief',
            disabled: 'Uitgeschakeld',
            deleted: 'Verwijderd uit provisioning',
            edit_info:
                'Het e-mailadres en de accountstatus worden beheerd via Microsoft Entra. Rollen en een eventuele vestiging kunt u hier aanpassen. Verwijderen gebeurt via provisioning.',
        },
        buttons: {
            adjust: 'Aanpassen',
            delete: 'Verwijderen',
            add: 'Toevoegen',
            security: 'Beveiliging',
            transfer_ownership: 'Overdragen',
            export: 'Exporteren',
        },
    },

    implementation_funds: {
        labels: {
            name: 'Naam',
            implementation: 'Implementatie',
            state: 'Status',
        },
        tooltips: {
            name: 'Naam van de gekoppelde regeling.',
            implementation: 'Gekoppelde implementatie/webshop.',
            state: 'Status van de regeling op de webshop.',
        },
    },

    reservation_create: {
        tooltips: {
            product: [
                'Kies het aanbod waarvoor u de reservering wilt aanmaken. Staat uw aanbod er niet tussen? Dit kan de volgende redenen hebben:',
                '- De klant heeft geen tegoed meer',
                '- Uw aanbod is inactief',
            ].join('\n'),
        },
    },

    validation_request: {
        buttons: {
            accept: 'Accepteren',
            refuse: 'Weigeren',
        },
        labels: {
            bsn: 'BSN',
        },
    },

    validation: {
        email_confirmation: 'Email verkeerde bevestiging',
        iban_confirmation: 'IBAN verkeerde bevestiging',
    },

    validation_requests: {
        labels: {
            id: 'ID',
            requests: 'Openstaande aanvragen ({{ count }})',
            bsn: 'BSN: ',
            type: 'Gegeven',
            requester_email: 'Aanvrager',
            value: 'Waarde',
            date: 'Datum, tijd',
            results: '{{ count }} resultaten',
            state: 'Status',
            records: 'Gegevens',
            actions: 'Acties',
            search: 'Zoeken',
            assigned_to: 'Toegewezen aan',
            from: 'Vanaf',
            to: 'Tot',
            pending_since: 'In behandeling sinds',
            lead_time: 'Doorlooptijd',
            accepted_at: 'Geaccepteerd op',
            declined_at: 'Geweigerd op',
            api_value: 'API Persoonsgegeven',
            first_name: 'Naam',
            last_name: 'Voornamen',
            gender: 'Geslachtsaanduiding',
            nationality: 'Nationaliteit',
            age: 'Leeftijd',
            birth_date: 'Geboortedatum',
            birth_place: 'Geboorteplaats',
            address: 'Verblijfsplaats',
            disregarded_at: 'Buiten behandeling gesteld op',
            created_at: 'Binnengekomen op',
            fund_name: 'Fonds',
            email: 'E-mail van aanvrager',
            empty_table: 'Geen aanvragen gevonden',
            note_title: 'Reden van weigeren',
            assignee_email: 'Toegewezen aan',
            assignee_state: 'Toegewezen staat',
            assigned_to_employee: 'Beoordelaar',
            source: 'Bron',
            records_has_clarifications: 'Openstaande aanvullingen',
            has_files: 'Bijlagen',
            has_clarifications: 'Aanvulverzoek',
            group_title: 'Groep',
            yes: 'Ja',
            no_group: 'Overige gegevens',
            warning: 'Melding',
            expire_at: 'Verloopt op',
        },
        tooltips: {
            id: 'Uniek ID van de aanvraag.',
            requester_email: 'E-mailadres en BSN van aanvrager.',
            fund_name: 'Regeling waarvoor is aangevraagd.',
            created_at: 'Datum en tijdstip van binnenkomst.',
            assignee_email: 'Medewerker gekoppeld aan aanvraag.',
            state: 'Status van de aanvraag.',
            type: 'Type gegeven (bijv. aantal kinderen).',
            value: 'Opgegeven waarde door inwoner.',
            date: 'Datum en tijdstip van indiening.',
            source: 'Bron',
            has_files: 'Zijn er documenten geüpload',
            has_clarifications: 'Is er extra informatie opgevraagd',
            group_title: 'Groepen',
            edited: 'Dit gegeven is aangepast.',
        },
        tabs: {
            all: 'Alles',
            pending: 'Beoordelaar nodig',
            assigned: 'In behandeling',
            resolved: 'Afgehandeld',
            expired: 'Verlopen',
        },
        person: {
            relations: {
                parents: 'Ouder {{ index }}',
                partners: 'Partner',
                children: 'Kinderen {{ index }}',
            },
        },
        status: {
            hold: 'Wachten',
            pending: 'Wachtend',
            declined: 'Geweigerd',
            approved: 'Geaccepteerd',
            disregarded: 'Niet beoordeeld',
        },
        buttons: {
            show: 'Bekijk persoonsgegevens',
            accept_all: 'Accepteren',
            decline_all: 'Weigeren',
            accept: 'Valideren',
            decline: 'Weigeren',
            disregard: 'Niet behandelen',
            disregard_undo: 'Opnieuw beoordelen',
            disregard_undo_disabled_replaced: 'Request already replaced',
            clear_filter: 'Wis filter',
            export_csv: 'Exporteer als .CSV',
            export_xls: 'Exporteer als .XLS',
            view: 'Bekijk',
            add_partner_bsn: 'Voeg partner bsn toe',
            assign_to_me: 'Zelf beoordelen',
            assign: 'Toewijzen aan collega',
            resign: 'Meld af',
            uncollapse: 'Alles uitklappen',
            collapse: 'Alles inklappen',
            approve_missing_records: 'Ontbrekende gegevens goedkeuren',
        },
        header: {
            title: 'Aanvragen',
        },
        sources: {
            brp: 'BRP',
            form: 'E-formulier',
        },
        clarification_states: {
            pending: 'Wachten',
            answered: 'Beantwoord',
            closed: 'Gesloten',
        },
        states: {
            expired: 'Verlopen',
            clarification_requested: 'Extra info nodig',
            assigned: 'In behandeling',
            waiting_assign: 'Beoordelaar nodig',
        },
        missed_records: {
            labels: {
                warning: {
                    title: 'Belangrijke gegevens ontbreken',
                    description: [
                        'Controleer de aanvraag en vul de gegevens aan om een toekenning te doen.\n',
                        'Let op: mist er een geboortedatum, vul dan ook de leeftijdsgroepen en gezinsleden in.',
                    ].join(''),
                    person: 'Persoonlijke informatie',
                    family: 'Gezinsleden',
                    partner: 'Partner',
                    children: 'Kinderen',
                    children_count: 'Aantal kinderen',
                },
                info: {
                    title: 'Informatieve gegevens ontbreken',
                    description: 'Controleer de aanvraag en vul de ontbrekende gegevens aan als dat nodig is.',
                    person: 'Persoonlijke informatie',
                    family: 'Gezinsleden',
                    partner: 'Partner',
                    children: 'Kinderen',
                    children_count: 'Aantal kinderen',
                },
            },
            person: {
                first_name: 'Voornaam',
                last_name: 'Achternaam',
                gender: 'Geslachtsaanduiding',
                birth_date: 'Geboortedatum',
                postal_code: 'Postcode',
            },
            partner: {
                bsn: 'Vul ook het BSN van de partner in.',
                first_name: 'Voornaam',
                last_name: 'Achternaam',
                gender: 'Geslachtsaanduiding',
                birth_date: 'Geboortedatum',
                address:
                    'Het adres van de partner ontbreekt. Controleer of de aanvrager een partner heeft en voeg de juiste gegevens toe.',
            },
            children: {
                bsn: 'Vul ook het BSN van de kind in.',
                address:
                    'Het adres van één of meerdere kinderen ontbreekt. Controleer of de aanvrager kinderen heeft en voeg de juiste gegevens toe.',
            },
            child: {
                first_name: 'Voornaam van kind {{ number }}.',
                last_name: 'Achternaam van kind {{ number }}.',
                gender: 'Geslachtsaanduiding van kind {{ number }}.',
                birth_date: 'Geboortedatum van kind {{ number }}.',
            },
        },
    },

    // EDIT VALIDATORS
    validators_edit: {
        labels: {
            mail: 'E-mail',
        },
        buttons: {
            cancel: 'Annuleren',
            confirm: 'Bevestigen',
        },
    },

    validation_request_details: {
        household: {
            review: 'Aanvraag beoordelen',
            title: 'Aanvraag voor het huishouden',
            description:
                'Bij goedkeuring worden de gegevens van elk huishoudlid opgeslagen bij Personen, ' +
                'ook als dat huishoudlid geen tegoed krijgt.',
            loading: 'Gegevens, tegoeden en passen laden',
            history: 'Toegekende tegoeden en passen per huishoudlid',
            role: 'Rol',
            name: 'Naam',
            profile: 'Profiel',
            eligible_funds: 'Fondsen bij goedkeuring',
            awarded_funds: 'Fondsen met tegoed',
            passes: 'Nieuwe passen',
            passes_title: 'Passen',
            one_pass: '1 pas',
            pass_total: '{{ number }} passen',
            shared: 'De nieuwe passen van de andere huishoudleden worden gedeeld met de aanvrager.',
            print_requested: 'Afdrukken aangevraagd',
            print_skipped: 'Afdrukken niet aangevraagd',
            printing: 'Afdrukken en bezorgen',
            pass_count: 'Aantal nieuwe passen',
            recipient: 'Ontvanger (aanvrager)',
            address: 'Bezorgadres',
            request_print: 'Afdrukken aanvragen voor alle nieuwe passen',
            print_hint:
                'Na goedkeuring van de aanvraag kunnen medewerkers de printopdrachten voorbereiden. ' +
                'De printopdrachten moeten apart worden goedgekeurd voordat ze worden verstuurd.',
            close: 'Sluiten',
            approve: 'Goedkeuren',
            applicant: 'Aanvrager',
            partner: 'Partner',
            child: 'Kind {{ number }}',
            new_profile: 'Nieuw profiel',
            changes: 'Wijzigingen ({{ number }})',
            unchanged: 'Geen wijzigingen',
            one_record: '1 veld',
            records: '{{ number }} velden',
            funds_title: 'Fondsen',
            eligible_count: 'Komt in aanmerking voor {{ awarded }} van {{ total }}',
            awarded_count: 'Tegoed toegekend uit {{ awarded }} van {{ total }}',
            funds: '{{ awarded }} van {{ total }}',
            fund: 'Fonds',
            reference: 'Peildatum',
            fund_status: 'Status',
            details: 'Details',
            total_value: 'Totale waarde',
            one_voucher: '1 tegoed',
            vouchers: '{{ quantity }} tegoeden',
            voucher: 'Tegoed',
            quantity: 'Aantal',
            unit_amount: 'Bedrag per tegoed',
            total: 'Totaal',
            expiry: 'Geldig t/m',
            main: 'Budgettegoed',
            separate: 'Apart tegoed',
            status: {
                eligible: 'Komt in aanmerking',
                created: 'Toegekend',
                skipped: 'Geen nieuw tegoed',
            },
            reasons: {
                existing_voucher: 'Deze persoon heeft al een geldig tegoed uit dit fonds.',
                cannot_receive: 'Deze persoon kan op dit moment geen tegoeden ontvangen.',
                unmet_criteria: 'Voldoet niet aan de voorwaarden',
                no_matching_formula: 'Geen van de rekenregels van dit fonds is van toepassing.',
                no_units: 'De toepasselijke rekenregels leveren geen tegoeden op.',
            },
        },
        profile_copy_preview: {
            title: 'Wijzigingen bij Personen',
            loading: 'Wijzigingen bij Personen laden',
            estimate:
                'Verwachte wijzigingen. De persoonsgegevens worden bij goedkeuring opnieuw ' +
                'gecontroleerd. Lege aanvraagvelden laten bestaande persoonsgegevens ongewijzigd.',
            new_profile: 'Bij goedkeuring wordt een persoon toegevoegd aan Personen.',
            disabled: 'De aanvraaggegevens worden niet overgenomen bij Personen.',
            empty: 'Er zijn geen ondersteunde aanvraagvelden beschikbaar om over te nemen.',
            columns: {
                field: 'Veld',
                current: 'Huidige waarde bij Personen',
                value: 'Waarde uit de aanvraag',
                action: 'Actie',
            },
            tooltips: {
                field: 'Het veld bij Personen waarin aanvraaggegevens kunnen worden overgenomen.',
                current: 'De opgeslagen waarde bij Personen waarmee de wijziging wordt bepaald.',
                value: 'De waarde uit de aanvraag die klaarstaat om bij Personen over te nemen.',
                action: 'De verwachte wijziging bij goedkeuring van de aanvraag.',
            },
            actions: {
                add: 'Toevoegen',
                update: 'Bijwerken',
                unchanged: 'Ongewijzigd',
                not_copied: 'Niet overgenomen',
                clear: 'Wissen',
            },
        },
        labels: {
            copy_to_profile: 'Aanvraaggegevens overnemen bij Personen',
            clarification_requests: 'Aanvullingsverzoeken ({{ count }})',
            history: 'Geschiedenis ({{ count }})',
            files: 'Bestanden ({{ count }})',
            old_value: 'Oude waarde',
            new_value: 'Nieuwe waarde',
            employee: 'Medewerker',
            date_changed: 'Datum gewijzigd',
        },
        tooltips: {
            old_value: 'De oude waarde van de eigenschap die door de medewerker is aangepast.',
            new_value: 'De nieuwe waarde van de eigenschap die aan de aanvraag is toegevoegd.',
            employee: 'Het e-mailadres van de medewerker die de eigenschap heeft aangepast.',
            date_changed: 'De datum en het tijdstip dat de eigenschap is gewijzigd.',
        },
    },

    // DIRECTIVES

    notes: {
        header: {
            title: 'Notities',
        },
        labels: {
            id: 'ID',
            created_at: 'Aangemaakt op',
            created_by: 'Aangemaakt door',
            note: 'Notitie',
            actions: 'Acties',
        },
        tooltips: {
            id: 'Uniek ID van de notitie.',
            created_at: 'Tijdstip van creatie.',
            created_by: 'Medewerker die notitie heeft gemaakt.',
            note: 'Inhoud van de notitie.',
        },
        buttons: {
            add_new: 'Nieuwe aanmaken',
        },
    },

    // CSV UPLOADER
    csv_upload: {
        buttons: {
            upload: 'Upload',
            close: 'Sluiten',
        },
        labels: {
            swipe: 'Sleep hier het *.CSV of *.TXT bestand',
            upload: 'Upload .csv bestand',
            done: 'Klaar',
        },
        tooltips: {
            funds: [
                'Selecteer het fonds waarvoor het tegoed wordt aangemaakt. ',
                'De regels die op dit fonds van toepassing zijn, worden automatisch overgenomen voor de tegoeden. ',
                'Hierdoor kan bijvoorbeeld worden bepaald bij welke aanbieders een tegoed kan worden besteed.',
            ].join(''),
            type: [
                '<p>Selecteer het type tegoeden. Er zijn twee opties:</p>',
                '<ul>',
                '<li><strong>Budget</strong>: Een bedrag dat onder specifieke voorwaarden kan worden besteed.</li>',
                '<li><strong>Product</strong>: Een tegoed voor een specifiek product of dienst.</li>',
                '</ul>',
            ].join(''),
        },
    },

    // No translations needed

    fund_card_provider_finances: {
        status: {
            hold: 'Wachten',
        },
        labels: {
            provider_name: 'Aanbieder',
            price: 'Bedrag',
            product_name: 'Aanbod naam',
            date: 'Datum',
            status: 'Status',
        },
        tooltips: {
            provider_name: 'Naam van de aanbieder.',
            price: 'De waarde van de transactie.',
            product_name: 'Het naam van het aanbod van de aanbieder.',
            date: 'De datum en het tijdstip van de transactie.',
            status: 'De status van de transactie.',
        },
    },

    // FUND INFO SPONSOR = fund-show/implementation-view/organization-funds
    fund_card_sponsor: {
        buttons: {
            close: 'Sluit',
            pause: 'Pauze',
            delete: 'Verwijderen',
            edit: 'Bewerken',
            view: 'Bekijken',
            security: 'Beveiliging',
            criteria: 'Voorwaarden',
        },
        status: {
            active: 'Actief',
            paused: 'Gepauzeerd',
            closed: 'Gestopt',
        },
        labels: {
            employees: 'medewerkers',
            your_employees: 'Uw medewerkers',
            providers: 'Aanbieders',
            applicants: 'Aanvragers',
        },
        confirm_delete: {
            title: 'Weet u zeker dat u dit fonds wilt verwijderen?',
            description: 'Het verwijderen van een fonds is definitief. U kunt dit niet ongedaan maken.',
        },
    },

    // No translations needed
    // No translations needed
    // No translations needed
    modal_funds_add: {
        header: {
            title: 'Budget toevoegen aan fonds',
        },
        buttons: {
            close: 'Sluiten',
        },
        labels: {
            payment: 'Maak het bedrag over naar: ',
            account: 'NL83 BUNQ 3456 3344 32',
            addcode: 'voeg code  ',
            description: '  toe aan de beschrijving',
            copy: 'Kopieer naar klembord',
        },
    },

    modal_fund_request_assign: {
        header: {
            title: 'Toewijzen',
        },
        buttons: {
            close: 'Sluiten',
        },
        label: {
            employees: 'Kies een medewerker',
        },
    },

    modal_pdf_preview: {
        header: {
            title: 'PDF-voorbeeld',
        },
    },

    modal_image_preview: {
        title: 'Afbeelding-voorbeeld',
        alt_text: '',
        buttons: {
            close: 'Sluiten',
        },
    },

    photo_selector: {
        labels: {
            image: 'Afbeelding',
        },
        buttons: {
            change: 'Upload',
        },
    },

    prevalidated_table: {
        header: {
            title: 'Klaarzetten',
        },
        labels: {
            code: 'Code',
            fund: 'Fonds',
            employee: 'Medewerker',
            search: 'Zoeken',
            exported: 'Geëxporteerd',
            active: 'Geactiveerd',
            from: 'Van',
            to: 'Tot',
            filter: 'Filter',
            actions: 'Opties',
        },
        tooltips: {
            code: 'Activatiecode die gebruikt kan worden door de inwoner.',
            fund: 'Naam van de regeling waarvoor de gegevens zijn klaargezet.',
            employee: 'Het e-mailadres van de medewerker die de gegevens heeft klaargezet.',
            records: 'Gegevens die zijn klaargezet om voor de inwoner te laten activeren.',
            exported: 'Zijn de gegevens geëxporteerd door de medewerker vanuit de beheeromgeving (Ja/Nee).',
            active: 'Is de activatiecode of zijn de gegevens gebruikt door de inwoner (Ja/Nee).',
        },
        buttons: {
            export_selected: 'Exporteer selectie',
            export_csv: 'Exporteer als .CSV',
            export_xls: 'Exporteer als .XLS',
            add_new: 'Exporteer als .XLS',
        },
    },

    // No translations needed
    // No translations needed

    paginator_loader: {
        buttons: {
            load: 'Laad meer activatie codes',
        },
        labels: {
            from: 'Van',
        },
    },

    paginator: {
        buttons: {
            first: 'Eerste',
            last: 'Laatste',
            wcag_page: 'Pagina',
        },
        labels: {
            from: 'Van',
            per_page: 'Aantal per pagina',
        },
    },

    topnavbar: {
        items: {
            funds: 'Fondsen',
            products: 'Aanbod',
            identity: 'Profiel',
        },
        buttons: {
            activate: 'Activatiecode',
            login: 'Login',
            voucher: 'Mijn tegoeden',
            records: 'Mijn persoonsgegevens',
            authorize: 'Autoriseer apparaat',
            logout: 'Uitloggen',
            products: 'Aanbod',
            funds: 'Fondsen',
        },
    },
    popup_auth: {
        header: {
            title: 'Inloggen op het dashboard',
            subtitle:
                '<span>Scan de QR-code met de</span> <strong><u>Me-app</u></strong><span> of log in met uw e-mailadres</span>',
        },
        notifications: {
            confirmation: 'Het is gelukt!',
            email_sent_description:
                'We hebben een e-mail gestuurd naar <strong class="text-primary">{{email}}</strong>.<br/>Open de e-mail en volg de link om verder te gaan.',
            link_website:
                'Er is een e-mail naar uw inbox gestuurd. In de e-mail vindt u een link waarmee u kunt inloggen op deze website.',
            invalid: 'De activatiecode is ongeldig of al gebruikt',
            voucher_email: 'Het is gelukt, de e-mail is verstuurd',
        },
        buttons: {
            qrcode: 'Log in via de Me-app',
            mail: 'Log in via e-mail',
            submit: 'VERSTUREN',
            cancel: 'ANNULEREN',
            confirm: 'VOLGENDE',
            close: 'SLUITEN',
        },
        labels: {
            timelimit: 'De link verloopt in 24 uur, gebruik de link dus binnenkort.',
            email_sent_title: 'Controleer uw e-mail',
            mail_sent: 'Een e-mail is onderweg!',
            scancode: 'Scan deze QR-Code met een ander apparaat waar u al op aangemeld bent',
            mobilecode: 'Vul de toegangscode van de Me-app in',
            mail: 'Dit scherm is alleen bedoeld voor inwoners die een brief van de gemeente hebben ontvangen met daarin een activatiecode en deze nog niet hebben gebruikt.',
            link: 'Vul uw e-mail adres in om een link te ontvangen waarmee u kunt inloggen',
            code: 'Vul de activatiecode in die u per brief heeft ontvangen',
            voucher_email: 'Verstuur het tegoed per e-mail',
        },
        input: {
            mail: 'Vul uw e-mail adres in',
            code: 'Activatiecode',
            mailing: 'E-mail',
        },
        pin_code: {
            confirmation: {
                title: 'Is de mobiele app gekoppeld aan uw persoonlijk e-mailadres?',
                description:
                    'Ga naar het tabblad Profiel in de app. Ziet u hier uw e-mailadres staan? Dan is de app succesvol gekoppeld. Als u het tabblad Profiel niet ziet staan, probeer het dan nog opnieuw.',
                buttons: {
                    try_again: 'Opnieuw proberen',
                    confirm: 'Volgende',
                },
            },
        },
    },
    product_category_type: {
        products: 'PRODUCTEN',
        services: 'DIENSTEN OF ACTIVITEITEN',
    },

    lorem_ipsum:
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam pulvinar dictum leo, sed congue purus scelerisque ut.',

    modal: {
        buttons: {
            cancel: 'Annuleren',
            confirm: 'Bevestigen',
            close: 'Sluiten',
        },
    },

    roles: {
        tooltip: {
            admin: 'Alle functionaliteiten',
            validation: 'Aanvragers toevoegen (inwoners toevoegen via CSV bestand)',
            operation_officer: 'Verrichten van betalingen via Me app (voor aanbieders)',
            finance: 'Overzicht van statistieken, transacties en het financieel dashboard',
            policy_officer: 'Aanbieders goedkeuren en instellingen van het fonds aanpassen',
            implementation_manager: 'Implementatie manager',
            implementation_cms_manager: 'Implementatie CMS manager',
        },
    },

    tooltip: {
        product: {
            limit: 'Vul hier in hoeveel stuks u nog kunt verkopen. Als u dit opslaat, past het systeem de voorraad automatisch aan op basis van wat er al is verkocht en wat er nog over is. Rekensom: Aantal op voorraad = Verkocht + Nog te koop.',
        },
    },

    search: 'Zoeken',

    open_in_me: {
        app_header: {
            title: 'Stap 3: Vul de code in',
            subtitle: 'Vul de 6 cijfers die in uw app verschijnen hieronder in',
        },
        app_instruction: {
            step_1: 'Open <i>Me</i>',
            step_2: 'Kies koppelen',
            step_3: 'Inloggen met Autorisatie code',
        },
        authorize: {
            close: 'Annuleren',
            submit: 'Koppel de app',
        },
    },
    notification_preferences: {
        title_preferences: 'Notificatievoorkeuren',
        title_email_preferences: 'E-mail notificaties',
        title_push_preferences: 'Push notificaties',
        subscribe_desc:
            'Met dit e-mailadres "{{email}}" bent u momenteel voor alle e-mail notificaties uitgeschreven. Wanneer u e-mail notificaties wilt ontvangen, kunt u dit hieronder per notificatie instellen.',
        unsubscribe: 'Uitschrijven voor alle e-mail notificaties',
        unsubscribe_desc: 'Ik wil me uitschrijven van alle e-mail notificaties.',
        unsubscribe_button: 'Uitschrijven',
        subscribe: 'Ja, ik wil e-mail notificaties ontvangen.',
        errors: {
            not_found: 'Deze token is ongeldig',
            expired: 'Deze token is verlopen',
            'not-pending': 'De notificatievoorkeuren zijn al aangepast via deze link',
        },
        types: {
            digest: {
                daily_sponsor: {
                    title: 'Dagelijkse samenvatting over aanbieders',
                    description:
                        'Een bericht met nieuwe aanmeldingen van aanbieders, nieuwe producten die zijn geplaatst of nog goedgekeurd moeten worden en chatberichten van aanbieders.',
                },
                daily_provider_funds: {
                    title: 'Dagelijkse samenvatting omtrent uw aanmeldingen bij fondsen',
                    description: 'Een dagelijkse samenvatting omtrent uw aanmeldingen bij fondsen.',
                },
                daily_provider_products: {
                    title: 'Dagelijkse samenvatting omtrent gereserveerd aanbod',
                    description:
                        'Een dagelijkse samenvatting van alle notificaties omtrent product en diensten die zijn gereserveerd.',
                },
                daily_sponsor_product_updates: {
                    title: 'Dagelijkse samenvatting over wijzigingen in aanbiedingen',
                    description:
                        'Een bericht over wijzigingen in aanbiedingen die eerder zijn goedgekeurd en op de website staan.',
                },
                daily_validator: {
                    title: 'Dagelijkse samenvatting over aanvragen van inwoners',
                    description: 'Een bericht over nieuwe aanvragen van inwoners per regeling.',
                },
            },
            funds: {
                new_fund_started: {
                    title: 'Fonds is van start gegaan',
                    description:
                        'Ontvang een notificatie wanneer er een fonds waar u voor bent aangemeld is gestart en u klanten kunt verwachten.',
                },
                new_fund_applicable: {
                    title: 'Nieuw fonds waar u zich voor kunt aanmelden',
                    description:
                        'Ontvang een notificatie wanneer er een nieuw fonds is aangemaakt waarvoor u zich kunt aanmelden.',
                },
                balance_warning: {
                    title: 'Actie vereist: saldo aanvullen',
                    description:
                        'Ontvang een notificatie wanneer het saldo voor een fonds lager is dan de vooraf ingestelde grens.',
                },
                fund_expires: {
                    title: 'Herinnering einddatum tegoed',
                    description: 'Ontvang een notificatie 1 maand voor de einddatum van uw tegoed.',
                },
                product_added: {
                    title: 'Nieuw aanbod toegevoegd',
                    description: 'Ontvang een notificatie wanneer er een nieuw aanbod is toegevoegd.',
                },
                new_fund_created: {
                    title: 'Nieuw fonds aangemaakt',
                    description: 'Ontvang een notificatie wanneer er een nieuw fonds is aangemaakt.',
                },
                product_reserved: {
                    title: 'Product of dienst gereserveerd',
                    description: 'Ontvang een notificatie wanneer een product of dienst is gereserveerd.',
                },
                product_sold_out: {
                    title: 'Aanbod uitverkocht',
                    description: 'Ontvang een notificatie wanneer een product of dienst is uitverkocht.',
                },
                provider_applied: {
                    title: 'Aanmelding aanbieder',
                    description: 'Ontvang een notificatie wanneer een aanbieder zich heeft aangemeld voor een fonds.',
                },
                provider_approved: {
                    title: 'Aanmelding aanbieder geaccepteerd',
                    description: 'Ontvang een notificatie wanneer een aanbieder voor een fonds is geaccepteerd.',
                },
                provider_rejected: {
                    title: 'Aanmelding aanbieder afgewezen',
                    description: 'Ontvang een notificatie wanneer een aanbieder voor een fonds is afgewezen.',
                },
            },
            funds_requests: {
                assigned_by_supervisor: {
                    title: 'De beheerder heeft een aanvraag aan u toegewezen',
                    description: 'Ontvang een e-mail wanneer er een aanvraag voor een fonds aan u is toegewezen.',
                },
            },
            validations: {
                new_validation_request: {
                    title: 'Nieuw aanvraag',
                    description: 'Ontvang een notificatie wanneer er een nieuwe aanvraag is gedaan.',
                },
                you_added_as_validator: {
                    title: 'Toegevoegd als beoordelaar',
                    description: 'Ontvang een notificatie wanneer u als beoordelaar aan een fonds bent toegevoegd.',
                },
            },
            vouchers: {
                payment_success: {
                    title: 'Betaling gelukt',
                    description: 'Ontvang een notificatie wanneer een betaling is gelukt.',
                },
                send_voucher: {
                    title: 'Stuur een tegoed naar uzelf',
                    description: 'Ontvang een notificatie wanneer u een tegoed naar uzelf verstuurt.',
                },
                share_product: {
                    title: 'Reservering gedeeld',
                    description:
                        'Ontvang een notificatie wanneer er een reservering van een product of dienst met u is gedeeld.',
                },
            },
            employee: {
                created: {
                    title: 'Toegevoegd als medewerker',
                    description:
                        'Ontvang een push notificatie wanneer u bent toegevoegd als medewerker aan een organisatie.',
                },
                deleted: {
                    title: 'Verwijderd als medewerker',
                    description:
                        'Ontvang een push notificatie wanneer u bent verwijderd als medewerker aan een organisatie.',
                },
            },
            bunq: {
                transaction_success: {
                    title: 'Uitbetaling gelukt',
                    description: 'Ontvang een notificatie van elke uitbetaling die gelukt is.',
                },
            },
        },
    },

    blocks: {
        block_exception,
    },
    errors: {
        api: api_errors,
    },
};
