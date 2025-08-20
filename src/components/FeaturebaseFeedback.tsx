"use client";
import { useEffect } from "react";
import Script from "next/script";

const FeaturebaseFeedback = () => {
    useEffect(() => {
        const win = window as any;

        if (typeof win.Featurebase !== "function") {
            win.Featurebase = function () {
                (win.Featurebase.q = win.Featurebase.q || []).push(arguments);
            };
        }
        win.Featurebase("init_embed_widget", {
            organization: "neamx",

            embedOptions: {
                path: "/",
                filters: "",
            },

            stylingOptions: {
                theme: "",
                hideMenu: true,
                hideLogo: true,
            },
        });
    }, []);

    return (
        <>
            <Script src="https://do.featurebase.app/js/sdk.js" id="featurebase-sdk" />
            <div data-featurebase-embed></div>
        </>
    );
};

export default FeaturebaseFeedback;