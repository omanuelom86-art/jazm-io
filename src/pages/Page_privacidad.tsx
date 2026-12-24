import React from 'react';
import { Link } from 'react-router-dom';

// Marcador temporal: el texto legal se redacta y revisa después.
const Page_privacidad: React.FC = () => (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 p-6">
        <h1 className="font-headline text-2xl font-bold text-on-surface">Política de privacidad</h1>
        <p role="status" className="text-on-surface-variant">Este texto está en preparación y se publicará después de su revisión legal.</p>
        <Link to="/registro" className="font-semibold text-primary underline">Volver al registro</Link>
    </main>
);

export default Page_privacidad;
