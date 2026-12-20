export default {
    header: {
        title: 'Klaarzetten met BRP',
    },
    labels: {
        bsn: 'BSN',
        fund: 'Fonds',
        implementation: 'Implementatie',
        employee: 'Medewerker',
        failed_reason: 'Reden van mislukking',
        create_prevalidation: 'Klaarzetting',
        created_at: 'Datum',
        search: 'Zoeken',
        state: 'Status',
        from: 'Van',
        to: 'Tot',
    },
    details: {
        labels: {
            history: 'Geschiedenis ({{ count }})',
            old_value: 'Oude waarde',
            new_value: 'Nieuwe waarde',
            employee: 'Medewerker',
            date_changed: 'Datum gewijzigd',
            type: 'Gegeven',
            value: 'Waarde',
            source: 'Bron',
            group_title: 'Groep',
            yes: 'Ja',
            no_group: 'Overige gegevens',
            warning: 'Melding',
        },
        tooltips: {
            old_value: 'De oude waarde van de eigenschap die door de medewerker is aangepast.',
            new_value: 'De nieuwe waarde van de eigenschap die aan de aanvraag is toegevoegd.',
            employee: 'Het e-mailadres van de medewerker die de eigenschap heeft aangepast.',
            date_changed: 'De datum en het tijdstip dat de eigenschap is gewijzigd.',
            source: 'Bron',
            group_title: 'Groepen',
            edited: 'Dit gegeven is aangepast.',
            type: 'Type gegeven (bijv. aantal kinderen).',
            value: 'Opgegeven waarde door inwoner.',
        },
    },
    sources: {
        brp: 'BRP',
        file: 'E-formulier',
    },
    buttons: {
        upload: 'Upload .csv bestand',
        resubmit: 'Opnieuw verzenden',
        delete: 'Verwijderen',
        resubmit_failed: 'Mislukte verzoeken opnieuw verzenden',
        approve_missing_records: 'Ontbrekende gegevens goedkeuren',
        create_prevalidation: 'Gegevens klaarzetten',
        retry_create_prevalidation: 'Gegevens opnieuw klaarzetten',
    },
    notifications: {
        create_failed: {
            title: 'Klaarzetten mislukt',
            description:
                'De ontbrekende gegevens zijn goedgekeurd, maar de aanvraag kon niet worden klaargezet. Controleer de gegevens en probeer het opnieuw.',
        },
    },
    states: {
        pending: 'In behandeling',
        success: 'Gelukt',
        fail: 'Mislukt',
        missing_records: 'Gegevens ontbreken',
        all: 'Alle',
    },
    tooltips: {
        bsn: 'BSN',
        fund: 'Fonds',
        employee: 'Medewerker',
        state: 'Status',
        failed_reason: 'Reden van mislukking',
    },
    empty: {
        title: 'Geen gegevens klaargezet',
        description: 'Er zijn nog geen gegevens klaargezet voor dit fonds.',
    },
    upload: {
        title: 'CSV uploaden',
        parsing: 'CSV-bestand inlezen...',
        parsed: '{{count}} rij(en) gevonden in {{file}}.',
        no_funds: 'Er zijn geen fondsen waarvoor u gegevens mag klaarzetten.',
        validating: 'CSV controleren',
        validation_progress: '{{checked}} van {{total}} rijen gecontroleerd',
        uploading: 'Aanvragen uploaden',
        upload_progress: '{{processed}} van {{total}} rijen verwerkt',
        stopping: 'Stoppen na de huidige batch...',
        validation_errors: 'Validatiefouten',
        correct_errors:
            'Corrigeer deze fouten in uw CSV-bestand en selecteer het bestand opnieuw. ' +
            'Er zijn geen gegevens opgeslagen.',
        labels: {
            fund: 'Fonds',
            row: 'Rij',
            column: 'Kolom',
            error: 'Fout',
            errors: 'Fouten',
            bsn: 'BSN',
            records: 'Gegevens',
            field: 'Veld',
            value: 'Waarde',
            result: 'Resultaat',
        },
        buttons: {
            back: 'Terug',
            back_to_overview: 'Terug naar overzicht',
            template: 'Voorbeeld CSV downloaden',
            choose_file: 'CSV-bestand kiezen',
            choose_another: 'Ander bestand kiezen',
            remove_file: 'Bestand verwijderen',
            validate: 'Controleren en bekijken',
            cancel_validation: 'Controle annuleren',
            upload: 'Aanvragen uploaden',
            stop: 'Stoppen',
        },
        columns: {
            row: 'Het rijnummer in het CSV-bestand, inclusief de kopregel. De eerste rij met gegevens is dus rij 2.',
        },
        preview: {
            title: 'Klaar om te uploaden',
            description:
                'Alle {{count}} rij(en) zijn door de controle gekomen. ' +
                'Klik op een rij om de gegevens te bekijken voordat u uploadt.',
            row: 'Rij {{row}}',
            fields_one: '{{count}} veld',
            fields_other: '{{count}} velden',
            no_records: 'Deze rij bevat geen aanvullende gegevens.',
        },
        results: {
            title: 'Uploadresultaten',
            uploaded:
                'De geüploade aanvragen worden op de achtergrond verwerkt. De status is te volgen in het overzicht.',
            unknown:
                'Van sommige rijen kon niet worden bevestigd of ze zijn opgeslagen. Controleer het overzicht ' +
                'voordat u die rijen opnieuw uploadt.',
            unsubmitted: 'Rijen met de status Niet verstuurd zijn niet naar de server verstuurd.',
            statuses: {
                uploaded: 'Geüpload',
                failed: 'Mislukt',
                unknown: 'Onbekend',
                unsubmitted: 'Niet verstuurd',
            },
        },
        errors: {
            file_type: 'Selecteer een .csv-bestand.',
            read_failed: 'Het CSV-bestand kon niet worden gelezen.',
            empty_header: 'Het .csv bestand is leeg, controleer het bestand.',
            empty_body: 'Het .csv bestand heeft kolomnamen maar geen inhoud, controleer de inhoud.',
            duplicate_header: 'Deze kolom komt meerdere keren voor.',
            missing_bsn: 'In het .csv bestand ontbreken persoonsgegevens: BSN',
            duplicate_bsn: 'Dit BSN komt ook voor in rij {{row}}.',
            invalid_record_types: "Het .csv bestand heeft de volgende ongeldige persoonsgegevens: '{{keys}}'",
            missing_record_types:
                "In het .csv bestand ontbreken persoonsgegevens die verplicht zijn voor dit fonds '{{fund}}': '{{keys}}'",
        },
        warnings: {
            optional_record_types:
                'In het .csv bestand zijn persoonsgegevens toegevoegd die optioneel zijn voor "{{fund}}" fonds. ' +
                'Controleer of deze persoonsgegevens echt nodig zijn voor de toekenning. ' +
                "De volgende persoonsgegevens zijn optioneel: '{{keys}}'.",
        },
    },
};
