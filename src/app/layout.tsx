import Layout from "@/components/Layout";
import Providers from "@/components/Providers";
import { buildMenu } from "@/lib/menu-builder";
import { cookies } from "next/headers";

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("sessionId")?.value;

    const menuItems = sessionId ? await buildMenu(sessionId) : [];

    return (
        <html lang="en">
            <body>
                <Providers>
                    <Layout sessionId={sessionId} menuItems={menuItems}>
                        {children}
                    </Layout>
                </Providers>
            </body>
        </html>
    );
}
