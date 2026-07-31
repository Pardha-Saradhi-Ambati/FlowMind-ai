const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jtebrhzypweogmeauijg.supabase.co';
const supabaseKey = 'sb_publishable_lBT_n7CHrLvWwJyP05Sl-w_1cdEokNv'; // Anon Key

async function test() {
  console.log("Initializing Supabase client...");
  // Disable persistSession to run as a clean client script
  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false }
  });

  const email = `flowpilot_test_${Math.floor(Math.random() * 100000)}@gmail.com`;
  const password = 'Password123!';
  console.log(`Signing up test user: ${email}`);

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password
  });

  if (signUpError) {
    console.error("Sign up failed:", signUpError.message);
    return;
  }

  const session = signUpData.session;
  const user = signUpData.user;
  console.log("Signed up successfully! User ID:", user.id);

  // Authenticate future requests using the returned session access_token
  const authClient = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
    global: {
      headers: {
        Authorization: `Bearer ${session ? session.access_token : ''}`
      }
    }
  });

  console.log("Selecting from workflows as authenticated...");
  const { data: wfData, error: wfError } = await authClient.from('workflows').select('*').limit(2);
  console.log("Workflows error:", wfError ? wfError.message : "None");
  console.log("Workflows data:", wfData);

  console.log("Selecting from workflow_runs as authenticated...");
  const { data: runData, error: runError } = await authClient.from('workflow_runs').select('*').limit(2);
  console.log("Workflow runs error:", runError ? runError.message : "None");
  console.log("Workflow runs data:", runData);
}

test().catch(console.error);
