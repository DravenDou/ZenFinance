/*
  # Transacciones recurrentes y funcion de tendencia de balance

  1. Columnas nuevas en `transactions`
    - `is_recurring` (boolean) - Indica si la transaccion es recurrente
    - `recurrence_type` (text) - Tipo: 'weekly' o 'monthly'
    - `next_due_date` (date) - Proxima fecha de generacion automatica
    - `parent_recurring_id` (uuid) - Referencia a la transaccion recurrente padre

  2. Funciones nuevas
    - `generate_recurring_transactions()` - Genera transacciones pendientes automaticamente
    - `get_balance_trend(p_months int)` - Retorna la evolucion del balance por mes

  3. Seguridad
    - Las columnas nuevas heredan las politicas RLS existentes de `transactions`
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'is_recurring'
  ) THEN
    ALTER TABLE transactions ADD COLUMN is_recurring boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'recurrence_type'
  ) THEN
    ALTER TABLE transactions ADD COLUMN recurrence_type text DEFAULT NULL;
    ALTER TABLE transactions ADD CONSTRAINT check_recurrence_type
      CHECK (recurrence_type IS NULL OR recurrence_type IN ('weekly', 'monthly'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'next_due_date'
  ) THEN
    ALTER TABLE transactions ADD COLUMN next_due_date date DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'parent_recurring_id'
  ) THEN
    ALTER TABLE transactions ADD COLUMN parent_recurring_id uuid DEFAULT NULL REFERENCES transactions(id);
  END IF;
END $$;

CREATE OR REPLACE FUNCTION generate_recurring_transactions()
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  rec RECORD;
  generated_count int := 0;
  new_date date;
BEGIN
  FOR rec IN
    SELECT * FROM transactions
    WHERE is_recurring = true
      AND next_due_date IS NOT NULL
      AND next_due_date <= CURRENT_DATE
      AND user_id = auth.uid()
  LOOP
    INSERT INTO transactions (user_id, account_id, category_id, amount, description, transaction_date, parent_recurring_id)
    VALUES (rec.user_id, rec.account_id, rec.category_id, rec.amount, rec.description, rec.next_due_date, rec.id);

    new_date := CASE rec.recurrence_type
      WHEN 'weekly' THEN rec.next_due_date + interval '7 days'
      WHEN 'monthly' THEN rec.next_due_date + interval '1 month'
    END;

    UPDATE transactions SET next_due_date = new_date WHERE id = rec.id;

    generated_count := generated_count + 1;
  END LOOP;

  RETURN generated_count;
END;
$$;

CREATE OR REPLACE FUNCTION get_balance_trend(p_months int DEFAULT 4)
RETURNS TABLE(month_label text, month_date date, income numeric, expenses numeric, net numeric, cumulative_balance numeric)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  start_date date;
  running_balance numeric := 0;
  rec RECORD;
BEGIN
  start_date := date_trunc('month', CURRENT_DATE) - (p_months - 1 || ' months')::interval;

  FOR rec IN
    SELECT
      to_char(date_trunc('month', gs.m), 'YYYY-MM-DD')::date as m_date,
      to_char(gs.m, 'Mon YYYY') as m_label,
      COALESCE(SUM(CASE WHEN t.amount > 0 THEN t.amount ELSE 0 END), 0) as m_income,
      COALESCE(SUM(CASE WHEN t.amount < 0 THEN ABS(t.amount) ELSE 0 END), 0) as m_expenses,
      COALESCE(SUM(t.amount), 0) as m_net
    FROM generate_series(start_date, date_trunc('month', CURRENT_DATE), '1 month'::interval) gs(m)
    LEFT JOIN transactions t
      ON date_trunc('month', t.transaction_date) = date_trunc('month', gs.m)
      AND t.user_id = auth.uid()
    GROUP BY gs.m
    ORDER BY gs.m
  LOOP
    running_balance := running_balance + rec.m_net;
    month_label := rec.m_label;
    month_date := rec.m_date;
    income := rec.m_income;
    expenses := rec.m_expenses;
    net := rec.m_net;
    cumulative_balance := running_balance;
    RETURN NEXT;
  END LOOP;
END;
$$;