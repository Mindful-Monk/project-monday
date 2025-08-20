'use client'
import { useSession } from 'next-auth/react';
import Script from 'next/script';
import React, { useEffect, useState } from 'react'

const FeaturebaseAuth = () => {
    const [userHash, setUserHash] = useState<string | null>(null);
    const [userData, setUserData] = useState<any>(null);
    const { data: session } = useSession();
    const [credits, setCredits] = useState('false')


    async function getUserData() {
        try {
            const res = await fetch("/api/getUserData", {
                method: "GET",
                headers: { "Content-Type": "application/json" },
                cache: "no-store",
            });

            const result = await res.json();
            if (result.success) {
                setUserData(result.data);
            }

            if (result.data.credits > 2 && result.data.credits < 25) {     //condition for survey
                setCredits("true")
            }
            else {
                setCredits('false')
            }

            // console.log("Full response: ", result);
            return result;
        } catch (error) {
            console.log("Error getting user data", error);
        }
    }

    useEffect(() => {
        if (!session?.user?.id) return; // wait for session

        async function fetchData() {
            // 1. Fetch hash
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/featurebase-hash`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userIdentifier: session?.user.id })
            });
            const data = await res.json();
            setUserHash(data.userHash);

            // 2. Fetch user data from API
            await getUserData();
        }

        fetchData();
    }, [session?.user?.id]);


    return (
        <div>
            {userHash && userData && (
                <Script
                    src="https://do.featurebase.app/js/sdk.js"
                    strategy="afterInteractive"
                    onLoad={() => {
                        const win = window as any;
                        if (typeof win.Featurebase !== "function") {
                            win.Featurebase = function () {
                                (win.Featurebase.q = win.Featurebase.q || []).push(arguments);
                            };
                        }
                        win.Featurebase("identify", {
                            organization: "neamx",
                            email: userData.email,
                            name: userData.name,
                            id: userData._id,
                            userHash: userHash,
                            profilePicture: userData.avatar,

                            customFields: {
                                createdAt: userData.createdAt || "2025-07-30T18:11:13.773Z",
                                credits: credits.toString() || "false",
                            },
                        });
                    }}
                />
            )}
        </div>
    )
}

export default FeaturebaseAuth
