export const isMediaUrl = (url: string | null): url is string => {
  const baseUrl = process.env.MEDIA_PUBLIC_BASE_URL;
  return Boolean(url && baseUrl && url.startsWith(`${baseUrl}/`));
};
