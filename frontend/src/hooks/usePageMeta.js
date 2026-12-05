import { useEffect } from "react";

const SITE_URL = "https://xdev-club.onrender.com";
const DEFAULT_TITLE = "XDEV Club — Build what's next";
const DEFAULT_DESCRIPTION =
  "XDEV Club — a student developer collective. Workshops, competitions, and a community of builders.";
const DEFAULT_IMAGE = `${SITE_URL}/og.png`;

function upsertMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonical(href) {
  let element = document.head.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

/**
 * Keep the document title, social cards, and canonical URL in sync with
 * the current public route. Public pages call this with their own copy;
 * admin and error routes pass `noindex: true`.
 */
export function usePageMeta({
  title,
  description,
  path,
  image,
  type = "website",
  noindex = false,
} = {}) {
  useEffect(() => {
    const resolvedTitle = title || DEFAULT_TITLE;
    const resolvedDescription = description || DEFAULT_DESCRIPTION;
    const resolvedPath =
      path || (typeof window !== "undefined" ? window.location.pathname : "/");
    const url = `${SITE_URL}${resolvedPath}`;
    const resolvedImage = image
      ? image.startsWith("http")
        ? image
        : `${SITE_URL}${image}`
      : DEFAULT_IMAGE;

    document.title = resolvedTitle;
    upsertMeta("name", "description", resolvedDescription);
    upsertMeta("name", "robots", noindex ? "noindex,nofollow" : "index,follow");
    upsertMeta("property", "og:title", resolvedTitle);
    upsertMeta("property", "og:description", resolvedDescription);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:image", resolvedImage);
    upsertMeta("property", "og:image:alt", "XDEV Club landing page");
    upsertMeta("property", "og:site_name", "XDEV Club");
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", resolvedTitle);
    upsertMeta("name", "twitter:description", resolvedDescription);
    upsertMeta("name", "twitter:image", resolvedImage);
    upsertCanonical(url);
  }, [title, description, path, image, type, noindex]);
}
