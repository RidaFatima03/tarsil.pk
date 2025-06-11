"use client";

import { Helmet, HelmetProvider } from 'react-helmet-async';
import { JSX, useEffect } from 'react';

type Props = {
    description?: string,
    children: JSX.Element | JSX.Element[];
    title?: string
}

const PageContainer = ({ title, description, children}: Props) => {

    useEffect(() => {
        document.title = title || "Tarsil Cloud App";

        if (description) {
            const metaDescription = document.querySelector("meta[name='description']");
            if (metaDescription) {
                metaDescription.setAttribute("content", description);
            }
            else {
                const meta = document.createElement("meta");
                meta.name = "description";
                meta.content = description;
                document.head.appendChild(meta);
            }
        }
    }, [title, description]);

    return (
        <HelmetProvider>
            <div>
                <Helmet>
                    <title>{title}</title>
                    <meta name="description" content={description} />
                </Helmet>
                {children}
            </div>
        </HelmetProvider>
    );
};

export default PageContainer;