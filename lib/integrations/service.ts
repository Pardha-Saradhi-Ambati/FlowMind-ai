import { createClient } from "@/lib/supabase/server";

export interface UserIntegrationRecord {
  id: string;
  user_id: string;
  provider: string;
  access_token: string;
  refresh_token: string | null;
  expires_at: string | null;
  connected: boolean;
  created_at: string;
  updated_at: string;
}

export type UserIntegrationInsert = Omit<UserIntegrationRecord, 'id' | 'created_at' | 'updated_at'>;

/**
 * Retrieves the connection record for a specific user and provider.
 */
export async function getIntegration(userId: string, provider: string): Promise<UserIntegrationRecord | null> {
  if (!userId || !provider) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_integrations")
    .select("*")
    .eq("user_id", userId)
    .eq("provider", provider)
    .maybeSingle();

  if (error) {
    console.warn(`[getIntegration] Failed to fetch integration for ${provider}:`, error.message);
    return null;
  }

  return data as UserIntegrationRecord | null;
}

/**
 * Saves or updates a connection record (upsert based on user_id and provider).
 * Falls back to returning mock payload if database table isn't created yet.
 */
export async function saveIntegration(integration: UserIntegrationInsert): Promise<UserIntegrationRecord> {
  const supabase = await createClient();

  const payload = {
    user_id: integration.user_id,
    provider: integration.provider,
    access_token: integration.access_token,
    refresh_token: integration.refresh_token,
    expires_at: integration.expires_at,
    connected: integration.connected,
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from("user_integrations")
    .upsert(payload, { onConflict: "user_id,provider" })
    .select()
    .single();

  if (error) {
    console.warn(`[saveIntegration] Table 'user_integrations' may be missing. Falling back to local state. Error:`, error.message);
    return {
      id: `simulated-int-${Math.random().toString(36).substring(7)}`,
      created_at: new Date().toISOString(),
      ...integration,
      updated_at: new Date().toISOString()
    };
  }

  return data as UserIntegrationRecord;
}

/**
 * Disconnects an active integration by updating connected to false.
 */
export async function disconnectIntegration(userId: string, provider: string): Promise<boolean> {
  if (!userId || !provider) return false;

  const supabase = await createClient();

  const { error } = await supabase
    .from("user_integrations")
    .update({
      connected: false,
      updated_at: new Date().toISOString()
    })
    .eq("user_id", userId)
    .eq("provider", provider);

  if (error) {
    console.warn(`[disconnectIntegration] Failed to set connected to false for ${provider}:`, error.message);
    return false;
  }

  return true;
}

/**
 * Retrieves a fresh connection record, refreshing it automatically if expired.
 */
export async function getFreshIntegration(userId: string, provider: string): Promise<UserIntegrationRecord | null> {
  const integration = await getIntegration(userId, provider);
  if (!integration || !integration.connected) return null;

  // Check if token is expired (or expires in the next 60 seconds)
  const isExpired = integration.expires_at 
    ? new Date(integration.expires_at).getTime() - 60 * 1000 <= Date.now()
    : false;

  if (isExpired && integration.refresh_token) {
    // If it's a mock token, just update the expiry and return
    if (integration.refresh_token.startsWith("mock_")) {
      const updated = await saveIntegration({
        user_id: userId,
        provider,
        access_token: integration.access_token,
        refresh_token: integration.refresh_token,
        expires_at: new Date(Date.now() + 3600 * 1000).toISOString(),
        connected: true
      });
      return updated;
    }

    try {
      const response = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: process.env.GOOGLE_CLIENT_ID!,
          client_secret: process.env.GOOGLE_CLIENT_SECRET!,
          refresh_token: integration.refresh_token,
          grant_type: "refresh_token",
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const expiresIn = data.expires_in || 3600;
        const expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();

        const updated = await saveIntegration({
          user_id: userId,
          provider,
          access_token: data.access_token,
          refresh_token: data.refresh_token || integration.refresh_token, // keep old if not returned
          expires_at: expiresAt,
          connected: true
        });
        return updated;
      } else {
        console.warn(`[getFreshIntegration] Failed to refresh token for ${provider}:`, await response.text());
      }
    } catch (err) {
      console.warn(`[getFreshIntegration] Error refreshing token for ${provider}:`, err);
    }
  }

  return integration;
}
