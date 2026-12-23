// Revisa si una contraseña aparece en filtraciones conocidas (HaveIBeenPwned, API gratuita).
// Solo se envían los primeros 5 caracteres del hash SHA-1; la contraseña nunca sale del navegador.
export async function sha1Hex(texto: string): Promise<string> {
  const bytes = new TextEncoder().encode(texto);
  const digest = await crypto.subtle.digest('SHA-1', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

// Devuelve cuántas veces apareció la contraseña en filtraciones (0 si no aparece).
// Si la API no responde, devuelve null: no bloquea el registro, pero lo informa.
export async function vecesFiltrada(
  password: string,
  fetchFn: typeof fetch = fetch,
): Promise<number | null> {
  const hash = await sha1Hex(password);
  const prefijo = hash.slice(0, 5);
  const sufijo = hash.slice(5);
  try {
    const res = await fetchFn(`https://api.pwnedpasswords.com/range/${prefijo}`, {
      headers: { 'Add-Padding': 'true' },
    });
    if (!res.ok) return null;
    const texto = await res.text();
    for (const linea of texto.split('\n')) {
      const [suf, cuenta] = linea.trim().split(':');
      if (suf === sufijo) return Number(cuenta) || 0;
    }
    return 0;
  } catch {
    return null;
  }
}
