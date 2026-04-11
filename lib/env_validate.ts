export function validateEnv() {
  const required = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ];
  
  for (const key of required) {
    if (!process.env[key]) {
      console.warn(`WARNING: Missing required environment variable: ${key}`);
      // Throwing error in browser client might crash the whole app silently before hydration. 
      // It's safer to just warn for development MVP unless specifically requested to throw.
    }
  }
}
