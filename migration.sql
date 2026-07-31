-- Idempotent schema migration for FlowPilot AI

-- 1. Alter public.workflow_runs to add columns if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'finished_at') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN finished_at TIMESTAMPTZ;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'summary') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN summary TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'page_count') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN page_count INTEGER;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'word_count') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN word_count INTEGER;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'file_name') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN file_name TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'drive_url') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN drive_url TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'drive_file_id') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN drive_file_id TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'drive_status') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN drive_status TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'email_status') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN email_status TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'recipient') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN recipient TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'subject') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN subject TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'sent_at') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN sent_at TIMESTAMPTZ;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'provider_response') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN provider_response JSONB;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflow_runs' AND column_name = 'error_message') THEN
        ALTER TABLE public.workflow_runs ADD COLUMN error_message TEXT;
    END IF;
END $$;

-- 2. Create index on workflow_runs user_id and started_at
CREATE INDEX IF NOT EXISTS idx_workflow_runs_user_id ON public.workflow_runs(user_id);
CREATE INDEX IF NOT EXISTS idx_workflow_runs_started_at ON public.workflow_runs(started_at DESC);

-- 3. Create execution_logs table if required
CREATE TABLE IF NOT EXISTS public.execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID REFERENCES public.workflow_runs(id) ON DELETE CASCADE,
    node_id TEXT,
    node_name TEXT,
    level TEXT,
    message TEXT,
    timestamp TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for execution_logs
ALTER TABLE public.execution_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated users to read logs" ON public.execution_logs;
CREATE POLICY "Allow authenticated users to read logs" ON public.execution_logs
    FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.workflow_runs 
            WHERE workflow_runs.id = execution_logs.run_id AND workflow_runs.user_id = auth.uid()
        )
    );

-- 4. Create uploaded_files table if required
CREATE TABLE IF NOT EXISTS public.uploaded_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    run_id UUID REFERENCES public.workflow_runs(id) ON DELETE SET NULL,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for uploaded_files
ALTER TABLE public.uploaded_files ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated users to access their files" ON public.uploaded_files;
CREATE POLICY "Allow authenticated users to access their files" ON public.uploaded_files
    FOR ALL TO authenticated USING (auth.uid() = user_id);
