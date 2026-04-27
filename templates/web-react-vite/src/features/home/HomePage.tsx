import { getEnv } from "@/shared/env/env";

import styles from "./HomePage.module.css";

export function HomePage() {
  const { VITE_API_BASE_URL } = getEnv();
  const baseLabel = VITE_API_BASE_URL || "(mesma origem)";

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Início</h1>
      <p className={styles.lead}>
        Feature de exemplo — template <code>web-react-vite</code> do Frontend
        Factory.
      </p>
      <p className={styles.meta}>
        <span className={styles.k}>VITE_API_BASE_URL</span>
        <span className={styles.v}>{baseLabel}</span>
      </p>
      <section className={styles.section} aria-labelledby="api-heading">
        <h2 id="api-heading" className={styles.subtitle}>
          Chamadas à API
        </h2>
        <p className={styles.lead}>
          Use a função <code>apiRequest</code> em{" "}
          <code>src/shared/api/httpClient.ts</code> para pedidos JSON alinhados
          ao envelope do project-factory (erro com{" "}
          <code>error</code> + <code>meta.correlationId</code>, sucesso com{" "}
          <code>data</code>). O contrato está descrito em{" "}
          <strong>frontend-core-contract.md</strong> no repositório do gerador.
        </p>
      </section>
    </main>
  );
}
