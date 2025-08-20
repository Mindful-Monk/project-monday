"use client";

import { useEffect } from "react";
import Script from "next/script";

const FeaturebaseSurvey = () => {

  useEffect(() => {
    const win = window as any;

    // Prevent double initialization (React Strict Mode mounts twice in dev)
    if (win.__featurebaseInitialized) return;
    win.__featurebaseInitialized = true;

    // Create queue function if not loaded
    if (typeof win.Featurebase !== "function") {
      win.Featurebase = function () {
        (win.Featurebase.q = win.Featurebase.q || []).push(arguments);
      };
    }

    // Initialize the survey widget
    win.Featurebase(
      "initialize_survey_widget",
      {
        organization: "neamx",
        placement: "bottom-left",
        theme: "",
        // email: "nitinkaithvar@gmail.com", // Optional
        locale: "en",
        // jwtToken: "token", // Optional: Use only if you have secure auth
      },
      (err: any) => {
        if (err) {
          console.error("[Featurebase SDK] Survey initialization error:", err);
        } else {
          console.log("[Featurebase SDK] Survey widget initialized");
        }
      }
    );

  }, []);
  

  return <Script src="https://do.featurebase.app/js/sdk.js" id="featurebase-sdk" />;
};

export default FeaturebaseSurvey;
