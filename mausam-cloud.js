(function () {
  'use strict';

  const config = window.MAUSAM_SUPABASE_CONFIG || {};
  const canConfigure = typeof config.url === 'string' && /^https:\/\/.+\.supabase\.co\/?$/i.test(config.url) &&
    typeof config.publishableKey === 'string' && config.publishableKey.trim().length > 20 &&
    window.supabase && typeof window.supabase.createClient === 'function';
  const client = canConfigure
    ? window.supabase.createClient(config.url, config.publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    })
    : null;

  function configured() {
    return Boolean(client);
  }

  async function currentUser() {
    if (!client) return null;
    const result = await client.auth.getUser();
    if (result.error) throw result.error;
    return result.data.user || null;
  }

  async function withUser(action) {
    const user = await currentUser();
    if (!user) return { skipped: true };
    return action(user);
  }

  async function sendMagicLink(email, displayName) {
    if (!client) return false;
    const redirectTo = window.location.origin + window.location.pathname + window.location.hash;
    const result = await client.auth.signInWithOtp({
      email: email,
      options: {
        emailRedirectTo: redirectTo,
        data: { display_name: String(displayName || '').trim().slice(0, 40) }
      }
    });
    if (result.error) throw result.error;
    return true;
  }

  async function signOut() {
    if (!client) return;
    const result = await client.auth.signOut();
    if (result.error) throw result.error;
  }

  async function syncState(state) {
    return withUser(async function (user) {
      const writes = [];
      const profile = state.profile || {};
      const location = state.location || {};
      const farmProfile = state.farmProfile || {};

      writes.push(client.from('profiles').upsert({
        id: user.id,
        display_name: String(profile.name || user.user_metadata?.display_name || 'Weather explorer').trim().slice(0, 40) || 'Weather explorer',
        role: profile.role || 'Farmer',
        language: profile.language || 'English',
        text_size: profile.textSize === 'large' ? 'large' : 'standard'
      }));

      if (location.name && Number.isFinite(Number(location.latitude)) && Number.isFinite(Number(location.longitude))) {
        writes.push(client.from('active_locations').upsert({
          user_id: user.id,
          name: String(location.name).slice(0, 120),
          latitude: Number(location.latitude),
          longitude: Number(location.longitude),
          country_code: String(location.countryCode || '').slice(0, 3).toUpperCase()
        }));
      }

      writes.push(client.from('farm_profiles').upsert({
        user_id: user.id,
        field_name: String(farmProfile.name || '').slice(0, 40),
        crop: farmProfile.crop || 'Rice',
        crop_stage: farmProfile.stage || 'Sowing / transplanting'
      }));

      const tasks = Array.isArray(state.tasks) ? state.tasks : [];
      if (tasks.length) {
        writes.push(client.from('farm_tasks').upsert(tasks.slice(0, 30).map(function (task) {
          return {
            user_id: user.id,
            id: String(task.id).slice(0, 100),
            task_text: String(task.text || '').slice(0, 110),
            is_done: Boolean(task.done)
          };
        }), { onConflict: 'user_id,id' }));
      }

      const observations = Array.isArray(state.observations) ? state.observations : [];
      if (observations.length) {
        writes.push(client.from('field_observations').upsert(observations.slice(0, 40).map(function (report) {
          return {
            user_id: user.id,
            id: String(report.id).slice(0, 100),
            observation_type: String(report.type || 'Other field condition'),
            area: String(report.area || '').slice(0, 60),
            observation_text: String(report.text || '').slice(0, 280),
            helpful_count: Math.max(0, Number(report.helpful) || 0),
            observed_at: report.createdAt || new Date().toISOString()
          };
        }), { onConflict: 'user_id,id' }));
      }

      const results = await Promise.all(writes);
      const failed = results.find(function (result) { return result.error; });
      if (failed) throw failed.error;
      return { synced: true };
    });
  }

  async function hydrateState() {
    return withUser(async function (user) {
      const results = await Promise.all([
        client.from('profiles').select('display_name, role, language, text_size, updated_at').eq('id', user.id).maybeSingle(),
        client.from('active_locations').select('name, latitude, longitude, country_code, updated_at').eq('user_id', user.id).maybeSingle(),
        client.from('farm_profiles').select('field_name, crop, crop_stage, updated_at').eq('user_id', user.id).maybeSingle(),
        client.from('farm_tasks').select('id, task_text, is_done, created_at, updated_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(30),
        client.from('field_observations').select('id, observation_type, area, observation_text, helpful_count, observed_at, updated_at').eq('user_id', user.id).order('observed_at', { ascending: false }).limit(40)
      ]);
      const failed = results.find(function (result) { return result.error; });
      if (failed) throw failed.error;

      const profile = results[0].data;
      const location = results[1].data;
      const farmProfile = results[2].data;
      const tasks = results[3].data || [];
      const observations = results[4].data || [];

      return {
        hydrated: true,
        data: {
          profile: profile ? {
            name: profile.display_name,
            role: profile.role,
            language: profile.language,
            textSize: profile.text_size,
            updatedAt: profile.updated_at
          } : null,
          location: location ? {
            name: location.name,
            latitude: location.latitude,
            longitude: location.longitude,
            countryCode: location.country_code,
            updatedAt: location.updated_at
          } : null,
          farmProfile: farmProfile ? {
            name: farmProfile.field_name,
            crop: farmProfile.crop,
            stage: farmProfile.crop_stage,
            updatedAt: farmProfile.updated_at
          } : null,
          tasks: tasks.map(function (task) {
            return { id: task.id, text: task.task_text, done: task.is_done, createdAt: task.created_at, updatedAt: task.updated_at };
          }),
          observations: observations.map(function (observation) {
            return {
              id: observation.id,
              type: observation.observation_type,
              area: observation.area,
              text: observation.observation_text,
              helpful: observation.helpful_count,
              createdAt: observation.observed_at,
              updatedAt: observation.updated_at
            };
          })
        }
      };
    });
  }

  function onAuthChange(callback) {
    if (!client) return { unsubscribe: function () {} };
    const listener = client.auth.onAuthStateChange(function (event, session) {
      callback(session ? session.user : null, event);
    });
    return listener.data.subscription;
  }

  window.mausamCloud = Object.freeze({
    isConfigured: configured,
    sendMagicLink: sendMagicLink,
    signOut: signOut,
    syncState: syncState,
    hydrateState: hydrateState,
    onAuthChange: onAuthChange
  });
}());
