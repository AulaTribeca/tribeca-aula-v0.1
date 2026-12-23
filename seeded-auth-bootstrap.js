/* Tribeca Aula v226 · activación de cuentas preautorizadas */
(() => {
  'use strict';

  // The same pinned browser build is available on both CDNs. Start loading
  // while the application scripts download, without blocking the HTML parser.
  const sdkPaths = [
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js',
    'https://unpkg.com/@supabase/supabase-js@2.121.0/dist/umd/supabase.js'
  ];

  function loadSdk(src) {
    return new Promise(resolve => {
      const script = document.createElement('script');
      const finish = () => {
        clearTimeout(timer);
        script.onload = script.onerror = null;
        script.remove();
        resolve(typeof window.supabase?.createClient === 'function' ? window.supabase : null);
      };
      const timer = setTimeout(finish, 4500);
      script.onload = script.onerror = finish;
      script.crossOrigin = 'anonymous';
      script.referrerPolicy = 'no-referrer';
      script.src = src;
      document.head.appendChild(script);
    });
  }

  const sdkReady = (async () => {
    for (const src of sdkPaths) {
      const sdk = await loadSdk(src);
      if (sdk) return sdk;
    }
    return null;
  })();

  function storedPassword(username, password) {
    const raw = String(password || '');
    if (raw.length >= 6) return raw;
    return `Tribeca-${String(username || '').trim().toLowerCase()}-${raw}`;
  }

  // Wrap the instance only. Some UMD builds expose read-only exports.
  window.tribecaCreateAuthClient = async function (...args) {
    const sdk = await sdkReady;
    if (!sdk) return null;
    const client = sdk.createClient(...args);
    const originalSignIn = client?.auth?.signInWithPassword?.bind(client.auth);
    if (!originalSignIn) return client;

    client.auth.signInWithPassword = async function tribecaSignInV226(credentials = {}) {
      const first = await originalSignIn(credentials);
      if (!first?.error) return first;

      const email = String(credentials?.email || '').trim().toLowerCase();
      const password = String(credentials?.password || '');
      if (password.length < 4 || !email.endsWith('@tribecaaula.test')) return first;

      const username = email.slice(0, -'@tribecaaula.test'.length);
      if (!username) return first;

      let infoResult;
      try {
        infoResult = await client.rpc('tribeca_seeded_signup_info_v226', { p_username: username });
      } catch (_error) {
        return first;
      }

      const info = infoResult?.data || null;
      if (infoResult?.error || !info?.allowed || String(info?.email || '').trim().toLowerCase() !== email) {
        return first;
      }

      const internalPassword = storedPassword(username, password);
      try {
        const signup = await client.auth.signUp({
          email,
          password: internalPassword,
          options: {
            data: {
              username: String(info.username || username),
              full_name: String(info.full_name || username)
            }
          }
        });

        if (signup?.error) {
          const retry = await originalSignIn({ email, password: internalPassword });
          return retry?.error ? first : retry;
        }

        const activated = await originalSignIn({ email, password: internalPassword });
        return activated?.error ? first : activated;
      } catch (_error) {
        return first;
      }
    };

    return client;
  };
})();
