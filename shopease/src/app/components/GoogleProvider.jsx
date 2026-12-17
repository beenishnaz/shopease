"use client";

import { GoogleOAuthProvider } from "@react-oauth/google";

// Google authentication ko app mein available karna
export default function GoogleProvider({ children }) {
    return (
        <GoogleOAuthProvider
            clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
        >
            {children}
        </GoogleOAuthProvider>
    );
}