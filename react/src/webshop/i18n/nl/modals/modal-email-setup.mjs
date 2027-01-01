export default {
    title: 'Aanmelden met e-mailadres',
    email: 'E-mailadres',
    submit: 'Bevestigen',
    skip: 'Ik heb geen e-mailadres',
    skip_confirmation: {
        title: 'Verder zonder e-mail',
        warning: 'Let op:',
        description:
            'Zonder e-mailadres ontvangt u geen belangrijke berichten over uw tegoed en uitgaven. U kunt dan alleen inloggen met DigiD.',
        confirm: 'Ga verder zonder e-mailadres',
    },
    email_sent: {
        title: 'E-mail verstuurd',
        heading_formal: 'Controleer uw e-mail.',
        heading_informal: 'Controleer je e-mail.',
        description_formal: [
            'We hebben een e-mail gestuurd naar <strong class="text-primary">{{email}}</strong>.',
            'Open de e-mail en volg de link om verder te gaan.',
        ].join(' '),
        description_informal: [
            'We hebben een e-mail gestuurd naar <strong class="text-primary">{{email}}</strong>.',
            'Open de e-mail en volg de link om verder te gaan.',
        ].join(' '),
    },
};
