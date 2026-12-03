import { describe, expect, it } from 'vitest';
import { factText, facts, parseFacts, previewImage, renderFact } from './facts';

describe('parseFacts', () => {
	it('reads single-line and block-scalar entries', () => {
		const facts = parseFacts(
			'2026-03-15: |\n  Ein **Fakt**.\n\n  Zweiter Absatz.\n2026-03-16: Kurz.\n'
		);
		expect([...facts.keys()]).toEqual(['2026-03-15', '2026-03-16']);
		expect(facts.get('2026-03-15')).toBe('Ein **Fakt**.\n\nZweiter Absatz.\n');
	});

	it('keeps date keys as strings under the default YAML 1.2 schema', () => {
		expect(parseFacts('2026-03-15: Ein Fakt.').has('2026-03-15')).toBe(true);
	});

	it('treats an empty file as no facts', () => {
		expect(parseFacts('').size).toBe(0);
	});

	it('accepts a real leap day', () => {
		expect(parseFacts('2024-02-29: Schalttag.').has('2024-02-29')).toBe(true);
	});

	it('rejects a document that is prose rather than a map of entries', () => {
		expect(() => parseFacts('Hier stehen noch keine Fakten.')).toThrow(/kein gültiges Format/);
	});

	it('rejects a duplicated date', () => {
		expect(() => parseFacts('2026-03-15: Erster\n2026-03-15: Zweiter\n')).toThrow(/fehlerhaft/);
	});

	it('names the offending key when a date is malformed', () => {
		expect(() => parseFacts('2026-3-15: Ein Fakt.')).toThrow(/2026-3-15/);
	});

	it('rejects a date that looks right but does not exist', () => {
		expect(() => parseFacts('2026-02-31: Ein Fakt.')).toThrow(/Ungültiges Datum/);
		expect(() => parseFacts('2026-02-29: Kein Schaltjahr.')).toThrow(/Ungültiges Datum/);
	});

	it('rejects an entry whose value is not text', () => {
		expect(() => parseFacts('2026-03-15:\n  fakt: verschachtelt\n')).toThrow(/kein Text/);
	});

	it('rejects an empty entry', () => {
		expect(() => parseFacts('2026-03-15: "   "')).toThrow(/leer/);
	});
});

describe('src/lib/facts.yaml', () => {
	// The real file, not a fixture. A bad entry would also fail `pnpm build`, but this fails first
	// and prints the German message naming the key, which is a far clearer signal in CI.
	it('parses and is not empty', () => {
		expect(facts().size).toBeGreaterThan(0);
	});

	// The images are in Git LFS, and a checkout without it substitutes a ~130-byte pointer file for
	// each one. `renderFact` measures every image and throws on a pointer or a mistyped path, naming
	// it, so rendering every entry here is what makes the gate notice before the build does.
	it('renders every entry, which measures every image', async () => {
		for (const [date, fact] of facts())
			await expect(renderFact(fact), date).resolves.toBeTypeOf('string');
	});
});

describe('renderFact', () => {
	it('renders CommonMark to HTML', async () => {
		expect(await renderFact('Ein **Fakt** mit [Link](https://example.com).')).toContain(
			'<strong>Fakt</strong>'
		);
	});

	it('links every image to its own file, which is how it opens at 100 %', async () => {
		expect(await renderFact('![Ein Bild](fakten/2026-03-06-1.avif)')).toContain(
			'<a href="fakten/2026-03-06-1.avif"><img src="fakten/2026-03-06-1.avif" alt="Ein Bild" width="1280" height="596"></a>'
		);
	});

	it('marks a light/dark pair for the stylesheet, lazy, and measures it without the fragment', async () => {
		const html = await renderFact(
			'![Hell](fakten/2026-03-06-1.avif#light-mode-only)\n' +
				'![Dunkel](fakten/2026-03-06-1.avif#dark-mode-only)'
		);
		expect(html).toContain(
			'<a href="fakten/2026-03-06-1.avif" data-theme-only="light"><img src="fakten/2026-03-06-1.avif" alt="Hell" loading="lazy" width="1280" height="596"></a>'
		);
		expect(html).toContain('<a href="fakten/2026-03-06-1.avif" data-theme-only="dark">');
	});

	it('fails on a theme image without its partner, even inside a link, naming the path', async () => {
		await expect(
			renderFact(
				'![Hell](fakten/2026-03-06-1.avif#light-mode-only)\n' +
					'[![Hell](fakten/2026-03-06-1.avif#light-mode-only)](https://example.com)\n' +
					'![Dunkel](fakten/2026-03-06-1.avif#dark-mode-only)'
			)
		).rejects.toThrow(/paarweise.*fakten\/2026-03-06-1\.avif#light-mode-only/);
	});

	it('lets an image inside a link open that link, without a zoom link of its own', async () => {
		expect(await renderFact('[![Vorschau](fakten/2026-03-06-1.avif)](https://example.com)')).toBe(
			'<p><a href="https://example.com"><img src="fakten/2026-03-06-1.avif" alt="Vorschau" width="1280" height="596"></a></p>\n'
		);
		await expect(
			renderFact(
				'[![Hell](fakten/2026-03-06-1.avif#light-mode-only)](https://example.com)\n' +
					'![Dunkel](fakten/2026-03-06-1.avif#dark-mode-only)'
			)
		).rejects.toThrow(/nicht verlinken.*fakten\/2026-03-06-1\.avif/);
	});

	it('fails on an image it cannot measure, naming the path', async () => {
		await expect(renderFact('![Fehlt](fakten/1999-01-01-1.jpg)')).rejects.toThrow(
			/fakten\/1999-01-01-1\.jpg/
		);
	});
});

describe('previewImage', () => {
	it('takes the first image, fitted inside 1200 px square', async () => {
		expect(
			await previewImage(
				'Ein Fakt.\n\n[![Erstes](fakten/2026-03-06-1.avif)](https://example.com) ![Zweites](fakten/2026-02-05-1.avif)'
			)
		).toEqual({
			href: 'fakten/2026-03-06-1.avif',
			alt: 'Erstes',
			width: 1200,
			height: 559
		});
		expect(await previewImage('![Hoch](fakten/2026-02-05-1.avif)')).toMatchObject({
			width: 531,
			height: 1200
		});
	});

	it('takes the dark image of a pair, whichever comes first', async () => {
		expect(
			await previewImage(
				'![Hell](fakten/2026-02-05-1.avif#light-mode-only)\n![Dunkel](fakten/2026-02-06-1.avif#dark-mode-only)'
			)
		).toEqual({
			href: 'fakten/2026-02-06-1.avif',
			alt: 'Dunkel',
			width: 250,
			height: 370
		});
	});

	it('has none for a fact without an image', async () => {
		expect(await previewImage('Nur Text, [mit Link](https://example.com).')).toBeUndefined();
	});
});

describe('factText', () => {
	const text = factText(
		'Ein **fetter** [Verweis](https://example.com "Titel") mit Golden\\_Gate & Co.\n\n' +
			'![Erstes Bild](fakten/a.avif)![Zweites Bild](fakten/b.avif)\n' +
			'_Foto: [Name](https://commons.wikimedia.org/wiki/File:A.avif), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)_\n\n' +
			'Vor 35\u00a0Jahren, 25\u202fMio.'
	);

	it('keeps the words and drops the markup and every link target', () => {
		expect(text).toContain('Ein fetter Verweis mit Golden_Gate & Co.');
		expect(text).not.toMatch(/strong|example|Titel|commons|creativecommons|\*|_Foto/);
		expect(text).toContain('Foto: Name, CC BY 4.0');
	});

	it('reads images as their alt text without welding neighbors together', () => {
		expect(text).toContain('Erstes Bild Zweites Bild Foto:');
	});

	it('separates paragraphs and keeps the no-break spaces', () => {
		expect(text).toContain('Co. Erstes');
		expect(text).toContain('Vor 35\u00a0Jahren, 25\u202fMio.');
	});

	// For the search, which weighs a picture's words lower. The credit is found by sitting straight
	// after an image, so the same emphasis elsewhere stays in the text.
	it('sets the alt texts and the credit aside when asked', () => {
		const aside: string[] = [];
		const prose = factText(
			'Ein _betontes_ Wort.\n\n![Erstes Bild](fakten/a.avif)![Zweites Bild](fakten/b.avif)\n' +
				'_Foto: [Name](https://commons.wikimedia.org/wiki/File:A.avif)_\n\n' +
				'[![Vorschau](fakten/c.avif)](https://example.com)\n_Szene: Name_\n\nDanach.',
			aside
		);
		expect(prose).toBe('Ein betontes Wort. Danach.');
		expect(aside).toEqual(['Erstes Bild', 'Zweites Bild', 'Foto: Name', 'Vorschau', 'Szene: Name']);
	});
});
