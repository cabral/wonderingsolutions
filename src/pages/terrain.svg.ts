import type { APIRoute } from 'astro';
import { contours, field } from '../lib/terrain';

// The contour field used as a CSS mask behind page heads and in the footer.
// A mask takes its colour from the element it sits on, so one file serves
// both themes. Built once, cached by the browser after the first page.
export const GET: APIRoute = () => {
  const paths = field.flatMap((hill) => contours(hill)).join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">` +
    `<path d="${paths}" fill="none" stroke="#000" stroke-width="1.25"/></svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
