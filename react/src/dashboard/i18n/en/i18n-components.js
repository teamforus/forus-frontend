export default {
    product_payment: {
        source: 'Payment source',
        voucher: 'Voucher balance',
        external: 'External payment',
        description:
            'Choose whether the requester pays from their voucher balance or directly to the provider outside the platform.',
        subsidy_description:
            'This choice applies only to the requester’s share. The sponsor still pays the subsidized amount.',
        external_description: 'The requester pays the provider outside the platform. No voucher balance is deducted.',
        discount_unavailable: 'Discount-only offers cannot be reserved with external payment.',
        external_amount: 'External payment amount',
        confirm_external: 'Confirm that you have received the external payments before accepting.',
        confirm_create: 'Creating a reservation also accepts it. Confirm that the requester has paid you directly.',
    },
    fund_provider_products: {
        labels: {
            payment_source: 'Payment source',
        },
        tooltips: {
            payment_source: 'How the requester pays for this offer. Sponsor contributions are unchanged.',
            user_price:
                'The requester’s share, paid from voucher balance or externally according to the payment source.',
        },
    },
    organization_funds: {
        title: 'Funds',
        buttons: {
            add: 'Add fund',
            edit: 'Edit',
            delete: 'Delete',
            top_up: 'Top-up fund',
            criteria: 'Criteria',
            statistics: 'Statistics',
            top_up_history: 'View transactions',
        },
        states: {
            active: 'Active',
            paused: 'Paused',
            closed: 'Closed',
        },
        labels: {
            name: 'Name:',
            remaining: 'Remaining:',
            requester_count: 'Requesters count:',
            status: 'Status:',
            actions: 'Actions:',
        },
    },
    fund_criteria_editor: {
        buttons: {
            add_criteria: 'Add criteria',
            save: 'Save',
        },
    },
    fund_criteria_editor_item: {
        buttons: {
            edit: 'Edit',
            apply: 'Apply',
            cancel: 'Cancel',
            allow_attachments: 'Allow attachments',
        },
    },
    dropdown: {
        yes: 'Yes',
        no: 'No',
    },
    feedback: {
        title: 'Feedback',
        labels: {
            email: 'Email',
            title: 'Title',
            content: 'Content',
            urgency: 'Urgency',
            use_customer_email: 'I would like to be notified by email about this feedback',
        },
        buttons: {
            cancel: 'Cancel',
            confirm: 'Confirm',
            back: 'Back',
            send: 'Submit',
        },
        submit_success: {
            title: 'Your feedback has been sent',
            info: 'Thank you, your opinion is important to us.',
        },
        submit_failure: {
            title: 'Your feedback has not been sent',
            info: 'Try again later',
        },
    },
    batch_progress: {
        elapsed: 'Elapsed: {{duration}}',
        remaining: 'Estimated remaining: about {{duration}}',
        hours: '{{hours}}h {{minutes}}m {{seconds}}s',
        minutes: '{{minutes}}m {{seconds}}s',
        seconds: '{{seconds}}s',
    },
    batch_processing: {
        download_preview: 'Download preview (JSON)',
        cancel_preview: 'Cancel preview',
        stop: 'Stop after current batch',
        stopping: 'Stopping after current batch…',
        progress: '{{processed}} of {{total}} items processed.',
        execution_interrupted: 'Processing stopped. Confirmed results are retained below.',
        preview_interrupted: 'The estimate is incomplete. Nothing can be confirmed from this preview.',
        uncertain: 'The outcome of this batch is unknown. Some changes may have been saved:',
        preview_unconfirmed: 'No complete preview was received for this batch:',
        rejected: 'This batch was rejected before processing:',
        unsubmitted: 'Not submitted: {{count}} items. Show IDs.',
        missing: 'No result returned: {{count}} items. Show IDs.',
        checking_candidates: 'Processing finished. Checking for new candidates.',
        candidate_check_failed: 'Processing finished, but checking for new candidates failed. Results are retained.',
        new_candidates: '{{count}} new candidates were not included. Start a new preview to include them. Show IDs.',
        row_ids: 'Requester row IDs: {{ids}}',
        profile_ids: 'Fund #{{fund}} · Profile IDs: {{ids}}',
        interrupted: 'Processing stopped',
        request_failed: 'The request could not be completed.',
    },
};
