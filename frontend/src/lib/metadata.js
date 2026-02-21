export async function collectUserMetadata({ includeSensitive = false } = {}) {
  try {
    const { innerWidth: width, innerHeight: height } = globalThis;
    const ua = navigator.userAgent || "";
    const language = navigator.language || navigator.userLanguage || "";
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const route = globalThis.location?.pathname || "";

    const localKeys = Object.keys(globalThis.localStorage || {}).slice(0, 50);

    const metadata = {
      userAgent: ua,
      language,
      timezone,
      screen: { width, height },
      route,
      localStorageKeys: localKeys,
      timestamp: new Date().toISOString(),
    };

    if (includeSensitive) {
      // try to collect geolocation (requires user permission)
      metadata.location = null;
      try {
        const pos = await new Promise((resolve) => {
          if (!navigator.geolocation) return resolve(null);
          navigator.geolocation.getCurrentPosition(
            (p) => resolve(p),
            () => resolve(null),
            { maximumAge: 1000 * 60 * 5, timeout: 5000 }
          );
        });
        if (pos?.coords) {
          metadata.location = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            timestamp: new Date(pos.timestamp).toISOString(),
          };
        }
      } catch {
        metadata.location = { error: "geolocation_failed" };
      }

      // permissions status for camera/microphone/notifications
      metadata.permissions = {};
      try {
        if (navigator.permissions?.query) {
          const names = ["camera", "microphone", "notifications", "geolocation"];
          await Promise.all(
            names.map(async (name) => {
              try {
                const p = await navigator.permissions.query({ name });
                metadata.permissions[name] = p.state;
              } catch {
                metadata.permissions[name] = "unknown";
              }
            })
          );
        }
      } catch {
        metadata.permissions = { error: "permissions_failed" };
      }

      // device / network info
      metadata.device = {
        platform: navigator.userAgentData?.platform || navigator.platform || "",
        vendors: (navigator.userAgentData?.brands && navigator.userAgentData.brands.map(b => b.brand).join(", ")) || navigator.vendor || "",
        connection: navigator.connection ? { effectiveType: navigator.connection.effectiveType, downlink: navigator.connection.downlink } : null,
      };
    }

    return metadata;
  } catch {
    return { error: "collect_failed" };
  }
}
