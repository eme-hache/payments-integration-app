import { useState, useEffect } from 'react';
import api from '../../services/api';
import { TransactionStatus } from '../../types/enums';
import type { Transaction } from '../../types/transaction';

export const useTransaction = (id: string | undefined) => {
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    if (!id) return true;
    try {
      const { data } = await api.get(`/transactions/${id}`);
      setTransaction(data);
      setLoading(false);

      const finalStatuses = [
        TransactionStatus.APPROVED,
        TransactionStatus.DECLINED,
        TransactionStatus.VOIDED,
        TransactionStatus.ERROR
      ];

      return finalStatuses.includes(data.status);
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || (err as Error).message || 'Failed to load transaction';
      setError(errorMessage);
      setLoading(false);
      return true;
    }
  };

  useEffect(() => {
    if (!id) return;

    let interval: ReturnType<typeof setTimeout>;
    const poll = async () => {
      const stop = await fetchStatus();
      if (!stop) {
        interval = setTimeout(poll, 5000);
      }
    };

    poll();
    return () => clearTimeout(interval);
  }, [id]);

  return { transaction, loading, error };
};
