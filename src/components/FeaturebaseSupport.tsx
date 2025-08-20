"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import { useSession } from "next-auth/react";

const FeaturebaseSupport = () => {
  const { data: session, status } = useSession();
  const [userHash, setUserHash] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHash() {
      if (!session?.user?.id) return; // only fetch if logged in

      try {
        const res = await fetch("/api/featurebase-hash", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userIdentifier: session.user.id }),
        });
        const data = await res.json();
        setUserHash(data.userHash);
      } catch (err) {
        console.error("Error fetching Featurebase hash:", err);
      }
    }

    fetchHash();
  }, [session?.user?.id]);

  useEffect(() => {
    const win = window as any;

    if (typeof win.Featurebase !== "function") {
      win.Featurebase = function () {
        (win.Featurebase.q = win.Featurebase.q || []).push(arguments);
      };
    }

    // Base config (always load the widget)
    const config: Record<string, any> = {
      appId: "689f9a1a04f5d5e470ab3df3",
      theme: "dark",
      language: "en",
    };

    // If logged in, add identification
    if (session?.user?.id && userHash) {
      config.email = session.user.email;
      config.userId = session.user.id;
      config.userHash = userHash;
      config.name = session.user.name || "";
      config.profilePicture = session.user.image || "";
    }

    win.Featurebase("boot", config);
  }, [session, userHash]);

  return (
    <>
      <Script
        src="https://do.featurebase.app/js/sdk.js"
        id="featurebase-sdk"
        strategy="afterInteractive"
      />
    </>
  );
};

export default FeaturebaseSupport;
