// Analyse affichée par le tableau de bord, le test de publication et le rapport.
// Priorité : ?analyse=<id> dans l'URL, puis la dernière consultée, puis la plus récente terminée.
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { analysesApi, errorMessage } from "../api/client";

const STORE_KEY = "socialpulse.analysis";

export function rememberAnalysis(id) {
  if (id) localStorage.setItem(STORE_KEY, id);
}

export default function useCurrentAnalysis() {
  const [params, setParams] = useSearchParams();
  const [state, setState] = useState({ loading: true, error: null, analyses: [], analysis: null });
  const asked = params.get("analyse");
  const wanted = asked || localStorage.getItem(STORE_KEY);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { items } = await analysesApi.list("completed");
      const found = items.find((a) => a.id === wanted);
      // Analyse demandée dans l'URL mais absente : on le dit, au lieu d'en montrer une autre
      if (asked && !found) {
        setState({ loading: false, error: "Cette analyse est introuvable ou n'est pas terminée. Ouvrez-en une depuis Mes analyses.", analyses: items, analysis: null });
        return;
      }
      const analysis = found || items[0] || null;
      if (analysis) rememberAnalysis(analysis.id);
      setState({ loading: false, error: null, analyses: items, analysis });
    } catch (err) {
      setState({ loading: false, error: errorMessage(err), analyses: [], analysis: null });
    }
  }, [asked, wanted]);

  useEffect(() => {
    load();
  }, [load]);

  const select = (id) => {
    rememberAnalysis(id);
    setParams((p) => {
      const next = new URLSearchParams(p);
      next.set("analyse", id);
      return next;
    });
  };

  return { ...state, select, reload: load };
}
