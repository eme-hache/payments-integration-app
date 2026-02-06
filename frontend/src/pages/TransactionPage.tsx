import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTransaction } from '../hooks/ui/useTransaction';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, XCircle } from 'lucide-react';
import TransactionStatusHeader from '../components/transaction/TransactionStatusHeader';
import TransactionDetails from '../components/transaction/TransactionDetails';
import TransactionTimeline from '../components/transaction/TransactionTimeline';

const TransactionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { transaction, loading, error } = useTransaction(id);

  if (loading || !transaction) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-brand-primary" size={48} />
        <p className="text-slate-500 font-medium">Loading transaction details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
          <XCircle size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Transaction Not Found</h2>
        <p className="text-slate-500 max-w-md">{error}</p>
        <button onClick={() => navigate('/')} className="mt-4 flex items-center gap-2 text-brand-primary font-bold hover:underline">
          <ArrowLeft size={16} /> Back to Store
        </button>
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto md:p-6 md:py-12">
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white md:glass rounded-none md:rounded-[2.5rem] overflow-hidden shadow-none md:shadow-2xl min-h-screen md:min-h-0"
      >
        <TransactionStatusHeader
          status={transaction.status}
          reference={transaction.reference}
        />

        <div className="p-6 md:p-10 grid md:grid-cols-2 gap-10 bg-white">
          <section aria-label="Transaction Details">
            <TransactionDetails
              total={transaction.total}
              deliveryFee={transaction.deliveryFee}
              createdAt={transaction.createdAt || ''}
              items={transaction.items}
            />
          </section>

          <aside className="space-y-8" aria-label="Timeline and Actions">
            <TransactionTimeline
              status={transaction.status}
              createdAt={transaction.createdAt || ''}
            />

            <button
              onClick={() => navigate('/')}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20"
            >
              Return Home
            </button>
          </aside>
        </div>
      </motion.article>
    </main>
  );
};

export default TransactionPage;
