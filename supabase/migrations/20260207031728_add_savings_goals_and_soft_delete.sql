/*
  # Add Savings Goals and Soft Delete Support

  ## 1. New Tables
    - `savings_goals`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `name` (text) - Name of the savings goal
      - `target_amount` (decimal) - Target amount to save
      - `current_amount` (decimal) - Current amount saved
      - `deadline` (date) - Target date to reach the goal
      - `created_at` (timestamptz) - When the goal was created
      - `updated_at` (timestamptz) - When the goal was last updated

  ## 2. Modified Tables
    - `transactions`
      - Add `deleted_at` (timestamptz, nullable) - Timestamp for soft delete
      - Add `deleted_by` (uuid, nullable) - User who deleted the transaction

  ## 3. Security
    - Enable RLS on `savings_goals` table
    - Add policies for authenticated users to manage their own savings goals
    - Users can only read/modify savings goals they own
*/

-- Add soft delete columns to transactions table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'deleted_at'
  ) THEN
    ALTER TABLE transactions ADD COLUMN deleted_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transactions' AND column_name = 'deleted_by'
  ) THEN
    ALTER TABLE transactions ADD COLUMN deleted_by uuid REFERENCES auth.users(id);
  END IF;
END $$;

-- Create savings_goals table
CREATE TABLE IF NOT EXISTS savings_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  target_amount decimal(12, 2) NOT NULL CHECK (target_amount > 0),
  current_amount decimal(12, 2) DEFAULT 0 CHECK (current_amount >= 0),
  deadline date NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on savings_goals
ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;

-- Policies for savings_goals
CREATE POLICY "Users can view own savings goals"
  ON savings_goals FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own savings goals"
  ON savings_goals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own savings goals"
  ON savings_goals FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own savings goals"
  ON savings_goals FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_savings_goals_user_id ON savings_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_deleted_at ON transactions(deleted_at);

-- Update updated_at timestamp function for savings_goals
CREATE OR REPLACE FUNCTION update_savings_goals_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS update_savings_goals_updated_at_trigger ON savings_goals;
CREATE TRIGGER update_savings_goals_updated_at_trigger
  BEFORE UPDATE ON savings_goals
  FOR EACH ROW
  EXECUTE FUNCTION update_savings_goals_updated_at();