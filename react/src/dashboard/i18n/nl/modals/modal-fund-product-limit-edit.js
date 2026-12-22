export default {
    title: 'Gebruikslimiet toevoegen',
    panes: {
        settings: 'Instellingen',
        products: {
            excluded: 'Uitgesloten producten',
            selected: 'Geselecteerde producten',
        },
    },
    labels: {
        fund: 'Fonds',
        type: 'Selectie type',
        products: {
            excluded: 'Uitgesloten producten',
            selected: 'Geselecteerde producten',
        },
        limit_by: 'Limiet op basis van',
        limit_by_products: 'Aantal producten',
        limit_by_amount: 'Budget',
        limit_products: 'Limiet',
        limit_amount: 'Budget in euro',
        type_all_except_selected: 'Alle producten behalve geselecteerde producten',
        type_only_selected: 'Alleen geselecteerde producten',
        select_product: 'Zoek of selecteer een product',
    },
    descriptions: {
        products: {
            excluded: 'Voeg hier de producten toe waarop de limiet niet van toepassing is.',
            selected:
                'Voeg hier de producten toe waarop de limiet van toepassing is. De limiet geldt alleen voor de hieronder geselecteerde producten.',
        },
    },
    info: {
        fund: 'Selecteer het fonds waarvoor een gebruikslimiet wordt ingesteld. De limiet geldt alleen voor de producten binnen het geselecteerde fonds.',
        type: 'Bepaal op welk aanbod de limiet van toepassing is. Bijvoorbeeld: De limiet geldt voor alle producten van het fonds, behalve de producten die onderaan zijn toegevoegd.',
        limit_by:
            'Kies of de limiet geldt voor het aantal verschillende aanbiedingen of voor het bedrag dat van het tegoed afgaat.',
        limit_products:
            'Vul het maximale aantal aanbiedingen in dat binnen deze regeling gekozen kan worden. Bijvoorbeeld: bij een limiet van 1 kan maximaal 1 aanbod gekozen worden.',
        limit_amount:
            'Vul het maximale bedrag per tegoed in. Hetzelfde aanbod kan meerdere keren worden gereserveerd of gekocht zolang het budget niet wordt overschreden.\n' +
            'Alleen het bedrag dat van het tegoed afgaat, telt mee. Subsidies, bijbetalingen en externe betalingen tellen niet mee.\n' +
            'Kost een aanbod € 100 en draagt het fonds € 30 bij? Dan telt € 70 mee als de deelnemer de rest met het tegoed betaalt.',
    },
    placeholders: {
        limit_products: 'Limiet',
        limit_amount: 'Bedrag in euro',
    },
    buttons: {
        add_product: 'Product toevoegen',
        cancel: 'Annuleer',
        submit: 'Bevestigen',
    },
    notifications: {
        saved: 'Gebruikslimiet opgeslagen.',
    },
};
