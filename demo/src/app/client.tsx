'use client';

import { useEffect, useState } from 'react';

import Image from 'next/image';

import { getFromServer } from './action';

export function Client({ server }) {
    const [json, setJson] = useState<string>();
    const [action, setAction] = useState<string>();
    const [cookie, setCookie] = useState<string>();

    useEffect(() => {
        console.log('Fetch');

        void (async () => {
            try {
                const res = await fetch('/test', { method: 'POST', body: 'Hello from frontend!' });
                setJson(await res.json());
                // after the route handler set its cookies
                setCookie(document.cookie);
            } catch (err) {
                console.error(err);
            }
        })();
    }, []);

    useEffect(() => {
        void (async () => {
            try {
                setAction(await getFromServer());
            } catch (err) {
                console.error(err);
            }
        })();
    }, []);

    return (
        <div className="prose p-4 prose-sm max-w-none">
            <h3 className="text-xl">Server Page</h3>
            <p>
                <code>{server}</code>
            </p>

            <h3>Server Action</h3>
            <p>{action}</p>

            <h3 className="text-xl">Frontend cookie (after load)</h3>
            <p>{cookie}</p>

            <h3 className="text-xl">Route Handler API response</h3>
            <pre className="text-xs">
                <code>{JSON.stringify(json, null, 2)}</code>
            </pre>

            <h3 className="text-xl">Next.js Image</h3>
            <p>
                <Image src="/image.png" width={500} height={210} alt="Local Image" />
            </p>
            <p>
                <small>⬇️ Should be the same after reload (cached by Next.js)</small>
                <br />
                <Image src="https://placehold.co/1000x420.png" width={500} height={210} alt="Remote Image" />
            </p>
        </div>
    );
}
