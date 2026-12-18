"use client";

import Link from "next/link";
import { useState } from "react";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { Icon } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { tools, plannedCategoryTools } from "@/data/tools";
import { design } from "./reference-workspace";
import { MatrixDensityWorkspace } from "./matrix-density-workspace";

const tool = tools.find(item => item.slug === "matrix-density-calculator")!;
export function MatrixDensityCalculatorPage() {
  const [openFaq, setOpenFaq] = useState(0);
  return <ToolPageLayout tool={tool} icon="grid" heading={tool.name} description={design.desc} trustItems={design.trust}>
    <MatrixDensityWorkspace />
    <section className="tool-section matrix-steps-section"><div className="wrap"><div className="sh c"><h2>{design.stepsH}</h2></div><div className="steps">{design.steps.map(([icon,name,description], index) => <div className="st" key={name}><div className="nm"><Icon name={icon as Parameters<typeof Icon>[0]["name"]} size={28} /><b>0{index + 1}</b></div><h3>{name}</h3><p>{description}</p></div>)}</div></div></section>
    <section className="tool-section"><div className="wrap"><div className="sh c"><h2>{design.featH}</h2></div><div className="fcg f3">{design.feats.map(([icon,name,description]) => <article className="tc" key={name}><span className="cico"><Icon name={icon as Parameters<typeof Icon>[0]["name"]} /></span><h3>{name}</h3><p>{description}</p></article>)}</div></div></section>
    <section className="tool-section matrix-example"><div className="wrap"><div className="sh c"><h2>{design.exH}</h2></div><div dangerouslySetInnerHTML={{__html:design.exHTML}} /></div></section>
    <section className="tool-section matrix-formulas">
      <div className="wrap">
        <div className="edu">
          <h2>{design.eduH}</h2>
          <p>
            <Link className="category-guide" href="/blog/what-is-a-sparse-matrix">
              What is a sparse matrix?
            </Link>{" "}
            See how the positions of nonzero entries affect storage and computation.
          </p>
          <div dangerouslySetInnerHTML={{__html:design.eduHTML}} />
        </div>
      </div>
    </section>
    <section className="tool-section"><div className="wrap"><div className="related-heading"><h2>{design.relH}</h2><Link className="btn" href="/tools/category/calculators">{design.relLink}</Link></div><div className="fcg">{[...tools,...plannedCategoryTools].filter(item=>design.related.some(([name])=>item.name===name)).map(item=><article className="tc" key={item.slug}><h3>{item.name}</h3><p>{item.shortDescription}</p>{"implementationStatus" in item ? <Link href={`/tools/${item.slug}`}>Open calculator</Link> : <span>Coming soon</span>}</article>)}</div></div></section>
    <section className="tool-section"><div className="wrap"><div className="sh c"><JsonLd data={buildFaqPageSchema(design.faqs.map(([question, answer]) => [question, answer] as [string, string]))} /><h2>{design.faqH}</h2></div><div className="faq">{design.faqs.map(([question,answer],i)=><div className={`qi ${openFaq===i ? "open" : ""}`} key={question}><button type="button" aria-expanded={openFaq===i} onClick={() => setOpenFaq(openFaq===i ? -1 : i)}>{question}<Icon name="plus" size={20} /></button><p className="qa">{answer}</p></div>)}</div></div></section>
    <section className="tool-cta"><div className="wrap"><div className="cta"><h2>{design.ctaH}</h2><p>{design.ctaP}</p><Link className="btn w" href="/tools/category/calculators">{design.cta1[0]}</Link><Link className="sl" href="/tools">{design.cta2[0]}</Link></div></div></section>
  </ToolPageLayout>;
}
