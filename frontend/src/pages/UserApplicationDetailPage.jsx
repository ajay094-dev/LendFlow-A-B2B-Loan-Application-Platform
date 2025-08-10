import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

// --- Formatting Helpers ---

const formatLabel = (key) => {
    const customLabels = {
        id: 'Owner ID',
        dob: 'Date of Birth',
        ssn: 'SSN',
        zipCode: 'Zip Code',
        tax_id_number: 'Tax ID (EIN/SSN)',
        date_business_started: 'Business Start Date',
        is_franchise: 'Is this a franchise?',
        has_outstanding_debt: 'Has Outstanding Debt?',
        accepts_credit_cards: 'Accepts Credit Cards?',
        ownershipPercentage: 'Ownership',
        bank_statements_b64: 'Bank Statements',
        bank_connection_ref: 'Bank Connection'
    };
    return customLabels[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const formatValue = (key, value) => {
    if (value === null || value === undefined || value === '') return <span className="text-gray-400">N/A</span>;

    const currencyKeys = ['loan_amount', 'revenue_last_12_months', 'expenses_last_12_months', 'remaining_balance'];
    if (currencyKeys.includes(key) && !isNaN(Number(value))) {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
    }

    const dateKeys = ['date_business_started', 'dob', 'created_at', 'updated_at'];
    if (dateKeys.includes(key)) {
        const date = new Date(value);
        if (!isNaN(date)) {
            return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        }
    }
    
    const phoneKeys = ['business_phone_number', 'mobileNumber'];
    if (phoneKeys.includes(key)) {
        const cleaned = ('' + value).replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return `(${match[1]}) ${match[2]}-${match[3]}`;
        }
        return value;
    }
    
    if (key === 'ownershipPercentage') {
        return `${value}%`;
    }

    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }

    if (Array.isArray(value)) {
        return value.join(', ');
    }

    if (key === 'ssn' || key === 'tax_id_number') {
        const strValue = String(value);
        return `***-**-${strValue.slice(-4)}`;
    }
    
    if (key === 'bank_statements_b64' || key === 'bank_connection_ref') {
        return value ? <span className="text-green-600 font-semibold">Provided</span> : <span className="text-gray-500">Not Provided</span>;
    }

    return String(value);
};


// --- Reusable UI Components ---

const StatusBadge = ({ status }) => {
    const colors = {
        DRAFT: 'bg-gray-100 text-gray-700',
        SUBMITTED: 'bg-blue-100 text-blue-700',
        UNDER_REVIEW: 'bg-yellow-100 text-yellow-700',
        APPROVED: 'bg-green-100 text-green-700',
        REJECTED: 'bg-red-100 text-red-700',
    };
    return (
        <span className={`px-3 py-1 text-sm font-bold rounded-full ${colors[status] || 'bg-gray-100'}`}>
            {status ? status.replace(/_/g, ' ') : 'N/A'}
        </span>
    );
};

const AccordionSection = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="border-b last:border-b-0">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-4 text-left font-semibold text-lg text-gray-800 hover:bg-gray-50/80 transition-colors"
            >
                {title}
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} className="text-gray-500">
                    ▼
                </motion.span>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="p-4 bg-gray-50/50 border-t">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const DetailItem = ({ itemKey, itemValue }) => {
    if (itemValue === null || itemValue === undefined) return null;
    return (
        <div className="py-2">
            <p className="text-sm font-medium text-gray-500">{formatLabel(itemKey)}</p>
            <p className="text-md font-semibold text-gray-900 break-words">{formatValue(itemKey, itemValue)}</p>
        </div>
    );
};

// --- Main Page Component ---

export default function UserApplicationDetailPage() {
    const { id } = useParams();

    const { data: application, isLoading, isError } = useQuery(
        ['userApplicationDetail', id],
        async () => {
            const { data } = await axios.get(`/api/application/${id}/`);
            return data;
        },
        { enabled: !!id }
    );

    if (isLoading) return <div className="p-8 text-center">Loading application details...</div>;
    if (isError) return <div className="p-8 text-center text-red-600">An error occurred fetching your application.</div>;
    if (!application) return <div className="p-8 text-center">No application data found.</div>;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto p-4"
      >
        <Link
          to="/dashboard"
          className="text-indigo-600 font-semibold hover:underline mb-4 block"
        >
          &larr; Back to Dashboard
        </Link>

        <div className="bg-white rounded-lg shadow-lg">
          <div className="p-6 border-b flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-purple-600">
                {application.funding_info?.business_name ||
                  `Application #${application.id}`}
              </h1>
              <p className="text-gray-500">
                Submitted on {formatValue("created_at", application.updated_at)}
              </p>
            </div>
            <StatusBadge status={application.status} />
          </div>
          <div className="rounded-b-lg overflow-hidden">
            <AccordionSection title="Funding Information" defaultOpen={true}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                {application.funding_info &&
                  Object.entries(application.funding_info).map(
                    ([key, value]) => (
                      <DetailItem key={key} itemKey={key} itemValue={value} />
                    )
                  )}
              </div>
            </AccordionSection>
            <AccordionSection title="Company Information">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                {application.company_info &&
                  Object.entries(application.company_info).map(
                    ([key, value]) => (
                      <DetailItem key={key} itemKey={key} itemValue={value} />
                    )
                  )}
              </div>
            </AccordionSection>
            <AccordionSection title="Financial Information">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                {application.financial_info &&
                  Object.entries(application.financial_info)
                    .filter(([key]) => key !== "debt_details")
                    .map(([key, value]) => (
                      <DetailItem key={key} itemKey={key} itemValue={value} />
                    ))}
              </div>
              {application.financial_info?.debt_details?.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="text-md font-semibold text-gray-700 mb-2">
                    Debt Details
                  </h4>
                  <div className="space-y-3">
                    {application.financial_info.debt_details.map(
                      (debt, index) => (
                        <div
                          key={index}
                          className="p-3 border rounded-lg bg-white grid grid-cols-1 sm:grid-cols-2 gap-x-6"
                        >
                          <DetailItem
                            itemKey="lender_name"
                            itemValue={debt.lender_name}
                          />
                          <DetailItem
                            itemKey="remaining_balance"
                            itemValue={debt.remaining_balance}
                          />
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </AccordionSection>
            <AccordionSection title="Ownership Information">
              {application.ownership_info?.owners?.map((owner, index) => (
                <div
                  key={owner.id}
                  className="mb-4 last:mb-0 p-4 bg-white rounded-lg border"
                >
                  <h4 className="font-semibold mb-2 text-gray-800">
                    Owner #{index + 1} ({owner.ownershipPercentage}%)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    {Object.entries(owner)
                      .filter(
                        ([key]) => key !== "ownershipPercentage" && key !== "id"
                      )
                      .map(([key, value]) => (
                        <DetailItem key={key} itemKey={key} itemValue={value} />
                      ))}
                  </div>
                </div>
              ))}
            </AccordionSection>
            <AccordionSection title="Application Documents">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                {application.document_info &&
                  Object.entries(application.document_info).map(
                    ([key, value]) => (
                      <DetailItem key={key} itemKey={key} itemValue={value} />
                    )
                  )}
              </div>
            </AccordionSection>
          </div>
        </div>
      </motion.div>
    );
}
