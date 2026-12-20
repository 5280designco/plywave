"use client";

/**
 * Lets an app swap the link and image elements Plywave components render (upstream#13).
 *
 * Without a provider, Plywave renders a plain `<a>` and `<img>`, so components work in any React app (Vite, Remix, Astro,
 * plain React). Wrap the app once to use your framework's or your own components instead:
 *
 *   import Link from "next/link";
 *   import Image from "next/image";
 *   import { PlywaveProvider } from "@/components/plywave/lib/plywave-provider";
 *
 *   <PlywaveProvider link={Link} image={Image}>{children}</PlywaveProvider>
 *
 * Any component that accepts these props works, such as a locale-aware Link from next-intl or a React Router Link
 * wrapped to map `href` to `to`.
 */
import { createContext, createElement, useContext, useMemo, type AnchorHTMLAttributes, type ComponentType, type ImgHTMLAttributes, type ReactNode, type Ref } from "react";

/** The props Plywave passes to a link: an href plus ordinary anchor attributes. */
export interface PlywaveLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
}

/**
 * The props Plywave passes to an image. A subset of next/image's props, so next/image can be passed as is: either `fill`
 * (cover the positioned parent) or `width` and `height`, plus `sizes` and `priority` as hints.
 */
export interface PlywaveImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "width" | "height" | "loading" | "srcSet"> {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** Fills the nearest positioned parent, like next/image's `fill`. */
  fill?: boolean;
  /** Loads the image eagerly with high priority, like next/image's `priority`. */
  priority?: boolean;
  loading?: "eager" | "lazy";
  ref?: Ref<HTMLImageElement>;
}

export type PlywaveLinkComponent = ComponentType<PlywaveLinkProps>;
export type PlywaveImageComponent = ComponentType<PlywaveImageProps>;

/** The default link: a plain anchor. */
export function ArcAnchor(props: PlywaveLinkProps) {
  return <a {...props} />;
}

const fillStyle = { position: "absolute", inset: 0, width: "100%", height: "100%" } as const;

/** The default image: a plain, lazily decoded `<img>` that understands `fill` and `priority`. */
export function ArcImg({ alt, fill, priority, loading, style, ...props }: PlywaveImageProps) {
  // eslint-disable-next-line @next/next/no-img-element -- the framework-free default; pass next/image through PlywaveProvider instead.
  return <img alt={alt} decoding="async" {...props} loading={loading ?? (priority ? "eager" : "lazy")} fetchPriority={priority ? "high" : props.fetchPriority} style={fill ? { ...fillStyle, ...style } : style} />;
}

interface ArcComponents {
  link: PlywaveLinkComponent;
  image: PlywaveImageComponent;
}

const ArcContext = createContext<ArcComponents>({ link: ArcAnchor, image: ArcImg });

export interface PlywaveProviderProps {
  /** The link component Plywave renders for navigation, such as next/link or your own wrapped Link. Defaults to `<a>`. */
  link?: PlywaveLinkComponent;
  /** The image component Plywave renders for photos, such as next/image. Defaults to `<img>`. */
  image?: PlywaveImageComponent;
  children: ReactNode;
}

/** Sets the link and image components for every Plywave component inside it. Nested providers inherit what they do not set. */
export function PlywaveProvider({ link, image, children }: PlywaveProviderProps) {
  const parent = useContext(ArcContext);
  const value = useMemo(() => ({ link: link ?? parent.link, image: image ?? parent.image }), [link, image, parent]);
  return <ArcContext.Provider value={value}>{children}</ArcContext.Provider>;
}

/** The link component from the nearest PlywaveProvider, or a plain anchor. */
export const usePlywaveLink = () => useContext(ArcContext).link;
/** The image component from the nearest PlywaveProvider, or a plain img. */
export const usePlywaveImage = () => useContext(ArcContext).image;

/** What Plywave components render for a link: the provider's link component, or a plain anchor. */
export function PlywaveLink(props: PlywaveLinkProps) {
  return createElement(usePlywaveLink(), props);
}

/** What Plywave components render for an image: the provider's image component, or a plain img. */
export function PlywaveImage(props: PlywaveImageProps) {
  return createElement(usePlywaveImage(), props);
}
