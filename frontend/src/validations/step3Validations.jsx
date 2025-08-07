import * as yup from 'yup';

export const step3Schema = yup.object({
    revenue_last_12_months: yup.number().typeError('Revenue is required').positive('Must be a positive number').required('Revenue is required'),
    expenses_last_12_months: yup.number().typeError('Expenses are required').positive('Must be a positive number').required('Expenses are required'),
    accepts_credit_cards: yup.boolean().required('This field is required'),
    has_outstanding_debt: yup.boolean().required('This field is required'),
    debt_details: yup.array().when('has_outstanding_debt', {
        is: true,
        then: schema => schema.of(
            yup.object({
                lender_name: yup.string().required('Lender name is required'),
                remaining_balance: yup.number().typeError('Balance is required').positive('Must be a positive number').required('Balance is required'),
            })
        ).min(1, 'Please add at least one debt record.'),
        otherwise: schema => schema.notRequired(),
    }),
});