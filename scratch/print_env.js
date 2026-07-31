console.log("Checking environment variables...");
for (const key of Object.keys(process.env)) {
  if (key.includes("SUPABASE") || key.includes("DB") || key.includes("POSTGRES") || key.includes("DATABASE")) {
    console.log(`${key}: ${process.env[key] ? 'PRESENTS (len=' + process.env[key].length + ')' : 'EMPTY'}`);
  }
}
