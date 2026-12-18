# Organic search implementation review

Status: prepared for approval. Nothing published. Native product and collection fields are unchanged.
Base: origin/redesign at 2f9736a. Isolated branch: seo/organic-search-2026-12-17.
Preview theme: 210682085717 (UNPUBLISHED).
Preview: https://www.sultanofstatues.com/?preview_theme_id=210682085717

## Changes ready in the preview

- snippets/meta-tags.liquid: native Shopify page_title and page_description now control product metadata, Open Graph and Twitter metadata. Removed product-specific SEO helper override; the visible product-name helper remains unchanged. Collection metadata also uses native SEO fields, with a neutral fallback instead of the retired shop description. Product featured Open Graph images use HTTPS. Organization adds the five official social profiles without adding another Organization block.
- sections/sos-product.liquid: one merchant-editable reading link in existing typography.
- templates/product.json: link to Episode 001, a relevant buying checklist for every statue.
- sections/sos-collection.liquid: recommendations on product pages skip unavailable pieces as well as the piece currently viewed. Collection archive behavior is unchanged.
- review/seo-admin-changes.json: six exact proposed product SEO titles/descriptions and the collection title/description/SEO values, ready to apply after approval. This file is a deployment plan, not theme hardcoding.

No tracking, customer pixels, feeds, prices, handles, inventory, navigation labels, product names or design styles changed.

## Before and after

Current live product search titles use sos-statue-name plus Sultan of Statues, overriding native admin values. Example:
Gear 5 Luffy Anikingdom × Jimei Palace Resin Statue | Sultan of Statues
Proposed:
Gear 5 Luffy Resin Statue | Anikingdom × Jimei Palace

| Product | Proposed search title |
|---|---|
| Gear 5 Luffy | Gear 5 Luffy Resin Statue \| Anikingdom × Jimei Palace |
| Red Roc Luffy | Red Roc Luffy Resin Statue 1/6 \| Monkey D Studio |
| Trafalgar Law | Trafalgar Law Resin Statue 1/6 \| Monkey D Studio |
| Mihawk | Dracule Mihawk Resin Statue \| LX Studio |
| Sabo | Sabo Resin Statue 1/6 \| Jimei Palace |
| King | One Piece King Resin Statue \| Monkey D Studio |

Descriptions in the JSON plan are 147–157 characters. They mention pre-owned One Piece resin statues, verified studios, UK stock and product/delivery information. Only Red Roc, Law and Sabo include 1/6 scale, supported by live catalogue product types and descriptions. Gear 5, Mihawk and King have no recorded confirmed scale.

Collection currently has native title One Piece Statues, empty description and no native SEO values. The plan changes its H1 to One Piece Resin Statues and uses One Piece Resin Statues | Sultan of Statues as its SEO title. Concise copy covers pre-owned stock, UK location, anime resin statues and represented studios.
Because Shopify data is shared across themes, the review theme still displays existing native product SEO values and the existing collection H1. Applying the JSON plan requires approval and a final rendered check. The preview does not pretend those data updates have already happened.

## Evidence and validation

Seven relevant source files read from Shopify matched the repo after line-ending normalization. The homepage template differed in serialization; the preview was duplicated from production and its homepage was not overwritten.
Theme validator and git diff whitespace check passed.
Real browser checks at desktop and 390px mobile covered homepage, collection, six products, comic archive and empty basket: no horizontal overflow or Liquid errors. Both comic articles were also checked at mobile size.
All six product pages render exactly one Product, one Organization and one BreadcrumbList block after load. Offers match the catalogue: Gear 5 GBP1000; Mihawk GBP144; King GBP700; Law GBP1000; Red Roc GBP1400; Sabo GBP400. All are currently InStock and UsedCondition, with the correct studio, canonical URL and featured image.
Both published articles render one Article item with a headline matching H1 and a self-referencing canonical. Homepage WebSite and Organization identity agree.
Current real desktop/mobile screenshots and JSON evidence are in the project workspace seo-review folder.

## What was already correct

Homepage links directly to all six products and the One Piece collection. Collection links to all six. Thus products are one normal HTML link from homepage.
Episode 001 links to the collection; Episode 002 links directly to Gear 5. Existing article dialogue and artwork are unchanged.
Related product cards and a collection exit already existed; the preview limits recommendations to available alternatives.
All 130 current product images have nonempty alt text, descriptive filenames and 1800px square sources. Existing responsive widths, explicit dimensions, eager lead image and lazy gallery images are retained.
Featured images are present in the product sitemap and Open Graph output. No image was renamed, replaced or reuploaded.
Gear 5 contains one repeated alt description; this requires image-by-image review before editing. Its current featured image describes base/effects rather than a straight full view; changing the featured image is held for photo approval.
Supplementary gallery images are crawlable img/srcset markup; the Shopify sitemap lists the featured image for each product, not every gallery view.

## Bing investigation

Observed public robots.txt permits /products and public HTML under User-agent *. No product-folder disallow was found. Preview URLs are intentionally disallowed.
The sitemap index links to the product sitemap; that sitemap includes all six correct canonical product URLs and featured images.
Rendered product pages have self-referencing canonical URLs and no HTML noindex found in the preview. Product content and links are emitted by Liquid; gallery JavaScript progressively enhances them.
Direct PowerShell HTTP access encountered a connection-verification challenge. Browser access succeeds. This does not prove that verified Bingbot receives the same challenge.
No cause can yet be assigned to Bing's discovered-but-not-crawled state. Verified Bing crawl responses, X-Robots-Tag headers, redirect chains and edge/server logs remain unverified. No robots or security settings were changed. Use Bing live URL inspection and verified crawler/edge logs to establish actual fetch status before changing security rules.
Shared condition paragraphs repeat across products, while character/studio text, images and URLs differ; repetition alone is not evidence of a crawl block.

## Remaining work and release procedure

1. Director approves this theme patch and seven native SEO/content updates.
2. Re-read production branch, theme and native SEO fields; preserve any intervening edits.
3. Apply the exact six product seo updates and collection fields in seo-admin-changes.json. These are shared store data and become live immediately, so apply in the approved release window.
4. Release only the reviewed theme diff through the connected redesign branch; do not publish the older connector workspace from the tracking incident or replace the production theme wholesale.
5. Verify rendered titles, descriptions, H1, canonicals, Open Graph, schema and links against the plan after release.
6. Record the actual deployment timestamp and six /products/<handle> URLs plus /collections/one-piece-statues. No deployment date is claimed yet.

Search Department measurement: baseline supplied in the brief, not freshly independently reverified: 229 web impressions/18 clicks; 208 image impressions/1 click; 26 AI impressions/1 click; 17 Google organic GA4 sessions; zero organic transactions, for 17 Nov–14 Dec 2026.
At deployment+7, +14 and +28 days compare page/query/country/device impressions, clicks, CTR and position across franchise, character and studio searches; image clicks; product visits, carts, checkout and paid profitable orders. Record availability changes and recrawl dates alongside results. Allow for the incomplete 7-day sample and low volume. Bing follow-up should track discovery, actual crawl dates and indexing for the six submitted URLs.

