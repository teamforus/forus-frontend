export default {
    profile_groups: {
        fallback: 'Overige gegevens',
        edit_group: 'Bewerken',
        age: 'Leeftijd',
        limit_reached: 'Mogelijk ontbreken er velden met persoonsgegevens.',
    },
    profile_records: {
        labels: {
            type: 'Type',
            value: 'Waarde',
            source: 'Bron',
            employee: 'Medewerker',
            date: 'Datum',
            old_value: 'Oude waarde',
            new_value: 'Nieuwe waarde',
        },
        tooltips: {
            type: 'Het soort gegeven.',
            value: 'De huidige waarde van het gegeven.',
            source: 'Waar de huidige waarde vandaan komt: Microsoft Entra, een aanvragersimport, een aanvraag, een medewerker of de aanvrager zelf.',
            employee: 'De medewerker die de huidige waarde heeft vastgelegd.',
            date: 'Datum en tijd van de wijziging.',
            old_value: 'De waarde vóór de wijziging.',
            new_value: 'De waarde na de wijziging.',
        },
        sources: {
            entra: 'Microsoft Entra',
            requester_import: 'Aanvragersimport',
            fund_request: 'Aanvraag',
            employee: 'Medewerker',
            requester: 'Aanvrager',
        },
        edit: 'Bewerken',
        history_empty: 'Geen wijzigingen gevonden',
    },
    custom_records: {
        empty: 'Geen overige gegevens',
        record: 'Gegevenstype',
        add: 'Gegeven toevoegen',
        cancel: 'Annuleren',
        save: 'Bevestigen',
        select: 'Selecteer...',
    },
    header: {
        title: 'Personen',
    },
    labels: {
        id: 'ID',
        type: 'Type',
        identity_provider_status: 'Microsoft Entra beheer',
        given_name: 'Voornaam',
        family_name: 'Achternaam',
        email: 'E-mail adres',
        bsn: 'BSN',
        client_number: 'Klantnummer',
        birth_date: 'Geboorte datum',
        last_login: 'Laatste inlog',
        last_activity: 'Laatste handeling',
        postal_code: 'Postcode',
        vouchers_count: 'Aantal tegoeden',
        mobile: 'Mobiele telefoonnummer',
        city: 'Woonplaats',
        house_number: 'Huisnummer',
        house_number_addition: 'Huisnummer toevoeging',
        municipality_name: 'Gemeentenaam',
        neighborhood_name: 'Woonwijk',
        street: 'Straatnaam',
        created_at: 'Gemaakt op',
        actions: 'Acties',

        // relations
        relation_type: 'Relatietype',
        relation_subtype: 'Relatietype Specificatie',
        relation_living_together: 'Samenwonend',
    },
    tooltips: {
        identity_provider_status: 'Status van accounts die deze organisatie via Microsoft Entra beheert.',
        id: 'Dit is een unieke identificatiecode die automatisch wordt gegenereerd voor elke persoon in het systeem. Het helpt om elke persoon individueel te identificeren.',
        type: 'Het type persoon geeft weer hoe de persoon is aangemaakt. Gaat het om een standaard persoon, dan is de persoon via het reguliere proces in het systeem gekomen. Gaat het om een handmatig aangemaakt persoon, dan is de persoon door een medewerker in het systeem gezet.',
        given_name:
            'Dit veld bevat de voornaam van de persoon. Het is belangrijk voor persoonlijke communicatie en identificatie.',
        family_name:
            'Dit veld bevat de achternaam van de persoon. Samen met de voornaam zorgt dit voor een volledige naamweergave.',
        email: 'Dit veld bevat het e-mailadres van de persoon. Het wordt gebruikt voor communicatie en meldingen binnen het platform en dient tevens als inlogmethode.',
        bsn: 'Dit staat voor "Burger Service Nummer". Het is een uniek identificatienummer dat wordt gebruikt door de overheid om personen te identificeren in verschillende administratieve processen.',
        client_number:
            'Uniek nummer toegekend door het systeem van de organisatie, zodat een relatie kan worden geïdentificeerd. Ook wel Persoon-organisatierelatie ID (UID) genoemd.',
        birth_date:
            'Dit veld bevat de geboortedatum van de persoon. Het is belangrijk voor persoonlijke identificatie, ondersteuning bij het gebruik, en om per regio inzicht te krijgen in de aanvraag en het gebruik van regelingen.',
        last_login:
            'Dit veld toont de datum en tijd waarop de persoon voor het laatst een sessie is gestart op het platform. Dit helpt om inzicht te krijgen in de recente activiteit en betrokkenheid van de persoon.',
        last_activity:
            'Dit veld toont de datum en tijd van de meest recente actie die de persoon op het platform heeft uitgevoerd. Dit biedt inzicht in de actuele interactie van de persoon binnen het systeem.',
        postal_code:
            'Dit veld bevat de postcode van de persoon. Dit helpt bij persoonlijke identificatie, ondersteuning bij het gebruik, en om per regio inzicht te krijgen in de aanvraag en het gebruik van regelingen.',
        vouchers_count:
            'Dit veld toont het aantal tegoeden (vouchers) dat momenteel aan de persoon is toegekend. Dit geeft inzicht in de financiële of materiële ondersteuning die de persoon heeft ontvangen via het platform.',
        mobile: 'Mobiele telefoonnummer',
        city: 'Dit veld bevat de woonplaats van de persoon. Het helpt bij persoonlijke identificatie, ondersteuning bij het gebruik, en om per regio inzicht te krijgen in de aanvraag en het gebruik van regelingen.',
        house_number:
            'Een numerieke aanduiding die door de gemeente aan een object is toegekend (volgens NEN 5825:2002).',
        house_number_addition: 'Extra toevoegingen aan het huisnummer, zoals toegekend door de gemeente.',
        municipality_name: 'De naam van de wijk, zoals die door het CBS wordt gebruikt.',
        neighborhood_name:
            'De samenstelling van het huishouden, inclusief het aantal en de relaties van personen die samenwonen.',
        street: 'De officiële, door de gemeente vastgestelde naam van een straat.',
        created_at: 'Gemaakt op',
    },
    types: {
        all: 'Alle',
        voucher: 'Standaard',
        profile: 'Handmatig',
        employee: 'Medewerker',
    },
    entra: {
        managed_by: 'Beheerd door',
        account_status: 'Accountstatus',
        provider_name: 'Microsoft Entra',
        management_description: 'Het e-mailadres en de toegang tot dit account worden beheerd via Microsoft Entra.',
        all: 'Alle',
        managed: 'Beheerd via Microsoft Entra',
        managed_active: 'Beheerd via Microsoft Entra: Actief',
        managed_disabled: 'Beheerd via Microsoft Entra: Uitgeschakeld',
        unmanaged: 'Niet beheerd via Microsoft Entra',
        active: 'Actief',
        disabled: 'Uitgeschakeld',
    },
    bank_accounts: {
        labels: {
            iban: 'IBAN',
            iban_name: 'Tenaamstelling',
            updated_at: 'Laatst aangepast',
            created_by: 'Verkregen via',
        },
        tooltips: {
            iban: 'Rekeningnummer van deelnemer.',
            iban_name: 'Naam op bankrekening.',
            updated_at: 'Datum van laatste wijziging.',
            created_by: 'Oorsprong (handmatig of door deelnemer).',
        },
    },
    record_info: {
        client_number:
            'Uniek nummer toegekend door het systeem van de organisatie, zodat een relatie kan worden geïdentificeerd. Ook wel Persoon-organisatierelatie ID (UID) genoemd.',
        given_name: 'De samenvoeging van alle exemplaren van voornaam van de persoon.',
        family_name: 'De familienaam of geslachtsnaam die aangeeft dat de persoon tot een specifieke familie behoort.',
        email: 'Het adres waaronder de persoon per elektronische post bereikbaar is. Dit is het hoofd e-mailadres van de persoon en wordt gebruikt om in te loggen op de website en systeemberichten te ontvangen.',
        emails_verified_0:
            'Het eerste extra adres waaronder de persoon per elektronische post bereikbaar is. Dit is het eerste extra e-mailadres. De persoon kan het e-mailadres als hoofdadres instellen in het persoonlijke account op de website.',
        emails_verified_1:
            'Het tweede extra adres waaronder de persoon per elektronische post bereikbaar is. Dit is het eerste extra e-mailadres. De persoon kan het e-mailadres als hoofdadres instellen in het persoonlijke account op de website.',
        emails_verified_2:
            'Het tweede extra adres waaronder de persoon per elektronische post bereikbaar is. Dit is het eerste extra e-mailadres. De persoon kan het e-mailadres als hoofdadres instellen in het persoonlijke account op de website.',
        emails_verified_3:
            'Het tweede extra adres waaronder de persoon per elektronische post bereikbaar is. Dit is het eerste extra e-mailadres. De persoon kan het e-mailadres als hoofdadres instellen in het persoonlijke account op de website.',
        birth_date: 'De datum van geboorte van de persoon.',
        postal_code:
            'De officiële codering van TNT Post voor een Nederlands postadres, bestaande uit een numeriek deel en een alfabetisch deel.',
        telephone: 'Het telefoonnummer waaronder de persoon bereikbaar is.',
        mobile: 'Het mobiele telefoonnummer waaronder de persoon bereikbaar is.',
        city: 'De naam van een door het bevoegde gemeentelijke orgaan als zodanig aangewezen gedeelte van het gemeentelijk grondgebied.',
        house_number: 'De numerieke aanduiding zoals deze door de gemeente aan het object is toegekend.',
        house_number_addition: 'De huisnummertoevoeging zoals deze door de gemeente aan het object is toegekend.',
        street: 'De officiële door de gemeente vastgestelde naam van een straat waar de persoon woonachtig is.',
        house_composition:
            'De samenstelling van het huishouden, inclusief het aantal en de relaties van personen die samenwonen.',
        gender: 'Een aanduiding die aangeeft of de ingeschrevene een man of vrouw is, of dat het geslacht onbekend is.',
        age: 'De leeftijd van de persoon in jaren.',
        municipality_name: 'De officiële door de gemeente vastgestelde Gemeentenaam.',
        neighborhood_name: 'De naam van de wijk, zoals die door het CBS wordt gebruikt.',
        living_arrangement:
            'De manier waarop de persoon samenleeft binnen een huishouden, zoals alleenstaanden, gezinnen, of woongroepen.',
        marital_status: 'De rechtstoestand van een persoon ten aanzien van huwelijk of geregistreerd partnerschap.',
    },
    bank_account: {
        iban: {
            label: 'IBAN-nummer',
            tooltip: 'Bankrekeningnummer (IBAN)',
        },
        iban_name: {
            label: 'Tenaamstelling',
            tooltip: 'Tenaamstelling',
        },
    },
    buttons: {
        clear_filter: 'Wis filter',
    },
};
