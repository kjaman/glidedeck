/** @type {import('next').NextConfig} */
export default {
  // next/image refuses SVG files unless told otherwise. Photos need no setting.
  images: { unoptimized: true },
};
