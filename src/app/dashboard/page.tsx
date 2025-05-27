"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RightsPage() {
    const [rights, setRights] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const router = useRouter();

    useEffect(() => {
        async function fetchRights() {
            const sessionId = localStorage.getItem("sessionId");

            if (!sessionId) {
                router.push("/");
                return;
            }

            try {
                const response = await fetch(`/api/rights/list?sessionId=${sessionId}`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch rights");
                }

                setRights(data.rights);
            } catch (error) {
                console.error("Error fetching rights:", error);
                setError("Failed to load rights. Please try again.");
            } finally {
                setIsLoading(false);
            }
        }

        fetchRights();

    }, [router])

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
            );
    }
        
    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="text-center">
                <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
                <p className="text-gray-700 mb-6">{error}</p>
                <button
                    onClick={() => router.push('/login')}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                    Back to Login
                </button>
                </div>
            </div>
        );
    }
        
    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Your Access Rights</h1>
                
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6">
                <h2 className="text-lg leading-6 font-medium text-gray-900">
                Rights Information
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                These are the system rights assigned to your account.
                </p>
            </div>
                
            <div className="border-t border-gray-200">
                {rights.length > 0 ? (
                    <div className="p-4">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {rights.map((right) => (
                            <div key={right} className="bg-indigo-50 p-3 rounded-md">
                                <span className="text-indigo-700 font-semibold">Right ID: {right}</span>
                            </div>
                        ))}
                        </div>
                    </div>
                ) : (
                    <div className="px-4 py-5 sm:p-6 text-center">
                        <p className="text-gray-500">You don&apos;t have any assigned rights.</p>
                    </div>
                )}
            </div>
            </div>
                
            <div className="mt-6 flex justify-center">
                <button
                    onClick={() => router.push('/dashboard')}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                    Go to Dashboard
                </button>
            </div>
        </div>
        </div>
    );
}