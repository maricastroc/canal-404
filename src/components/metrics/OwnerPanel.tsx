"use client";

import { useEffect, useState } from "react";
import { localized } from "@/i18n/copy";
import { useCopy, useLocale } from "@/i18n/client";
import { apiCall } from "@/lib/competition/client";
import { InkButton, PageTitle, PaperPanel } from "@/components/ui/Primitives";

type OwnerState = { owner: boolean; network: string | null };

const COPY = localized({
  "pt-BR": {
    kicker: "Bastidores",
    title: "Métricas do dono",
    loading: "Conferindo este navegador...",
    outside: "Este navegador está fora das métricas do canal.",
    inside: "Este navegador conta nas métricas do canal como qualquer visitante.",
    key: "Chave do dono",
    networkLabel: "Deixar de fora também a rede deste aparelho",
    networkHint: "Use só no Wi-Fi de casa. No 4G ou 5G a operadora divide o mesmo endereço com muita gente, e todas essas pessoas sairiam da contagem.",
    turnOff: "Desligar a contagem aqui",
    networkOut: (date: string) => `A rede atual está fora das métricas até ${date}, inclusive em abas anônimas.`,
    networkIn: "A rede atual conta normalmente. Abas anônimas nesta rede entram na contagem.",
    excludeNetwork: "Deixar esta rede de fora",
    includeNetwork: "Voltar a contar esta rede",
    countAgain: "Voltar a contar este navegador",
    wrongKey: "Chave inválida.",
    tooMany: "Muitas tentativas seguidas. Espere um pouco.",
    offline: "Não deu para falar com o servidor. Tente de novo daqui a pouco.",
  },
  en: {
    kicker: "Backstage",
    title: "Owner metrics",
    loading: "Checking this browser...",
    outside: "This browser is left out of the channel's numbers.",
    inside: "This browser counts in the channel's numbers like any visitor.",
    key: "Owner key",
    networkLabel: "Also leave out this device's network",
    networkHint: "Only on your home Wi-Fi. On 4G or 5G the carrier shares one address with many people, and all of them would stop being counted.",
    turnOff: "Stop counting here",
    networkOut: (date: string) => `This network is left out until ${date}, private windows included.`,
    networkIn: "This network counts normally. Private windows on it are counted.",
    excludeNetwork: "Leave this network out",
    includeNetwork: "Count this network again",
    countAgain: "Count this browser again",
    wrongKey: "Wrong key.",
    tooMany: "Too many tries in a row. Wait a little.",
    offline: "Couldn't reach the server. Try again in a moment.",
  },
});

const ENDPOINT = "/api/metrics/owner";

export function OwnerPanel() {
  const text = useCopy(COPY);
  const locale = useLocale();
  const [state, setState] = useState<OwnerState | null>(null);
  const [key, setKey] = useState("");
  const [network, setNetwork] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    void apiCall<OwnerState>(ENDPOINT).then((result) => {
      if (result.ok) setState(result.data);
      else setProblem(text.offline);
    });
  }, [text.offline]);

  const send = async (method: "POST" | "DELETE", body: Record<string, unknown>) => {
    setBusy(true);
    setProblem(null);
    const result = await apiCall<OwnerState>(ENDPOINT, { method, body });
    setBusy(false);
    if (result.ok) {
      setState(result.data);
      setKey("");
    } else setProblem(result.status === 401 ? text.wrongKey : result.status === 429 ? text.tooMany : text.offline);
  };

  const date = (iso: string) => new Date(iso).toLocaleDateString(locale === "en" ? "en-GB" : "pt-BR");

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-10">
      <PageTitle kicker={text.kicker}>{text.title}</PageTitle>
      <PaperPanel className="flex flex-col gap-4 p-6 text-ink">
        {!state && !problem && <p>{text.loading}</p>}
        {state && !state.owner && (
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void send("POST", { key: key.trim(), network });
            }}
          >
            <p>{text.inside}</p>
            <label className="flex flex-col gap-1 font-display uppercase tracking-wide">
              {text.key}
              <input
                type="password"
                autoComplete="current-password"
                required
                value={key}
                onChange={(event) => setKey(event.target.value)}
                className="rounded-md border-[3px] border-ink bg-cream px-3 py-2 font-body normal-case tracking-normal"
              />
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={network} onChange={(event) => setNetwork(event.target.checked)} className="mt-1 size-5 accent-ink" />
              <span>
                <span className="font-semibold">{text.networkLabel}</span>
                <span className="mt-1 block text-sm">{text.networkHint}</span>
              </span>
            </label>
            <InkButton type="submit" disabled={busy || !key.trim()}>
              {text.turnOff}
            </InkButton>
          </form>
        )}
        {state?.owner && (
          <div className="flex flex-col gap-4">
            <p className="font-semibold">{text.outside}</p>
            <p>{state.network ? text.networkOut(date(state.network)) : text.networkIn}</p>
            {!state.network && <p className="text-sm">{text.networkHint}</p>}
            <InkButton tone="mint" disabled={busy} onClick={() => void send("POST", { network: !state.network })}>
              {state.network ? text.includeNetwork : text.excludeNetwork}
            </InkButton>
            <InkButton tone="bubblegum" disabled={busy} onClick={() => void send("DELETE", {})}>
              {text.countAgain}
            </InkButton>
          </div>
        )}
        {problem && <p role="alert" className="font-semibold">{problem}</p>}
      </PaperPanel>
    </div>
  );
}
