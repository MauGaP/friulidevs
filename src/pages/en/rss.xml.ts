import type { APIRoute } from 'astro';
import { magazineFeed } from '../../lib/rss';

export const GET: APIRoute = ({ site }) => magazineFeed('en', site);
