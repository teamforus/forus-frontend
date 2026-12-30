export default {
    product_payment: {
        source: 'Betaalwijze',
        voucher: 'Tegoed',
        external: 'Externe betaling',
        description:
            'Kies of de aanvrager met het tegoed betaalt of rechtstreeks aan de aanbieder, buiten het platform om.',
        subsidy_description:
            'Deze keuze geldt alleen voor het deel dat de aanvrager zelf betaalt. De sponsor betaalt de subsidie.',
        external_description:
            'De aanvrager betaalt rechtstreeks aan de aanbieder. Het saldo van het tegoed blijft gelijk.',
        checkout_required: 'Reken deze reservering af via de aanbiedersapp.',
        unpriced_discount: 'Pas de korting toe bij het afrekenen. De aanvrager betaalt rechtstreeks aan u.',
        external_amount: 'Extern te betalen bedrag',
    },
    batch_progress: {
        elapsed: 'Verstreken: {{duration}}',
        remaining: 'Geschatte resterende tijd: ongeveer {{duration}}',
        hours: '{{hours}}h {{minutes}}m {{seconds}}s',
        minutes: '{{minutes}}m {{seconds}}s',
        seconds: '{{seconds}}s',
    },
    batch_processing: {
        download_preview: 'Verwachte resultaten downloaden (JSON)',
        cancel_preview: 'Berekening annuleren',
        stop: 'Stoppen na de huidige batch',
        stopping: 'Stoppen na de huidige batch…',
        progress: '{{processed}} van {{total}} items verwerkt.',
        execution_interrupted: 'De verwerking is gestopt. De bevestigde resultaten blijven hieronder beschikbaar.',
        preview_interrupted: 'De schatting is onvolledig. Er kan niets worden bevestigd op basis van deze resultaten.',
        uncertain: 'De uitkomst van deze batch is onbekend. Mogelijk zijn er wijzigingen opgeslagen:',
        preview_unconfirmed: 'Voor deze batch zijn geen volledige verwachte resultaten ontvangen:',
        rejected: 'Deze batch is vóór de verwerking geweigerd:',
        unsubmitted: "Niet verstuurd: {{count}} items. ID's tonen.",
        missing: "Geen resultaat ontvangen: {{count}} items. ID's tonen.",
        checking_candidates: 'De verwerking is voltooid. Er wordt gecontroleerd op nieuwe kandidaten.',
        candidate_check_failed:
            'De verwerking is voltooid, maar de controle op nieuwe kandidaten is ' +
            'mislukt. De resultaten blijven beschikbaar.',
        new_candidates:
            '{{count}} nieuwe kandidaten zijn niet meegenomen. Start een nieuwe berekening om ze ' +
            "mee te nemen. ID's tonen.",
        row_ids: "ID's van aanvragerrijen: {{ids}}",
        profile_ids: "Fonds #{{fund}} · Persoon-ID's: {{ids}}",
        interrupted: 'Verwerking gestopt',
        request_failed: 'Het verzoek kon niet worden voltooid.',
    },
    organization_funds: {
        title: 'Fondsen',
        buttons: {
            add: 'Fonds toevoegen',
            edit: 'Instellingen',
            view: 'Bekijken',
            delete: 'Verwijderen',
            top_up: 'Budget toevoegen',
            archive: 'Archiveren',
            restore: 'Herstellen',
            criteria: 'Voorwaarden',
            statistics: 'Statistieken',
            top_up_history: 'Bekijk aanvullingen',
            security: 'Beveiliging',
        },
        states: {
            active: 'Actief',
            paused: 'Gepauzeerd',
            closed: 'Gestopt',
            archived: 'Gearchiveerd',
            waiting: 'Wachtend',
        },
        labels: {
            name: 'Naam',
            remaining: 'Resterend bedrag',
            requester_count: 'Aanvragers',
            implementation: 'Implementatie',
            status: 'Status',
            available: 'Beschikbaar',
            actions: 'Actie',
            sponsor: 'Sponsor',
        },
        tooltips: {
            name: 'Naam van het fonds.',
            remaining: 'Totaal resterend bedrag op het fonds.',
            requester_count: 'Aantal inwoners met een aanvraag.',
            implementation: 'Gekoppelde implementatie/webshop.',
            status: 'Status van de aanvraag van het fonds.',
            available: 'Een instelling voor de aanbieder om het aanbod beschikbaar te laten zijn op de webshop.',
            sponsor: 'Naam van de sponsor',
        },
        filters: {
            search: 'Zoeken',
            budget_left: 'Resterend',
            budget_left_min: '0',
            budget_left_max: 'Alles',
            implementation: 'Implementatie',
            state: 'Status',
        },
    },
    organization_funds_forms: {
        columns: {
            name: 'Naam',
            fund: 'Fonds',
            implementation: 'Implementatie',
            steps: 'Aantal stappen',
            status: 'Status',
            created_at: 'Aangemaakt op',
        },
        tooltips: {
            name: 'Naam van het E-formulier.',
            fund: 'Gekoppeld fonds.',
            implementation: 'Gekoppelde webshop.',
            steps: 'Aantal stappen/voorwaarden.',
            status: 'Status van het formulier.',
            created_at: 'Datum en tijdstip van creatie.',
        },
        filters: {
            search: 'Zoeken',
            implementation: 'Implementatie',
            state: 'Status',
        },
    },
    fund_criteria_editor: {
        buttons: {
            add_criteria: 'Voeg nieuwe voorwaarden toe',
            save: 'Bevestigen',
        },
    },
    implementation_block_editor: {
        fix_validation_errors: 'Mislukt! Er gaat iets mis.. U heeft een foutmelding op een invoerveld.',
        buttons: {
            save: 'Bevestigen',
            add_implementation_block: 'Blok toevoegen',
        },
        item: {
            buttons: {
                expand: 'Uitklappen',
                collapse: 'Inklappen',
                delete: 'Verwijderen',
            },
        },
    },
    implementation_cms_block_editor: {
        fix_validation_errors: 'Mislukt! Er gaat iets mis.. U heeft een foutmelding op een invoerveld.',
        sections: {
            blocks: 'Blokken',
            legacy_blocks: 'Oude blokken',
            items: 'Onderdelen',
            posts: 'Berichten',
        },
        empty: {
            title: 'Geen blokken toegevoegd.',
        },
        unsupported: {
            config:
                'Dit type content blok is niet beschikbaar voor deze pagina. ' +
                'De inhoud en status blijven behouden. Het blok kan worden gesorteerd of verwijderd.',
        },
        labels: {
            blocks_per_row: 'Blokken per rij',
            block_type: 'Soort content blok',
            state: 'Status',
        },
        tooltips: {
            state:
                'Conceptblokken zijn niet zichtbaar in de webshop. ' +
                'Gepubliceerde blokken zijn zichtbaar wanneer de pagina is gepubliceerd.',
        },
        states: {
            draft: 'Concept',
            public: 'Gepubliceerd',
        },
        buttons: {
            add_block: 'Blok toevoegen',
            delete_block: 'Blok verwijderen',
            add_item: '{{item}} toevoegen',
            delete_item: 'Onderdeel verwijderen',
            add_post: 'Bericht toevoegen',
            delete_post: 'Bericht verwijderen',
            remove_media: 'Afbeelding verwijderen',
            expand: 'Uitklappen',
            collapse: 'Inklappen',
        },
        items: {
            new_item: 'Nieuw {{item}}',
            edit_item: '{{item}} aanpassen',
            new_post: 'Nieuw bericht',
            edit_post: 'Bericht aanpassen',
        },
        modals: {
            create_block: {
                title: 'Blok toevoegen',
            },
            delete_block: {
                title: 'Blok verwijderen',
                description: 'Weet u zeker dat u dit blok wilt verwijderen?',
            },
        },
    },
    criterion_date: {
        any: 'elke datum',
        same: 'op {{value}}',
        more: 'na {{value}}',
        more_or_equal: 'op of na {{value}}',
        less: 'vóór {{value}}',
        less_or_equal: 'op of vóór {{value}}',
        range: 'van {{min}} tot en met {{max}}',
        above_to_max: 'na {{min}} en uiterlijk op {{max}}',
        min_to_below: 'op of na {{min}} en vóór {{max}}',
    },
    completed_years: {
        any: 'geen minimum of maximum voor het aantal volledige jaren',
        one: '1 volledig jaar',
        multiple: '{{value}} volledige jaren',
        same: 'precies {{years}} sinds deze datum',
        more_or_equal: 'minimaal {{years}} sinds deze datum',
        less_or_equal: 'maximaal {{years}} sinds deze datum',
        range: '{{min}} t/m {{max}} volledige jaren sinds deze datum',
    },
    fund_criteria_editor_item: {
        criterion: 'Voorwaarde',
        settings: 'Instellingen',
        validation_rules: 'Validatieregels',
        compare_date_as: 'Vergelijken als',
        calendar_date: 'Kalenderdatum',
        completed_years: 'Volledige jaren',
        buttons: {
            edit: 'Aanpassen',
            apply: 'Bevestigen',
            cancel: 'Annuleren',
            delete: 'Verwijderen',
        },

        allow_attachments: 'Bijlage uploaden',
        validation: 'Validatie',
        optional: 'Optioneel',
    },
    dropdown: {
        export: 'Exporteren ({{total}})',
        yes: 'Ja',
        no: 'Nee',
        no_options: 'Geen opties',
    },
    feedback: {
        title: 'Feedback',
        labels: {
            email: 'Email',
            title: 'Onderwerp',
            content: 'Bericht',
            urgency: 'Urgentie',
            contact: 'Contact',
            use_customer_email: 'Ja, Forus mag per e-mail contact met mij opnemen over deze feedback',
        },
        buttons: {
            cancel: 'Annuleren',
            confirm: 'Bevestigen',
            back: 'Terug',
            send: 'Verzenden',
        },
        submit_success: {
            title: 'Uw feedback is verzonden',
            info: 'Bedankt, uw mening is belangrijk voor ons.',
        },
        submit_failure: {
            title: 'Uw feedback is niet verzonden',
            info: 'Probeer het later opnieuw',
        },
    },
    faq_editor: {
        fix_validation_errors: 'Mislukt! Er gaat iets mis.. U heeft een foutmelding op een invoerveld.',
        buttons: {
            save: 'Bevestigen',
            add_question: 'Vraag toevoegen',
            add_title: 'Voeg titel toe',
        },
        item: {
            buttons: {
                expand: 'Uitklappen',
                collapse: 'Inklappen',
                delete: 'Verwijderen',
            },
        },
    },
    fund_provider_products: {
        labels: {
            payment_source: 'Betaalwijze',
            used: 'Gebruikt',
            reserved: 'Gereserveerd',
            price: 'Prijs',
            product_details: 'Aanbod details',
            acceptance: 'Soort goedkeuring',
            user_price: 'Prijs voor de aanvrager',
            limit_total: 'Totaal limiet',
            limit_per_user: 'Limiet per aanvrager',
            messages: 'Berichten',
            status: 'Status',
            expiry_date: 'Verloopdatum',
            created_on: 'Aangemaakt op',
            updated_on: 'Aangepast op',
        },
        tooltips: {
            payment_source: 'Hoe de aanvrager voor dit aanbod betaalt. De bijdrage van de sponsor blijft gelijk.',
            used: 'Aantal keer dat aanbod is gebruikt.',
            reserved: 'Aantal keer dat aanbod is gereserveerd.',
            price: 'Prijs van het aanbod.',
            product_details: 'Details van het aanbod: naam, prijs, totaal aantal producten, aantal gebruikt.',
            acceptance: 'Type goedkeuring (bijv. subsidie met bedrag vanuit gemeente).',
            user_price: 'Het deel dat de aanvrager zelf betaalt, met het tegoed of rechtstreeks aan de aanbieder.',
            limit_total: 'Totaal aantal keer dat het aanbod gebruikt kan worden.',
            limit_per_user: 'Totaal aantal keer dat het aanbod gebruikt kan worden.',
            messages: 'Berichten tussen aanbieder en gemeente.',
            status: 'Status van het aanbod (bijv. in afwachting, actief).',
            expiry_date: 'Vervaldatum van het aanbod.',
            created_on: 'Goedkeuringsdatum aanbod.',
            updated_on: 'Laatste wijzigingsdatum.',
        },
    },
    fund_provider_funds: {
        labels: {
            fund_name: 'Fonds',
            status: 'Status',
            budget: 'Budget scannen',
            products: 'Aanbod scannen',
            hide_on_webshops: 'Verborgen op webshop',
        },
        tooltips: {
            fund_name:
                'Het logo van de sponsor, de naam van de regeling en de naam van de aanbieder die zich heeft aangemeld voor het fonds.',
            status: 'De status van de aanmelding van de aanbieder voor het fonds.',
            budget: 'Geeft aan of de aanbieder is geaccepteerd voor het scannen van tegoeden (Ja/Nee).',
            products:
                'Geeft aan of de aanbieder is geaccepteerd voor al het aanbod of dat het aanbod individueel dient te worden goedgekeurd door de sponsor.',
            hide_on_webshops: 'De optie voor de sponsor om de aanbieder van de webshop te verbergen na goedkeuring.',
        },
    },
    fund_provider_offices: {
        labels: {
            address: 'Adres',
            phone: 'Telefoonnummer',
        },
        tooltips: {
            address: 'De adresgegevens van de vestiging die de aanbieder heeft aangemaakt.',
            phone: 'Het telefoonnummer dat is opgegeven door de aanbieder voor contact.',
        },
    },
    fund_provider_employees: {
        labels: {
            email: 'E-Mailadres',
        },
        tooltips: {
            email: 'De e-mailadressen van alle medewerkers die medewerker zijn van de aanbieder organisatie.',
        },
    },
    physical_cards: {
        labels: {
            id: 'ID',
            code: 'Code',
            type: 'Type pas',
            voucher: 'Tegoeden',
            fund_name: 'Fonds',
        },
        tooltips: {
            id: 'Unieke ID nummer dat in het systeem staat gekoppeld aan de pas.',
            code: 'De unieke persoonlijke code die aan de pas is gekoppeld.',
            type: 'Naam van het type pas dat is aangemaakt door de sponsor.',
            voucher: 'Het nummer van het tegoed dat is gekoppeld aan de pas.',
            fund_name: 'Naam van het gekoppelde fonds.',
        },
    },
    physical_card_types: {
        labels: {
            id: 'ID',
            name: 'Naam',
            cards_count: 'Aantal fondsen',
            funds_count: 'Aantal passen',
            code_blocks: 'Aantal blokken op de fysieke pas',
            code_block_size: 'Aantal cijfers per blok',
        },
        tooltips: {
            id: 'Unieke ID nummer dat in het systeem staat gekoppeld aan de type pas.',
            name: 'Naam van het type pas dat is aangemaakt door de sponsor.',
            cards_count: 'Aantal fondsen gekoppeld aan het fysieke pas type.',
            funds_count: 'Aantal passen gekoppeld aan het fysieke pas type.',
            code_blocks:
                'Laat zien uit hoeveel blokken het pasnummer zou moeten bestaan. Bijvoorbeeld voor twee blokken zal dit 1234 - 5678 zijn. Is er gekozen voor drie blokken, dan zal het pasnummer eruit zien als 1234 - 5678 - 9012.',
            code_block_size:
                'Laat zien uit hoeveel cijfers per blok het pasnummer zou moeten bestaan. Is er gekozen voor drie blokken en stelt u vier cijfers per blok, dan zal het pasnummer er als het volgt uitzien 1234 - 5678 - 9012. Kiest u voor twee cijfers per blok, dan zal het pasnummer 12 - 34 - 56 zijn.',
        },
    },
    fund_physical_card_types: {
        labels: {
            id: 'ID',
            name: 'Naam',
            cards_count: 'Aantal passen',
            funds_count: 'Aantal fondsen',
            allow_physical_card_linking: 'Koppelen fysieke pas',
            allow_physical_card_requests: 'Aanvragen fysieke pas',
            allow_physical_card_deactivation: 'Deactiveren fysieke pas',
        },
        tooltips: {
            id: 'Unieke ID nummer dat in het systeem staat gekoppeld aan de pas.',
            name: 'Naam van het type pas dat is aangemaakt door de sponsor.',
            cards_count: 'Aantal passen gekoppeld aan het fysieke pas type.',
            funds_count: 'Aantal fondsen gekoppeld aan het fysieke pas type.',
            allow_physical_card_linking:
                'Wanneer deze optie is ingeschakeld, kan de inwoner zelf de fysieke pas koppelen aan zijn/haar tegoed.',
            allow_physical_card_requests:
                'Wanneer deze optie is ingeschakeld, kan de inwoner zelf de fysieke pas aanvragen op de webshop.',
            allow_physical_card_deactivation:
                'Wanneer deze optie is ingeschakeld, kan de inwoner zelf de fysieke pas deactiveren wanneer deze bijvoorbeeld kwijt is.',
        },
    },
};
