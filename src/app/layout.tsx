import Layout from "@/components/Layout";
import Providers from "@/components/Providers";
import { cookies } from "next/headers";

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("sessionId")?.value;

    return (
        <html lang="en">
            <body>
                <Providers>
                    <Layout sessionId={sessionId}>{children}</Layout>
                </Providers>
            </body>
        </html>
    );
}
