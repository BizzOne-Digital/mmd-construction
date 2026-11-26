import { PageHero } from "./PageHero";

/** Renders editable plain-text policy content. Lines without punctuation that are short are styled as headings. */
export function PolicyPage({ title, body, reviewed }: { title: string; body: string; reviewed: boolean }) {
  const blocks = body.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      <PageHero title={title} image="/images/banners/contact-hero.webp" crumb={title} alt="" />
      <section className="py-16 sm:py-20">
        <div className="container-x max-w-3xl">
          {!reviewed && (
            <p className="mb-8 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              This policy is a draft pending client review.
            </p>
          )}
          <div className="space-y-5 leading-relaxed text-ink/85">
            {blocks.map((b, i) => {
              const [first, ...rest] = b.split("\n");
              const isHeading = rest.length > 0 && first.length < 60 && !/[.:]$/.test(first);
              return (
                <div key={i}>
                  {isHeading ? <h2 className="font-display text-xl font-bold text-navy-deep">{first}</h2> : <p>{first}</p>}
                  {rest.length > 0 && <p className={isHeading ? "mt-2" : ""}>{rest.join(" ")}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
