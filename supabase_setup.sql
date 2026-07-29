-- ====================================================================
-- FlowPilot AI Database Setup Script
-- Configure Row Level Security (RLS) policies for 'workflow_runs' table
-- ====================================================================

-- 1. Enable Row Level Security (RLS) on the 'workflow_runs' table
ALTER TABLE public.workflow_runs ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies if they exist to prevent conflicts
DROP POLICY IF EXISTS "Allow authenticated users to read their own runs" ON public.workflow_runs;
DROP POLICY IF EXISTS "Allow authenticated users to insert their own runs" ON public.workflow_runs;
DROP POLICY IF EXISTS "Allow authenticated users to update their own runs" ON public.workflow_runs;

-- 3. Create SELECT policy for authenticated users
CREATE POLICY "Allow authenticated users to read their own runs"
ON public.workflow_runs
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 4. Create INSERT policy for authenticated users
CREATE POLICY "Allow authenticated users to insert their own runs"
ON public.workflow_runs
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 5. Create UPDATE policy for authenticated users
CREATE POLICY "Allow authenticated users to update their own runs"
ON public.workflow_runs
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 6. Grant basic privileges to authenticated and anon roles on workflow_runs (just in case)
GRANT ALL ON TABLE public.workflow_runs TO authenticated;
GRANT ALL ON TABLE public.workflow_runs TO service_role;
