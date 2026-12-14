import { readFileSync } from "fs";
import { join } from "path";
import ChainsClient from "@/components/ChainsClient";
import PageHero from "@/components/PageHero";
import { Zh } from "@/components/Zh";

export default function ChainsPage() {
  const d = JSON.parse(readFileSync(join(process.cwd(), "data/chains.json"), "utf-8"));
  return (
    <>
      <div className="container-x pt-6">
        <PageHero
          eyebrow="CHAINS OF REASONING · AO3 ANALYSIS"
          title="Chains of Reasoning"
          zh="因果链"
          desc={
            <>
              The skeleton of every analyse / assess / discuss essay — reveal each link one step at a time, then retell the chain yourself.{" "}
              <Zh>每道分析/评估/讨论题的骨架——逐段展开因果链，再自己复述一遍。</Zh>
            </>
          }
          stats={[
            <span key="c"><b>{d.total}</b> 条链</span>,
            <span key="t"><b>{d.themes.length}</b> 个主题</span>,
            <span key="e">图示随步骤联动</span>,
          ]}
        />
      </div>
      <ChainsClient themes={d.themes} />
    </>
  );
}
