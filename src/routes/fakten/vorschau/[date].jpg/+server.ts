import { readFileSync } from 'node:fs';
import { error } from '@sveltejs/kit';
import sharp from 'sharp';
import { facts, previewImage } from '#lib/server/facts.ts';
import layout from '../../../layout.css?raw';
import type { RequestHandler } from './$types';

/**
 * The image a shared link previews, as a JPEG, because WhatsApp, Facebook, LinkedIn, iMessage and
 * Slack show no AVIF there. Written at build time beside the fact images — the prerenderer finds
 * each one by following the fact page's `og:image`, so no `entries` list is needed — at the size
 * `previewImage` chose, so the page's `og:image:width` and `height` hold. JPEG has no alpha, so a
 * transparent image is flattened onto the dark theme's `--bgColor-default`, whichever theme it
 * was made for — read out of layout.css, so it follows the next copy of Primer's colors.
 */
export const prerender = true;

const ground = /prefers-color-scheme: dark[^@]*?--bgColor-default:\s*(#[0-9a-f]{6})/i.exec(
	layout
)?.[1];
if (!ground) throw new Error('layout.css names no dark `--bgColor-default`');

export const GET: RequestHandler = async ({ params }) => {
	const fact = facts().get(params.date);
	const image = fact === undefined ? undefined : previewImage(fact);
	if (!image) error(404);
	const file = readFileSync(`static/${image.href}`);
	// libvips refuses the major brand `avis`, though avifenc stores an animation's first frame as
	// a still item too and lists `avif` among the compatible brands. Read that way, it decodes.
	if (file.toString('latin1', 8, 12) === 'avis') file.write('avif', 8, 'latin1');
	const jpeg = await sharp(file)
		.resize(image.width, image.height, { fit: 'fill' })
		.flatten({ background: ground })
		.jpeg({ quality: 75, mozjpeg: true })
		.toBuffer();
	return new Response(new Uint8Array(jpeg), { headers: { 'content-type': 'image/jpeg' } });
};
